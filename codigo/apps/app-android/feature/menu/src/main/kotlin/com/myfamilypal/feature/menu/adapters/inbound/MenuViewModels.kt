package com.myfamilypal.feature.menu.adapters.inbound

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.code
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.PickedFood
import com.myfamilypal.feature.menu.application.MenuUseCases
import com.myfamilypal.feature.menu.domain.MemberRestrictions
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuGuide
import com.myfamilypal.feature.menu.domain.MenuMeal
import com.myfamilypal.feature.menu.domain.MenuPlan
import com.myfamilypal.feature.menu.domain.MenuRules
import com.myfamilypal.feature.menu.domain.PickedItem
import com.myfamilypal.feature.menu.domain.WeeklyMenu
import dagger.hilt.android.lifecycle.HiltViewModel
import java.time.LocalDate
import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.coroutines.Job
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

// Screen state (UDF) of the menu screens (prototype Cardapio). After each command the screens reload now and again
// after ~1 s (the projections are eventually consistent, 03-cqrs-e-eventos).

sealed interface Load<out T> {
    data object Loading : Load<Nothing>
    data class Ready<T>(val value: T) : Load<T>
    data class Failed(val error: MfpError) : Load<Nothing>
}

/** Messages shown once, built in the UI from a resource (the state layer knows no Context). */
sealed interface MenuNotice {
    data class Generated(val weekStart: LocalDate) : MenuNotice
    data class Approved(val weekStart: LocalDate) : MenuNotice
    data class WeekRepeated(val weekStart: LocalDate) : MenuNotice
    /** The draft made step by step. */
    data class Planned(val weekStart: LocalDate) : MenuNotice
    data class DayCleared(val date: LocalDate) : MenuNotice
    data class Discarded(val weekStart: LocalDate) : MenuNotice
    data object MealSaved : MenuNotice
    data object MealCleared : MenuNotice
    data class MealRepeated(val days: Int) : MenuNotice
}

sealed interface MenuEffect {
    /** [then] goes on top of [route]: where "Voltar" finds it. */
    data class Navigate(val route: MfpRoute, val then: MfpRoute? = null) : MenuEffect
    data object Back : MenuEffect
    data class Snackbar(val notice: MenuNotice) : MenuEffect
}

/** What the menu screens share across the back stack: a change counter and the message the next visible screen shows. */
@Singleton
class MenuChanges @Inject constructor() {
    private val _version = MutableStateFlow(0)
    val version: StateFlow<Int> = _version.asStateFlow()
    private var notice: MenuNotice? = null

    fun changed(notice: MenuNotice? = null) {
        _version.update { it + 1 }
        if (notice != null) this.notice = notice
    }

    fun take(): MenuNotice? = notice.also { notice = null }

    /** The week the menu opens at when the step by step closes: it can go to another one. */
    private var week: LocalDate? = null
    fun openWeek(weekStart: LocalDate) { week = weekStart }
    fun takeWeek(): LocalDate? = week.also { week = null }

    /** A message not shown yet is the account's (DIV-2212). */
    fun signedOut() { notice = null; week = null }
}

/** The search of the diary for a meal: [taken] items are in it, or one goes in the place of [swap]. */
internal fun searchFor(date: LocalDate, meal: Meal, taken: Int = 0, swap: String? = null) =
    MfpRoute.MenuFoodSearch(date.toString(), meal.wire, if (swap == null) MenuRules.MEAL_ITEMS_MAX - taken else 1, swap)

internal fun List<PickedFood>.toItems() = map { PickedItem(it.isFood, it.itemId, it.measureId, it.quantity, it.name) }

internal fun errorCode(error: MfpError) = if (error is MfpError.Network) "network" else error.code ?: "unknown"

abstract class MenuBaseViewModel(protected val useCases: MenuUseCases, protected val changes: MenuChanges) : ViewModel() {
    private val _effects = Channel<MenuEffect>(Channel.BUFFERED)
    val effects = _effects.receiveAsFlow()
    private val _busy = MutableStateFlow(false)
    val busy: StateFlow<Boolean> = _busy.asStateFlow()
    private val _error = MutableStateFlow<String?>(null)

    /** Code of the last refused command (problem+json `code`, or `network`). */
    val error: StateFlow<String?> = _error.asStateFlow()

    protected fun emit(effect: MenuEffect) {
        _effects.trySend(effect)
    }

