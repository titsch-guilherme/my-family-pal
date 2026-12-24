package com.myfamilypal.feature.home.adapters.inbound

import androidx.lifecycle.ViewModel
import com.myfamilypal.core.auth.SessionProvider
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.navigation.PreferencesState
import com.myfamilypal.core.networking.ConnectivityMonitor
import com.myfamilypal.feature.home.domain.FailedInvite
import com.myfamilypal.feature.home.domain.FirstStep
import com.myfamilypal.feature.home.domain.HomeClock
import com.myfamilypal.feature.home.domain.HomeContext
import com.myfamilypal.feature.home.domain.HomeGateway
import com.myfamilypal.feature.home.domain.NextMeal
import com.myfamilypal.feature.home.domain.NextWorkout
import com.myfamilypal.feature.home.domain.Notice
import com.myfamilypal.feature.home.domain.StepFacts
import com.myfamilypal.feature.home.domain.WeekMenu
import com.myfamilypal.feature.home.domain.WorkoutPlanView
import com.myfamilypal.feature.home.domain.firstSteps
import com.myfamilypal.feature.home.domain.menuWeeks
import com.myfamilypal.feature.home.domain.nextGreetingChange
import com.myfamilypal.feature.home.domain.nextMeal
import com.myfamilypal.feature.home.domain.nextWorkout
import com.myfamilypal.feature.home.domain.noticeStack
import com.myfamilypal.feature.home.domain.weekStartOf
import dagger.hilt.android.lifecycle.HiltViewModel
import java.time.Duration
import java.time.LocalDateTime
import javax.inject.Inject
import kotlinx.coroutines.Job
import kotlinx.coroutines.async
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

/** What the Home may show here: a module hidden in the environment (DEC-330) is neither read nor shown. */
data class HomeLaunched(val assistant: Boolean = true, val menu: Boolean = true, val recipes: Boolean = true, val workouts: Boolean = true)

/** One card's data: loading for the first time, failed (with "Tentar de novo" in its place) or loaded. */
sealed interface Load<out T> {
    data object Loading : Load<Nothing>
    data object Failed : Load<Nothing>
    data class Ready<T>(val value: T) : Load<T>
}

private fun <T> Load<T>.value(): T? = (this as? Load.Ready)?.value

private fun Load<HomeContext>.withoutFamily(): Boolean = value()?.let { it.familyId == null || it.memberId == null } ?: false

/** Waits between reads of a context that has no family; after the last one, every [NO_FAMILY_LAST_WAIT_MS]. */
private val NO_FAMILY_WAITS_MS = listOf(400L, 800L, 1_600L, 3_200L)
private const val NO_FAMILY_LAST_WAIT_MS = 30_000L

data class HomeUiState(
    val now: LocalDateTime,
    val context: Load<HomeContext> = Load.Loading,
    /** `null`: no notices area (nothing to show). */
    val notices: Load<List<Notice>> = Load.Loading,
    /** Ready(null): no card. */
    val meal: Load<NextMeal?> = Load.Loading,
    val workout: Load<NextWorkout?> = Load.Loading,
    /** Ready(null): the area does not show (dismissed, all done). */
    val steps: Load<List<Pair<FirstStep, Boolean>>?> = Load.Loading,
    val assistantLaunched: Boolean = true,
    val online: Boolean = true,
    /** The session's name: the greeting while GetMyContext loads (prototype "carregando"). */
    val sessionName: String? = null,
    val refreshing: Boolean = false,
    /** When the shown data was read (epoch millis), for "Sem conexão. Mostrando dados de 14:32". */
    val savedAt: Long? = null,
    val refreshedTick: Int = 0,
    /**
     * The last refresh failed (whole or a card) and the screen keeps what it had: the notice with the time of the data,
     * announced instead of "Atualizado" (APP-P-10, DEC-415; CMP-003 of cr01).
     */
    val refreshFailed: Boolean = false,
) {
    /** The family is known, or it is known that the reading failed; without a family the Home is only passing by. */
    val answered: Boolean get() = context is Load.Failed || context.value()?.familyId != null

    /** The context was read and has no family: [HomeViewModel.followFamily] reads it again. */
    val withoutFamily: Boolean get() = context.withoutFamily()
}

/**
 * Home (07-inicio): reads each card from its owning module (RN-INI-RESUMO-009) and keeps each card's failure in its own
 * place (RF-INI-RESUMO-007). The member's choices (dismissed notices and first steps) are their preferences (ADR-0070).
 */
