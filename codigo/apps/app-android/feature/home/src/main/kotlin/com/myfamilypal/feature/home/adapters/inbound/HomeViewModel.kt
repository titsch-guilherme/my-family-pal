package com.myfamilypal.feature.home.adapters.inbound

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.auth.SessionProvider
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.AssistantField
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.navigation.PreferencesState
import com.myfamilypal.core.networking.ConnectivityMonitor
import com.myfamilypal.feature.home.domain.DeviceWorkout
import com.myfamilypal.feature.home.domain.FailedInvite
import com.myfamilypal.feature.home.domain.GuideFacts
import com.myfamilypal.feature.home.domain.GuideTab
import com.myfamilypal.feature.home.domain.HomeClock
import com.myfamilypal.feature.home.domain.HomeContext
import com.myfamilypal.feature.home.domain.HomeGateway
import com.myfamilypal.feature.home.domain.HomeHealthSummary
import com.myfamilypal.feature.home.domain.HomeNutritionSummary
import com.myfamilypal.feature.home.domain.HomeSnapshot
import com.myfamilypal.feature.home.domain.HomeStore
import com.myfamilypal.feature.home.domain.McpRequest
import com.myfamilypal.feature.home.domain.MemberStatus
import com.myfamilypal.feature.home.domain.Notice
import com.myfamilypal.feature.home.domain.OpenWorkout
import com.myfamilypal.feature.home.domain.PanelMember
import com.myfamilypal.feature.home.domain.PanelSlot
import com.myfamilypal.feature.home.domain.SummaryPeriod
import com.myfamilypal.feature.home.domain.WeekMenu
import com.myfamilypal.feature.home.domain.celebratesNow
import com.myfamilypal.feature.home.domain.earlierRun
import com.myfamilypal.feature.home.domain.menuWeeks
import com.myfamilypal.feature.home.domain.noticeStack
import com.myfamilypal.feature.home.domain.panelMembers
import com.myfamilypal.feature.home.domain.panelOrder
import com.myfamilypal.feature.home.domain.setupGuide
import com.myfamilypal.feature.home.domain.streakOf
import com.myfamilypal.feature.home.domain.weekStartOf
import com.myfamilypal.feature.home.domain.withOpenWorkouts
import dagger.hilt.android.lifecycle.HiltViewModel
import java.time.LocalDate
import java.time.LocalDateTime
import javax.inject.Inject
import kotlinx.coroutines.Job
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

/** What the Home may show here: a module hidden in the environment (DEC-330) is neither read nor shown. */
data class HomeLaunched(val assistant: Boolean = true, val nutrition: Boolean = true, val health: Boolean = true)

data class HomeUiState(
    val now: LocalDateTime,
    val context: Load<HomeContext> = Load.Loading,
    /** The widgets that show here, also the shapes of the first load. */
    val order: List<PanelSlot> = emptyList(),
    /** `null`: nobody to show it to yet, or a person without a family. */
    val panel: PanelUiState? = null,
    /** The guide of a new family (RF-INI-PASSOS-004); `null`: not shown. */
    val guide: List<GuideTab>? = null,
    val notices: Load<List<Notice>> = Load.Loading,
    val assistantLaunched: Boolean = true,
    val online: Boolean = true,
    /** The session's name: the greeting while GetMyContext loads (prototype "carregando"). */
    val sessionName: String? = null,
    val refreshing: Boolean = false,
    /** When the oldest of the shown data was read (epoch millis), for "Sem conexão. Mostrando dados de 14:32". */
    val savedAt: Long? = null,
    /** Grows each time a refresh the member asked for ends: announced as "Atualizado", or that it could not. */
    val refreshedTick: Int = 0,
    /**
     * What was read before is still on screen because its refresh failed, asked for or not (DEC-415, APP-P-10); or the refresh
     * the member asked for failed in some source (CMP-003 of cr01).
     */
    val refreshFailed: Boolean = false,
)