    fun takeNotice() = changes.take()

    /** Runs a command once at a time, with [running] telling so; a failure becomes [error] and [onError]. */
    protected fun <T> run(block: suspend () -> MfpResult<T>, onError: (String) -> Unit = {}, running: MutableStateFlow<Boolean> = _busy, onDone: (T) -> Unit) {
        if (running.value) return
        viewModelScope.launch {
            running.value = true
            _error.value = null
            when (val r = block()) {
                is MfpResult.Success -> onDone(r.value)
                is MfpResult.Failure -> {
                    val code = errorCode(r.error)
                    _error.value = code
                    onError(code)
                }
            }
            running.value = false
        }
    }

    protected fun reloadOnChanges(reload: () -> Unit) {
        viewModelScope.launch {
            // The view lags behind the command, now and then by more than a second (DIV-1310).
            changes.version.drop(1).collectLatest {
                reload()
                REREAD_DELAYS_MS.forEach {
                    delay(it)
                    reload()
                }
            }
        }
    }
}

/** The 4 weeks before the one on screen that "Repetir uma semana" offers (RF-ALI-CARDAPIO-012). */
private const val PAST_WEEKS = 4L

/** Waits before each new read of the week after a command: 1.5 s and 4 s after it, as the web-app. */
private val REREAD_DELAYS_MS = listOf(1_500L, 2_500L)

/**
 * The family's weekly menu (prototype Cardapio): week navigation, day chips, coverage, meals, generate, approve and
 * repeat a week. RF-ALI-CARDAPIO-001, -002, -003, -005, -006, -008, -009, -012, -018 to -020 and RF-ALI-RESTRICAO-004.
 */
@HiltViewModel
class MenuWeekViewModel @Inject constructor(useCases: MenuUseCases, changes: MenuChanges) : MenuBaseViewModel(useCases, changes) {
    data class State(
        val context: MenuContext,
        val today: LocalDate,
        val weekStart: LocalDate,
        val day: LocalDate,
        val menu: Load<WeeklyMenu?>,
        /** The week whose menu is being generated: from the request until the member sees it (RF-ALI-CARDAPIO-018). */
        val generatingWeek: LocalDate? = null,
        /** The week of the menu that has arrived; [generating] goes on until the scene ends. */
        val generated: LocalDate? = null,
        /** The generation that failed, for "Tentar de novo" (RF-ALI-CARDAPIO-018 C05). */
        val failedGeneration: Generation? = null,
        /** The first-use guide, read when the week has no menu and the member can edit (RF-ALI-CARDAPIO-013). */
        val guide: MenuGuide? = null,
        /** What was started step by step and not created yet (RF-ALI-CARDAPIO-016 C11). */
        val plan: MenuPlan? = null,
        /** Warnings just closed, hidden while the service saves it (RF-ALI-CARDAPIO-009 C05). */
        val closing: Set<String> = emptySet(),
        /** Code of a refused "Fechar aviso": the warning is back on screen. */
        val dismissError: String? = null,
    ) {
        val past get() = MenuRules.isPastWeek(weekStart, today)
        val canEdit get() = context.canEdit && !past

        /** The scene of the wait is on screen; the other weeks show what they have. */
        val generating get() = generatingWeek == weekStart

        /** "Repetir esta semana" on a past week copies it into the week of today. */
        val repeatTarget: LocalDate get() = if (past) MenuRules.mondayOf(today) else weekStart
    }

    /** What was asked of the generator. */
    data class Generation(val weekStart: LocalDate, val replaceExisting: Boolean, val includeLateSnack: Boolean)

    private val _state = MutableStateFlow<Load<State>>(Load.Loading)
    val state: StateFlow<Load<State>> = _state.asStateFlow()
    private val _tableRestrictions = MutableStateFlow<List<MemberRestrictions>?>(null)

    /** The restrictions of everyone at the table, for the generate sheet's note; null while they are read, or when someone's could not be. */
    val tableRestrictions: StateFlow<List<MemberRestrictions>?> = _tableRestrictions.asStateFlow()
    private var readingTable: Job? = null
    private val _pastWeeks = MutableStateFlow<Load<List<WeeklyMenu>>>(Load.Loading)
    val pastWeeks: StateFlow<Load<List<WeeklyMenu>>> = _pastWeeks.asStateFlow()