@HiltViewModel
class HomeViewModel @Inject constructor(
    private val gateway: HomeGateway,
    private val preferences: MemberPreferencesStore,
    private val connectivity: ConnectivityMonitor,
    private val clock: HomeClock,
    private val session: SessionProvider,
) : ViewModel() {

    private val launched = MutableStateFlow(HomeLaunched())
    private val data = MutableStateFlow(Data())
    private val now = MutableStateFlow(clock.now())
    private var loadJob: Job? = null

    private data class Data(
        val context: Load<HomeContext> = Load.Loading,
        val menus: Load<List<WeekMenu?>> = Load.Loading,
        val invites: Load<List<FailedInvite>> = Load.Loading,
        val plan: Load<WorkoutPlanView?> = Load.Loading,
        val facts: Load<StepFacts> = Load.Loading,
        val refreshing: Boolean = false,
        val savedAt: Long? = null,
        val tick: Int = 0,
        val failed: Boolean = false,
    )

    val uiState: StateFlow<HomeUiState> = combine(data, preferences.state, launched, connectivity.online, now) { d, p, l, online, at ->
        state(d, p, l, online, at).copy(sessionName = session.session.value?.displayName)
    }.stateIn(viewModelScope, SharingStarted.Eagerly, HomeUiState(clock.now()))

    /** The first read waits for [setLaunched]: a module hidden here is never read, not even once (DEC-330). */
    private var started = false

    init {
        // The greeting changes at 5h, 12h and 18h without leaving the screen (RF-INI-RESUMO-001 C06).
        viewModelScope.launch {
            while (true) {
                val current = clock.now()
                now.value = current
                delay(Duration.between(current, nextGreetingChange(current)).toMillis().coerceAtLeast(1_000))
            }
        }
        // Back online: refresh on its own (RF-APP-DADOS-003).
        viewModelScope.launch { connectivity.online.drop(1).filter { it && started }.collect { load() } }
    }

    /** The modules launched here, from the navigation (`AvailableDestinations`). */
    fun setLaunched(value: HomeLaunched) {
        if (started && launched.value == value) return
        started = true
        launched.value = value
        load()
    }

    /** Pull to refresh or "Atualizar"; offline, the screen says it cannot (RF-APP-DADOS-003 C03). */
    fun refresh() {
        now.value = clock.now()
        if (started) load(user = true)
    }

    fun retry() {
        if (started) load()
    }

    fun dismissNotice(key: String) {
        viewModelScope.launch { preferences.update(dismissNotice = key) }
    }

    fun dismissSteps() {
        viewModelScope.launch { preferences.update(firstStepsDismissed = true) }
    }

    /**
     * Reads the context again while it has no family. The Home opens right after the family is created, when the context
     * may still say "no family" for a moment (the projection catching up with CMD-CreateFamily): without reading it
     * again, the Home would stay empty (DIV-1380, as DIV-1373 on the web). Runs while the Home is in front, so each
     * opening starts from the first wait, and a read that fails counts too.
     */
    suspend fun followFamily() {
        var reads = 0
        while (data.value.context.withoutFamily()) {
            delay(NO_FAMILY_WAITS_MS.getOrElse(reads++) { NO_FAMILY_LAST_WAIT_MS })
            if (!data.value.context.withoutFamily()) return
            load(quiet = true)
            loadJob?.join()
        }
    }

    /** [quiet]: a read nobody asked for, with no progress bar and no notice when it fails. */
    private fun load(user: Boolean = false, quiet: Boolean = false) {
        loadJob?.cancel()
        val l = launched.value
        val at = clock.now()
        loadJob = viewModelScope.launch {
            data.value = data.value.let { d -> if (d.context is Load.Ready) d.copy(refreshing = !quiet) else d.copy(context = Load.Loading) }
            val context = gateway.myContext()
            val ctx = (context as? MfpResult.Success)?.value
            if (ctx == null) {
                if (quiet) return@launch
                val shown = data.value.context is Load.Ready
                data.value = data.value.copy(
                    context = if (shown) data.value.context else Load.Failed,
                    refreshing = false,
                    failed = shown,
                    tick = data.value.tick + if (user && shown) 1 else 0,
                )
                return@launch
            }
            val familyId = ctx.familyId
            val memberId = ctx.memberId
            if (familyId == null || memberId == null) {
                data.value = Data(Load.Ready(ctx), Load.Ready(emptyList()), Load.Ready(emptyList()), Load.Ready(null), Load.Ready(StepFacts(false, 0, 0, 0, 0, l.assistant)), savedAt = System.currentTimeMillis())
                return@launch
            }
            val menus = async { if (l.menu) menuWeeks(at).map { w -> gateway.weekMenu(familyId, w) }.all() else MfpResult.Success(emptyList()) }
            val invites = async { if (ctx.isAdmin) gateway.failedInvites(familyId) else MfpResult.Success(emptyList()) }
            val plan = async { if (l.workouts) gateway.workoutPlan(familyId, memberId) else MfpResult.Success(null) }
            val facts = async {
                val others = if (ctx.isAdmin) gateway.otherMembers(familyId, memberId) else MfpResult.Success(0)
                val recipes = if (l.recipes) gateway.recipes(familyId) else MfpResult.Success(0)
                val workouts = if (l.workouts) gateway.ownWorkouts(familyId, memberId) else MfpResult.Success(0)
                val conversations = gateway.ownConversations()
                val all = listOf(others, recipes, workouts, conversations)
                if (all.any { it is MfpResult.Failure }) {
                    null
                } else {
                    StepFacts(
                        isAdmin = ctx.isAdmin,
                        otherMembers = others.ok(),
                        recipes = recipes.ok(),
                        ownWorkouts = workouts.ok(),
                        ownConversations = conversations.ok(),
                        assistantLaunched = l.assistant,
                        recipesLaunched = l.recipes,
                        workoutsLaunched = l.workouts,
                    )
                }
            }
            // What a context without a family showed is no card's data: a card that fails now shows its error.
            val previous = data.value.let { d -> if (d.context.withoutFamily()) Data(tick = d.tick) else d }
            val results = listOf(menus.await(), invites.await(), plan.await())
            val factsRead = facts.await()
            // A card that failed keeps what it showed (toLoad): the data is then no newer than before.
            val failed = results.any { it is MfpResult.Failure } || factsRead == null
            data.value = Data(
                context = Load.Ready(ctx),
                menus = menus.await().toLoad(previous.menus),
                invites = invites.await().toLoad(previous.invites),
                plan = plan.await().toLoad(previous.plan),
                facts = factsRead?.let { Load.Ready(it) } ?: previous.facts.takeIf { it is Load.Ready } ?: Load.Failed,
                refreshing = false,
                savedAt = if (failed) previous.savedAt ?: System.currentTimeMillis() else System.currentTimeMillis(),
                tick = previous.tick + if (user) 1 else 0,
                failed = failed && previous.context is Load.Ready,
            )
        }
    }

    private fun state(d: Data, p: PreferencesState, l: HomeLaunched, online: Boolean, at: LocalDateTime): HomeUiState {
        val thisWeek = weekStartOf(at.toLocalDate())
        val menus = d.menus.value()
        val menuOfWeek = menus?.filterNotNull()?.firstOrNull { it.weekStart == thisWeek }
        val notices: Load<List<Notice>> = when {
            d.menus is Load.Failed || d.invites is Load.Failed -> Load.Failed
            d.menus is Load.Loading || d.invites is Load.Loading -> Load.Loading
            else -> Load.Ready(noticeStack(d.invites.value().orEmpty(), menuOfWeek, l.menu, thisWeek, p.preferences::isDismissed))
        }
        val stepsDismissed = p.preferences.firstStepsDismissed?.value == true
        return HomeUiState(
            now = at,
            context = d.context,
            notices = notices,
            meal = if (!l.menu) Load.Ready(null) else d.menus.map { nextMeal(it, at) },
            workout = if (!l.workouts) Load.Ready(null) else d.plan.map { nextWorkout(it, at) },
            steps = if (stepsDismissed) Load.Ready(null) else d.facts.map { firstSteps(it, false) },
            assistantLaunched = l.assistant,
            online = online,
            refreshing = d.refreshing,
            savedAt = d.savedAt,
            refreshedTick = d.tick,
            refreshFailed = d.failed,
        )
    }
}

private fun <T, R> Load<T>.map(f: (T) -> R): Load<R> = when (this) {
    Load.Loading -> Load.Loading
    Load.Failed -> Load.Failed
    is Load.Ready -> Load.Ready(f(value))
}

/** A failed refresh keeps what was shown (RF-APP-DADOS-003); a first read that fails shows the card's error. */
private fun <T> MfpResult<T>.toLoad(previous: Load<T>): Load<T> = when (this) {
    is MfpResult.Success -> Load.Ready(value)
    is MfpResult.Failure -> previous.takeIf { it is Load.Ready } ?: Load.Failed
}

private fun <T> MfpResult<T>.ok(): T? = (this as? MfpResult.Success)?.value

private fun <T> List<MfpResult<T>>.all(): MfpResult<List<T>> =
    firstOrNull { it is MfpResult.Failure } as? MfpResult.Failure ?: MfpResult.Success(map { (it as MfpResult.Success).value })