/**
 * Home (07-inicio): reads each widget from its owning module (RN-INI-RESUMO-009) and keeps each failure in its own place
 * (RN-INI-PAINEL-011). It opens with what was kept on the device and reads again (RF-APP-DADOS-001). The member's choices
 * (dismissed notices, the guide and the record) are their preferences (ADR-0070).
 */
@HiltViewModel
class HomeViewModel @Inject constructor(
    private val gateway: HomeGateway,
    private val preferences: MemberPreferencesStore,
    private val store: HomeStore,
    private val connectivity: ConnectivityMonitor,
    private val clock: HomeClock,
    private val session: SessionProvider,
    private val deviceWorkout: DeviceWorkout,
    private val assistantField: AssistantField = AssistantField(),
) : ViewModel() {

    /** The person wants to write to the assistant, not only to open it. */
    fun askAssistant() = assistantField.ask()

    private data class Data(
        val context: Load<HomeContext> = Load.Loading,
        val members: Load<List<PanelMember>> = Load.Loading,
        val menus: Load<List<WeekMenu?>> = Load.Loading,
        val nutrition: Load<HomeNutritionSummary> = Load.Loading,
        val health: Load<HomeHealthSummary> = Load.Loading,
        val earlierDays: Load<Int> = Load.Loading,
        val invites: Load<List<FailedInvite>> = Load.Loading,
        val conversations: Load<Int?> = Load.Loading,
        /** Apart from the other sources: what it does not know is not said, and nobody waits for it. */
        val mcpRequests: List<McpRequest> = emptyList(),
        /** The sessions open on this device, by member. Never kept with the summary: the workout module keeps them. */
        val openWorkouts: Map<String, OpenWorkout> = emptyMap(),
        /** The day being celebrated since the Home opened. */
        val celebrating: LocalDate? = null,
        val refreshing: Boolean = false,
        val savedAt: Long? = null,
        val tick: Int = 0,
        val failed: Boolean = false,
    ) {
        /** Another family or another person: nothing of the one before stays on screen. */
        fun forgotten() = Data(context = context, refreshing = refreshing, tick = tick)

        /** A widget that failed gives its place back to the loading shape while it is read again. */
        fun askedAgain() = copy(
            members = members.askAgain(), menus = menus.askAgain(), nutrition = nutrition.askAgain(), health = health.askAgain(),
            earlierDays = earlierDays.askAgain(), invites = invites.askAgain(), conversations = conversations.askAgain(),
        )
    }

    private val launched = MutableStateFlow(HomeLaunched())
    private val data = MutableStateFlow(Data())
    private val now = MutableStateFlow(clock.now())

    /** How a source answered: [Stale] failed and left on screen what was read before; [Missing] failed with nothing to show. */
    private enum class Answer { Fresh, Stale, Missing }

    /** The first read waits for [open]: a module hidden here is never read, not even once (DEC-330). */
    private var started = false
    private var reading: Job? = null
    private var readingMcp: Job? = null

    val uiState: StateFlow<HomeUiState> = combine(data, preferences.state, launched, connectivity.online, now, ::state)
        .stateIn(viewModelScope, SharingStarted.Eagerly, HomeUiState(clock.now()))

    init {
        // Back online: refresh on its own (RF-APP-DADOS-003).
        viewModelScope.launch { connectivity.online.drop(1).filter { it && started }.collect { load() } }
        // The record and the celebration wait for the member's preferences.
        viewModelScope.launch { preferences.state.map { it.loaded }.distinctUntilChanged().drop(1).collect { settle() } }
        // Signed out, or another account: the next person on this device starts from nothing, and a read still travelling is dropped.
        viewModelScope.launch {
            session.session.map { it?.userId }.distinctUntilChanged().drop(1).collect {
                reading?.cancel()
                readingMcp?.cancel()
                started = false
                data.value = Data()
            }
        }
    }

    /**
     * Each time the Home opens: first what the device kept, then the services, so what was just done in another module is
     * in the panel (DIV-210). The modules launched here come from the navigation (`AvailableDestinations`). Returns when the
     * read ended; leaving the screen stops this wait, not the read.
     */
    suspend fun open(value: HomeLaunched) {
        launched.value = value
        data.update { it.copy(celebrating = null) }
        now.value = clock.now()
        if (!started) {
            started = true
            restore()
        }
        readOpenWorkouts()
        load().join()
    }

    /**
     * The Home opens right after the family is created, when the service may still say "no family" for a moment: while it
     * does, it is asked again, so the Home does not stay empty (DIV-1373). The screen's effect ends the waits on leaving.
     */
    suspend fun waitForFamily(waits: List<Long> = NO_FAMILY_WAITS_MS, last: Long = NO_FAMILY_LAST_WAIT_MS) {
        val left = waits.iterator()
        while (data.value.context.let { it is Load.Ready && it.value.familyId == null }) {
            delay(if (left.hasNext()) left.next() else last)
            load().join()
        }
    }

    /** Pull to refresh or "Atualizar"; offline, the screen says it cannot (RF-APP-DADOS-003 C03). */
    fun refresh() {
        now.value = clock.now()
        if (started) load(user = true)
    }

    fun retry() {
        if (started) load()
    }

    /** The greeting and the next meal follow the clock without leaving the screen (RF-INI-RESUMO-001 C06); a new day reads again. */
    fun tick() {
        val day = now.value.toLocalDate()
        now.value = clock.now()
        if (started && now.value.toLocalDate() != day) load()
    }

    fun dismissNotice(key: String) {
        viewModelScope.launch { preferences.update(dismissNotice = key) }
    }

    fun dismissGuide() {
        viewModelScope.launch { preferences.update(firstStepsDismissed = true) }
    }

    // --------------------------------------------------------------------------------------------- reading

    private suspend fun restore() {
        val kept = store.snapshot() ?: return
        if (data.value.context is Load.Ready) return
        fun <T> ready(value: T?): Load<T> = if (value == null) Load.Loading else Load.Ready(value)
        data.update {
            it.copy(
                context = Load.Ready(kept.context),
                members = ready(kept.members),
                menus = ready(kept.menus),
                nutrition = ready(kept.nutrition),
                health = ready(kept.health),
                invites = ready(kept.invites),
                earlierDays = ready(kept.earlierDays),
                savedAt = kept.savedAt,
            )
        }
    }

    /** One read at a time: a newer one takes the place of the one still travelling. */
    private fun load(user: Boolean = false): Job {
        reading?.cancel()
        return viewModelScope.launch { readAll(user) }.also { reading = it }
    }

    private suspend fun readAll(user: Boolean) {
        // What was never read shows its place again; what was read stays while the new answer travels (RF-APP-DADOS-003).
        data.update { if (it.context is Load.Ready) it.copy(refreshing = true) else it.copy(context = Load.Loading) }
        val ctx = gateway.myContext().ok()
        if (ctx == null) {
            data.update { if (it.context is Load.Ready) it else it.copy(context = Load.Failed) }
            ended(user, listOf(if (data.value.context is Load.Ready) Answer.Stale else Answer.Missing))
            return
        }
        data.update { d ->
            val shown = d.context.value()
            val same = shown == null || (shown.familyId == ctx.familyId && shown.memberId == ctx.memberId)
            (if (same) d.askedAgain() else d.forgotten()).copy(context = Load.Ready(ctx))
        }
        val familyId = ctx.familyId
        val memberId = ctx.memberId
        if (familyId == null || memberId == null) {
            ended(user, listOf(Answer.Fresh))
            // Out of the family: what was kept of it does not open again.
            if (store.snapshot() != null) keep(ctx)
            return
        }
        readOpenWorkouts()

        val here = launched.value
        if (here.assistant) readMcpRequests()
        val shown = here.forWhom(ctx)
        val at = now.value
        val period = SummaryPeriod.of(at.toLocalDate())
        // Each widget shows as soon as its own reads answer.
        val answered = coroutineScope {
            listOfNotNull(
                async { read({ it.members }, { copy(members = it) }) { gateway.members(familyId) } },
                if (here.nutrition) async { read({ it.menus }, { copy(menus = it) }) { menus(familyId, menuWeeks(at)) } } else null,
                if (shown.nutrition) async { read({ it.nutrition }, { copy(nutrition = it) }) { gateway.nutritionSummary(familyId, period) } } else null,
                if (shown.health) async { read({ it.health }, { copy(health = it) }) { health(familyId, period) } } else null,
                if (ctx.isAdmin) async { read({ it.invites }, { copy(invites = it) }) { gateway.failedInvites(familyId) } } else null,
                if (shown.assistant && !guideDismissed(preferences.state.value)) {
                    async { read({ it.conversations }, { copy(conversations = it) }) { gateway.ownConversations() } }
                } else {
                    null
                },
            ).awaitAll()
        }
        ended(user, answered + readEarlierDays(familyId, memberId, period, shown.health))
        keep(ctx)
        settle()
    }

    /** An AI app that uses the account (RF-IA-MCP-010 C02). A read that fails shows no error and holds no other notice back. */
    private fun readMcpRequests() {
        readingMcp?.cancel()
        readingMcp = viewModelScope.launch { gateway.mcpRequests().ok()?.let { asking -> data.update { it.copy(mcpRequests = asking) } } }
    }

    /** The summary, with the sessions open here of the members it brings, so both show at once. */
    private suspend fun health(familyId: String, period: SummaryPeriod): MfpResult<HomeHealthSummary> =
        gateway.healthSummary(familyId, period).also { if (it is MfpResult.Success) readOpenWorkouts(it.value) }

    /**
     * The sessions open on this device, whatever the services answer: one's own and the ones run here for another member,
     * such as a dependent (RN-INI-PAINEL-005).
     */
    private suspend fun readOpenWorkouts(health: HomeHealthSummary? = data.value.health.value()) {
        val me = data.value.context.value()?.memberId ?: return
        val open = buildMap {
            for (id in setOf(me) + health?.members.orEmpty().map { it.memberId }) deviceWorkout.open(id)?.let { put(id, it) }
        }
        data.update { if (it.context.value()?.memberId == me) it.copy(openWorkouts = open) else it }
    }

    /**
     * One read, shown as soon as it answers. A failed refresh keeps what was shown (RF-APP-DADOS-003); a
     * first read that fails shows the widget's error.
     */
    private suspend fun <T> read(now: (Data) -> Load<T>, put: Data.(Load<T>) -> Data, ask: suspend () -> MfpResult<T>): Answer =
        when (val answer = ask()) {
            is MfpResult.Success -> {
                data.update { it.put(Load.Ready(answer.value)) }
                Answer.Fresh
            }
            is MfpResult.Failure -> {
                data.update { if (now(it) is Load.Ready) it else it.put(Load.Failed) }
                if (now(data.value) is Load.Ready) Answer.Stale else Answer.Missing
            }
        }

    private suspend fun menus(familyId: String, weeks: List<LocalDate>): MfpResult<List<WeekMenu?>> = coroutineScope {
        val answers = weeks.map { async { gateway.weekMenu(familyId, it) } }.awaitAll()
        answers.firstNotNullOfOrNull { it as? MfpResult.Failure } ?: MfpResult.Success(answers.map { it.ok() })
    }

    /** A streak that fills the period goes on in the ones before it: read back until the day that broke it. */
    private suspend fun readEarlierDays(familyId: String, memberId: String, period: SummaryPeriod, withHealth: Boolean): Answer {
        val nutrition = data.value.nutrition.value() ?: return Answer.Fresh
        val health = data.value.health.value()
        if (withHealth && health == null || !streakOf(memberId, nutrition, health.takeIf { withHealth }).openEnded) return Answer.Fresh
        return read({ it.earlierDays }, { copy(earlierDays = it) }) { earlierDays(familyId, memberId, period, withHealth) }
    }

    private suspend fun earlierDays(familyId: String, memberId: String, period: SummaryPeriod, withHealth: Boolean): MfpResult<Int> = coroutineScope {
        var days = 0
        var before = period.before()
        while (true) {
            val asked = before
            val food = async { gateway.nutritionSummary(familyId, asked) }
            val training = if (withHealth) async { gateway.healthSummary(familyId, asked) } else null
            val nutrition = when (val r = food.await()) {
                is MfpResult.Failure -> return@coroutineScope r
                is MfpResult.Success -> r.value
            }
            val health = when (val r = training?.await()) {
                is MfpResult.Failure -> return@coroutineScope r
                is MfpResult.Success -> r.value
                null -> null
            }
            val run = earlierRun(memberId, nutrition, health)
            days += run.days
            if (!run.openEnded) break
            before = before.before()
        }
        MfpResult.Success(days)
    }

    private suspend fun keep(ctx: HomeContext) {
        val d = data.value
        val savedAt = d.savedAt ?: return
        store.keep(
            HomeSnapshot(ctx, d.members.value(), d.menus.value()?.filterNotNull(), d.nutrition.value(), d.health.value(), d.invites.value(), d.earlierDays.value(), savedAt),
        )
    }

    /** With something of an earlier read still on screen, the time shown stays the one of that read. */
    private fun ended(user: Boolean, answers: List<Answer>) = data.update {
        val stale = Answer.Stale in answers
        it.copy(
            refreshing = false,
            savedAt = if (!stale && Answer.Fresh in answers) clock.millis() else it.savedAt,
            failed = stale || (user && Answer.Missing in answers && it.context is Load.Ready),
            tick = it.tick + if (user) 1 else 0,
        )
    }

    /**
     * Once the day and the streak are known: the record of the member only grows (INI-P-21), sent after the service said
     * which one it has, and the complete day is celebrated once a day on this device (RF-INI-PAINEL-007 C04).
     */
    private suspend fun settle() {
        val prefs = preferences.state.value
        val panel = state(data.value, prefs, launched.value, connectivity.online.value, now.value).panel ?: return
        val streak = panel.streak ?: return
        val today = now.value.toLocalDate()
        if (panel.nutrition.value()?.date == today && streak.todayComplete && data.value.celebrating != today &&
            celebratesNow(panel.today, today, store.lastCelebrated(panel.me))
        ) {
            store.celebrated(panel.me, today)
            data.update { it.copy(celebrating = today) }
        }
        if (prefs.loaded && panel.best > (panel.keptBest ?: 0)) viewModelScope.launch { preferences.update(homeBestStreak = panel.best) }
    }

    // --------------------------------------------------------------------------------------------- what the screen shows

    private fun guideDismissed(p: PreferencesState) = p.preferences.firstStepsDismissed?.value == true

    private fun state(d: Data, p: PreferencesState, here: HomeLaunched, online: Boolean, at: LocalDateTime): HomeUiState {
        val ctx = d.context.value()
        val shown = here.forWhom(ctx)
        val order = panelOrder(diary = shown.nutrition, menu = here.nutrition, workouts = shown.health, goals = shown.health)
        return HomeUiState(
            now = at,
            context = d.context,
            order = order,
            panel = ctx?.memberId?.takeIf { ctx.familyId != null }?.let { panel(it, d, p, shown, order, at) },
            guide = ctx?.let { guide(it, d, p, shown) },
            notices = ctx?.let { notices(it, d, p, here, at) } ?: Load.Loading,
            assistantLaunched = here.assistant,
            online = online,
            sessionName = session.session.value?.displayName,
            refreshing = d.refreshing,
            savedAt = d.savedAt,
            refreshedTick = d.tick,
            refreshFailed = d.failed,
        )
    }

    private fun panel(me: String, d: Data, p: PreferencesState, shown: HomeLaunched, order: List<PanelSlot>, at: LocalDateTime): PanelUiState {
        val panel = PanelUiState(
            me = me,
            now = at,
            order = order,
            members = d.members.map { panelMembers(it, me) },
            menus = d.menus,
            nutrition = d.nutrition,
            health = d.health.map { it.withOpenWorkouts(d.openWorkouts) }.takeIf { shown.health },
            earlierDays = d.earlierDays,
            keptBest = p.preferences.homeBestStreak?.value,
        )
        val today = at.toLocalDate()
        val celebrating = d.celebrating == today && d.nutrition.value()?.date == today && panel.today?.complete == true && panel.streak != null
        return if (celebrating) panel.copy(celebrating = true) else panel
    }

    /** It waits for every source, so its tabs do not come in one by one; one that failed only takes its own tab out. */
    private fun guide(ctx: HomeContext, d: Data, p: PreferencesState, shown: HomeLaunched): List<GuideTab>? {
        if (ctx.memberId == null || guideDismissed(p)) return null
        val sources = listOfNotNull(d.members, d.nutrition.takeIf { shown.nutrition }, d.health.takeIf { shown.health }, d.conversations.takeIf { shown.assistant })
        if (Load.Loading in sources) return null
        return setupGuide(
            GuideFacts(
                isAdmin = ctx.isAdmin,
                otherMembers = d.members.value()?.count { it.memberId != ctx.memberId && it.status != MemberStatus.Removed },
                ownConversations = d.conversations.value(),
                assistantLaunched = shown.assistant,
                nutrition = d.nutrition.value()?.setup?.takeIf { shown.nutrition },
                health = d.health.value()?.setup?.takeIf { shown.health },
            ),
            dismissed = false,
        )
    }

    /**
     * The stack of RN-INI-RESUMO-002. While the guide asks for the family's first menu, the notice would ask for the same
     * thing right under it: it waits for the first menu or for the guide to be dismissed (DIV-374).
     */
    private fun notices(ctx: HomeContext, d: Data, p: PreferencesState, here: HomeLaunched, at: LocalDateTime): Load<List<Notice>> {
        val sources = listOfNotNull(d.menus.takeIf { here.nutrition }, d.invites.takeIf { ctx.isAdmin })
        if (Load.Failed in sources) return Load.Failed
        if (Load.Loading in sources) return Load.Loading
        val thisWeek = weekStartOf(at.toLocalDate())
        val menu = d.menus.value()?.firstOrNull { it?.weekStart == thisWeek }
        val guideMayAsk = here.forWhom(ctx).nutrition && !guideDismissed(p) && menu == null
        if (guideMayAsk && d.nutrition is Load.Loading) return Load.Loading
        val guideAsks = guideMayAsk && d.nutrition.value()?.setup?.everHadMenu == false
        return Load.Ready(noticeStack(d.invites.value().orEmpty(), menu, here.nutrition && !guideAsks, thisWeek, d.mcpRequests, p.preferences::isDismissed))
    }

    private companion object {
        val NO_FAMILY_WAITS_MS = listOf(400L, 800L, 1_600L, 3_200L)
        const val NO_FAMILY_LAST_WAIT_MS = 30_000L
    }
}

/**
 * The panel is for adults: the two summaries answer 403 to a dependent with an account (RN-INI-PAINEL-010), whose own Home
 * is the one of module 01. Until that screen exists here, the widgets of a summary stay out for them.
 */
private fun HomeLaunched.forWhom(ctx: HomeContext?): HomeLaunched = if (ctx?.isDependent == true) copy(nutrition = false, health = false) else this

private fun <T, R> Load<T>.map(f: (T) -> R): Load<R> = when (this) {
    Load.Loading -> Load.Loading
    Load.Failed -> Load.Failed
    is Load.Ready -> Load.Ready(f(value))
}

private fun <T> Load<T>.askAgain(): Load<T> = if (this is Load.Failed) Load.Loading else this

private fun <T> MfpResult<T>.ok(): T? = (this as? MfpResult.Success)?.value