    /** The source week waiting for "Substituir?" after `menu-exists` (DEC-104 item 1). */
    private val _replace = MutableStateFlow<LocalDate?>(null)
    private var rereadJob: Job? = null

    /** The week the screen was opened on; without it, the week of today. */
    private var opening: LocalDate? = null
    val replace: StateFlow<LocalDate?> = _replace.asStateFlow()

    init {
        load()
        reloadOnChanges { reloadWeek() }
    }

    /** What is about to be taken out, and waits for the confirmation. */
    enum class Removal { Day, Week }

    /** Here and not saved with the screen: a new process opens on the week of today, and the question would name another menu. */
    private val _removing = MutableStateFlow<Removal?>(null)
    val removing: StateFlow<Removal?> = _removing.asStateFlow()

    fun askRemoval(what: Removal) { _removing.value = what }
    fun cancelRemoval() { _removing.value = null }

    /** Only once: turning the device draws the screen again, on the week the member went to since. */
    fun openOn(date: LocalDate) {
        if (opening != null) return
        opening = date
        goWeek(date)
    }

    fun retry() = load()

    private fun load() {
        _state.value = Load.Loading
        viewModelScope.launch {
            val ctx = when (val r = useCases.context()) {
                is MfpResult.Success -> r.value ?: kotlin.run { _state.value = Load.Failed(MfpError.NotFound("family-not-found")); return@launch }
                is MfpResult.Failure -> { _state.value = Load.Failed(r.error); return@launch }
            }
            val today = useCases.today()
            val monday = MenuRules.mondayOf(opening ?: today)
            val s = State(ctx, today, monday, if (monday == MenuRules.mondayOf(today)) today else monday, Load.Loading)
            _state.value = Load.Ready(s)
            fetch(s.weekStart)
        }
    }

    private fun current() = (_state.value as? Load.Ready)?.value

    /**
     * The screen is back in front: the week is read again, because what it shows also changes outside the menu, as
     * the steps of the guide (RF-ALI-CARDAPIO-013 C03), a member's target or restrictions. The week on screen stays meanwhile, and stays if it fails.
     */
    fun shown() {
        changes.takeWeek()?.let { goWeek(it) }
        val s = current()?.takeIf { it.menu is Load.Ready } ?: return
        viewModelScope.launch { fetch(s.weekStart) }
        rereadSoon() // the coverage of a new target is recalculated a moment later (DIV-1312)
    }

    private suspend fun fetch(weekStart: LocalDate) {
        val s = current() ?: return
        // Kept on this device: it is there even when the week does not load (RF-ALI-CARDAPIO-016 C11).
        val plan = if (s.context.canEdit) useCases.plan(s.context, weekStart) else null
        current()?.let { if (it.weekStart == weekStart) _state.value = Load.Ready(it.copy(plan = plan)) }
        val r = useCases.week(s.context, weekStart)
        // The guide only shows in place of the empty week; a guide that fails to load leaves the empty state.
        val guide = if (r is MfpResult.Success && r.value == null && s.context.canEdit) (useCases.guide(s.context) as? MfpResult.Success)?.value else null
        val now = current() ?: return
        if (now.weekStart != weekStart) return
        if (r is MfpResult.Failure && now.menu is Load.Ready) return // a failed second read keeps the week on screen
        _state.value = Load.Ready(now.copy(menu = when (r) { is MfpResult.Success -> Load.Ready(r.value); is MfpResult.Failure -> Load.Failed(r.error) }, guide = guide))
    }

    private fun reloadWeek() {
        val s = current() ?: return
        viewModelScope.launch { fetch(s.weekStart) }
    }

    /** The week is read from a view that lags a moment behind the command: read again after it, as the web-app (DIV-1176). */
    private fun rereadSoon() {
        rereadJob?.cancel()
        rereadJob = viewModelScope.launch {
            REREAD_DELAYS_MS.forEach {
                delay(it)
                current()?.let { s -> fetch(s.weekStart) }
            }
        }
    }

    fun retryWeek() {
        val s = current() ?: return
        _state.value = Load.Ready(s.copy(menu = Load.Loading))
        reloadWeek()
    }

    fun goWeek(weekStart: LocalDate, day: LocalDate? = null) {
        val s = current() ?: return
        val monday = MenuRules.mondayOf(weekStart)
        val d = day?.takeIf { MenuRules.mondayOf(it) == monday } ?: if (MenuRules.mondayOf(s.today) == monday) s.today else monday
        _state.value = Load.Ready(s.copy(weekStart = monday, day = d, menu = if (monday == s.weekStart) s.menu else Load.Loading, plan = if (monday == s.weekStart) s.plan else null, dismissError = if (monday == s.weekStart) s.dismissError else null))
        if (monday == s.weekStart) return
        if (s.generated != null) showGenerated() // left before the scene was over
        viewModelScope.launch { fetch(monday) }
    }

    /** RN-ALI-CARDAPIO-028: who was on today goes on to the new day, on its week; who had chosen another day stays on it. */
    fun checkToday() {
        val s = current() ?: return
        val today = useCases.today()
        if (today == s.today) return
        _state.value = Load.Ready(s.copy(today = today))
        if (s.day == s.today) goWeek(today, today)
    }

    fun selectDay(day: LocalDate) {
        val s = current() ?: return
        _state.value = Load.Ready(s.copy(day = day))
    }

    /** Reads them again each time the sheet opens: someone may have changed theirs, or a read may have failed. */
    fun loadTableRestrictions() {
        val s = current() ?: return
        _tableRestrictions.value = null
        readingTable?.cancel()
        readingTable = viewModelScope.launch { _tableRestrictions.value = useCases.tableRestrictions(s.context) }
    }

    fun loadPastWeeks() {
        val s = current() ?: return
        _pastWeeks.value = Load.Loading
        viewModelScope.launch {
            val weeks = (1..PAST_WEEKS).map { s.weekStart.minusWeeks(it) }
            val read = weeks.map { w -> async { useCases.week(s.context, w) } }.awaitAll()
            // None could be read: there may be weeks to repeat, and the sheet does not say there are none.
            val failed = read.filterIsInstance<MfpResult.Failure>()
            _pastWeeks.value = if (failed.size == read.size) Load.Failed(failed.first().error) else Load.Ready(read.mapNotNull { (it as? MfpResult.Success)?.value })
        }
    }

    fun generate(replaceExisting: Boolean, includeLateSnack: Boolean) {
        val s = current() ?: return
        generate(s, Generation(s.weekStart, replaceExisting, includeLateSnack))
    }

    fun retryGeneration() {
        val s = current() ?: return
        generate(s, s.failedGeneration ?: return)
    }

    private fun generate(s: State, asked: Generation) {
        if (busy.value) return
        _state.value = Load.Ready(s.copy(generatingWeek = asked.weekStart, generated = null, failedGeneration = null))
        run(
            { useCases.generate(s.context, asked.weekStart, asked.replaceExisting, asked.includeLateSnack) },
            onError = { current()?.let { _state.value = Load.Ready(it.copy(generatingWeek = null, failedGeneration = asked)) } },
        ) {
            viewModelScope.launch {
                fetch(asked.weekStart)
                // The view lags behind the command: the scene goes on instead of opening an empty week (DIV-1176).
                for (wait in REREAD_DELAYS_MS) {
                    if (current()?.let { it.generating && it.menu == Load.Ready(null) } != true) break
                    delay(wait)
                    fetch(asked.weekStart)
                }
                val now = current()?.takeIf { it.generatingWeek == asked.weekStart } ?: return@launch // another week is being generated
                _state.value = Load.Ready(now.copy(generated = asked.weekStart))
                // Looking at another week, there is no scene to finish.
                if (!now.generating) showGenerated()
                rereadSoon()
            }
        }
    }

    /** The scene of the wait ended, on its own or by "Ver agora": the menu opens. */
    fun showGenerated() {
        val s = current() ?: return
        val weekStart = s.generated ?: return
        _state.value = Load.Ready(s.copy(generatingWeek = null, generated = null))
        emit(MenuEffect.Snackbar(MenuNotice.Generated(weekStart)))
    }

    fun planWeek(resume: Boolean = false) {
        val s = current() ?: return
        emit(MenuEffect.Navigate(MfpRoute.MenuPlan(s.weekStart.toString(), resume)))
    }

    /** "Descartar": the plan is only on this device. */
    fun discardPlan() {
        val s = current() ?: return
        viewModelScope.launch {
            useCases.forgetPlan(s.context, s.weekStart)
            current()?.let { if (it.weekStart == s.weekStart) _state.value = Load.Ready(it.copy(plan = null)) }
        }
    }

    /** "Dispensar" (RF-ALI-CARDAPIO-013 C05): the guide leaves for this member; the empty week stays. */
    fun dismissGuide() {
        val s = current() ?: return
        run({ useCases.dismissGuide(s.context) }) {
            current()?.let { _state.value = Load.Ready(it.copy(guide = null)) }
        }
    }

    /** "Fechar aviso" (RF-ALI-CARDAPIO-009 C05): it leaves at once and comes back if the service refuses. */
    fun dismissWarnings(codes: List<String>) {
        val s = current() ?: return
        val menu = (s.menu as? Load.Ready)?.value ?: return
        _state.value = Load.Ready(s.copy(closing = s.closing + codes, dismissError = null))
        viewModelScope.launch {
            val r = useCases.dismissWarnings(s.context, menu.menuId, codes)
            if (r is MfpResult.Success) {
                forget(menu.menuId, codes)
                fetch(s.weekStart)
            }
            val now = current() ?: return@launch
            val refused = (r as? MfpResult.Failure)?.takeIf { now.weekStart == s.weekStart }?.let { errorCode(it.error) }
            _state.value = Load.Ready(now.copy(closing = now.closing - codes.toSet(), dismissError = refused ?: now.dismissError))
        }
    }

    /** The service saved the dismissal: the warnings stay closed even if the week cannot be read again now. */
    private fun forget(menuId: String, codes: List<String>) {
        val s = current() ?: return
        val menu = (s.menu as? Load.Ready)?.value?.takeIf { it.menuId == menuId } ?: return
        _state.value = Load.Ready(s.copy(menu = Load.Ready(menu.copy(warnings = menu.warnings - codes.toSet()))))
    }

    fun approve(onDone: () -> Unit) {
        val s = current() ?: return
        val menu = (s.menu as? Load.Ready)?.value ?: return
        run({ useCases.approve(s.context, menu.menuId) }, onError = { onDone() }) {
            onDone()
            reloadWeek()
            rereadSoon()
            emit(MenuEffect.Snackbar(MenuNotice.Approved(s.weekStart)))
        }
    }

    /** RF-ALI-CARDAPIO-019: every meal of the open day leaves the menu. */
    fun clearDay() {
        val s = current() ?: return
        remove(s, MenuNotice.DayCleared(s.day)) { useCases.clearDay(s.context, it, s.day) }
    }

    /** RF-ALI-CARDAPIO-020: the menu of the open week, for the whole family. */
    fun discardMenu() {
        val s = current() ?: return
        remove(s, MenuNotice.Discarded(s.weekStart)) { useCases.discardMenu(s.context, it) }
    }

    private fun remove(s: State, notice: MenuNotice, command: suspend (menuId: String) -> MfpResult<Unit>) {
        val menu = (s.menu as? Load.Ready)?.value ?: return cancelRemoval()
        run(
            { command(menu.menuId) },
            onError = {
                cancelRemoval()
                // Someone may have changed or discarded the menu, or the answer was lost after it was: the week tells. Without
                // connection the read fails too, and the menu stays on screen (RF-ALI-CARDAPIO-020 C06).
                reloadWeek()
            },
        ) {
            cancelRemoval()
            reloadWeek()
            rereadSoon()
            emit(MenuEffect.Snackbar(notice))
        }
    }

    /** Copies [source] into [target] (RF-ALI-CARDAPIO-012); a week with a menu asks first (DEC-104 item 1). */
    fun repeatWeek(source: LocalDate, target: LocalDate, replaceExisting: Boolean) {
        val s = current() ?: return
        run(
            { useCases.duplicateWeek(s.context, source, target, replaceExisting) },
            onError = { code -> if (code == "menu-exists") _replace.value = source },
        ) {
            _replace.value = null
            goWeek(target)
            reloadWeek()
            rereadSoon()
            emit(MenuEffect.Snackbar(MenuNotice.WeekRepeated(target)))
        }
    }

    fun cancelReplace() {
        _replace.value = null
    }

    fun adjust(meal: MenuMeal) = emit(MenuEffect.Navigate(MfpRoute.MenuMeal(meal.date.toString(), meal.meal.wire)))

    /** A meal of the open day without anything opens the search (RN-ALI-CARDAPIO-024, -027); the meal's page takes what is picked. */
    fun choose(meal: Meal) {
        val day = current()?.day ?: return
        emit(MenuEffect.Navigate(MfpRoute.MenuMeal(day.toString(), meal.wire), then = searchFor(day, meal)))
    }
    fun navigate(route: MfpRoute) = emit(MenuEffect.Navigate(route))
}

/** Today's and tomorrow's meals of the family menu (prototype Cardapio, state hoje; RF-ALI-CARDAPIO-011). An adult opens a meal to adjust it. */
@HiltViewModel
class MenuTodayViewModel @Inject constructor(useCases: MenuUseCases, changes: MenuChanges) : MenuBaseViewModel(useCases, changes) {
    data class Day(val date: LocalDate, val meals: List<MenuMeal>)
    /** [tomorrowUnread]: tomorrow is in the next week's menu, which could not be read, and may be being read again ([retrying]). */
    data class State(val context: MenuContext, val today: Day, val tomorrow: Day, val draft: Boolean, val tomorrowUnread: Boolean = false, val retrying: Boolean = false)

    private val _state = MutableStateFlow<Load<State>>(Load.Loading)
    val state: StateFlow<Load<State>> = _state.asStateFlow()

    init {
        load()
        // What is on screen stays when this reading fails, as the week does.
        reloadOnChanges { load(keep = _state.value is Load.Ready) }
    }

    fun retry() {
        _state.value = Load.Loading
        load()
    }

    /** The screen is back in front: the day is read again, as in [MenuWeekViewModel.shown]. */
    fun shown() {
        if (_state.value is Load.Ready) load(keep = true)
    }

    /** RN-ALI-CARDAPIO-028: the two days on screen are the ones of the device. */
    fun checkToday() {
        if ((_state.value as? Load.Ready)?.value?.today?.date?.equals(useCases.today()) == false) load(keep = true)
    }

    private fun load(keep: Boolean = false) {
        fun fail(error: MfpError) {
            if (!keep) _state.value = Load.Failed(error)
        }
        viewModelScope.launch {
            val ctx = when (val r = useCases.context()) {
                is MfpResult.Success -> r.value ?: return@launch fail(MfpError.NotFound("family-not-found"))
                is MfpResult.Failure -> return@launch fail(r.error)
            }
            val today = useCases.today()
            val tomorrow = today.plusDays(1)
            val thisWeek = when (val r = useCases.week(ctx, today)) {
                is MfpResult.Success -> r.value
                is MfpResult.Failure -> return@launch fail(r.error)
            }
            val draft = thisWeek?.status == com.myfamilypal.feature.menu.domain.MenuStatus.Draft
            val state = State(ctx, Day(today, MenuRules.mealsOf(thisWeek, today)), Day(tomorrow, MenuRules.mealsOf(thisWeek, tomorrow)), draft)
            // Tomorrow may be in the next week's menu, which may fail alone: today stays, and tomorrow says so (DIV-2802).
            _state.value = Load.Ready(if (MenuRules.mondayOf(tomorrow) == MenuRules.mondayOf(today)) state else withTomorrow(state))
        }
    }

    /** [state] with tomorrow read from its own week; what was already on screen stays when the reading fails. */
    private suspend fun withTomorrow(state: State): State {
        val date = state.tomorrow.date
        return when (val r = useCases.week(state.context, date)) {
            is MfpResult.Success -> state.copy(tomorrow = Day(date, MenuRules.mealsOf(r.value, date)), tomorrowUnread = false, retrying = false)
            is MfpResult.Failure -> {
                val before = (_state.value as? Load.Ready)?.value?.takeIf { it.tomorrow.date == date && !it.tomorrowUnread }
                state.copy(tomorrow = before?.tomorrow ?: state.tomorrow, tomorrowUnread = before == null, retrying = false)
            }
        }
    }

    /** "Tentar de novo" of tomorrow reads its menu only. */
    fun retryTomorrow() {
        val asked = (_state.value as? Load.Ready)?.value?.takeIf { it.tomorrowUnread && !it.retrying }?.copy(retrying = true) ?: return
        _state.value = Load.Ready(asked)
        viewModelScope.launch {
            val read = withTomorrow(asked)
            // The days were read again meanwhile: theirs is the newer answer.
            if ((_state.value as? Load.Ready)?.value === asked) _state.value = Load.Ready(read)
        }
    }

    fun openWeek() = emit(MenuEffect.Navigate(MfpRoute.Menu))

    fun adjust(meal: MenuMeal) = emit(MenuEffect.Navigate(MfpRoute.MenuMeal(meal.date.toString(), meal.meal.wire)))
}
