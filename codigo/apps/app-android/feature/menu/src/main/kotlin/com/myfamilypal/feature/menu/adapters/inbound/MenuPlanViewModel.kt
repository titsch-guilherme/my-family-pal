package com.myfamilypal.feature.menu.adapters.inbound

import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.application.MenuUseCases
import com.myfamilypal.feature.menu.domain.CopySource
import com.myfamilypal.feature.menu.domain.DayPreview
import com.myfamilypal.feature.menu.domain.Dish
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.Member
import com.myfamilypal.feature.menu.domain.MemberRestrictions
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuMeal
import com.myfamilypal.feature.menu.domain.MenuPlan
import com.myfamilypal.feature.menu.domain.MenuRules
import com.myfamilypal.feature.menu.domain.PreviewDay
import com.myfamilypal.feature.menu.domain.Slot
import com.myfamilypal.feature.menu.domain.Suggestion
import com.myfamilypal.feature.menu.domain.WeeklyMenu
import dagger.hilt.android.lifecycle.HiltViewModel
import java.time.LocalDate
import javax.inject.Inject
import kotlinx.coroutines.Job
import kotlinx.coroutines.async
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

/**
 * "Montar passo a passo" (prototype Cardapio, states montarInicio to montarSubstituir): the week and the meals to plan, a
 * step for each day and the summary that creates the draft. Each choice is kept on the device at once; the amounts and the
 * suggestions are the service's. RF-ALI-CARDAPIO-016, RN-ALI-CARDAPIO-021 and -022.
 */
@HiltViewModel
class MenuPlanViewModel @Inject constructor(useCases: MenuUseCases, changes: MenuChanges) : MenuBaseViewModel(useCases, changes) {
    enum class Waiting { Running, Ready }

    data class State(
        val context: MenuContext,
        val today: LocalDate,
        val weekStart: LocalDate,
        /** Null until "Começar". */
        val plan: MenuPlan? = null,
        /** The day of the step on screen, the size of [days] on the summary; null on the first page. */
        val step: Int? = null,
        /** The open meal someone picked; otherwise the first one. */
        val picked: Meal? = null,
        val dishes: Load<List<Dish>> = Load.Loading,
        /** The last reading of [dishes] failed: they still name what is chosen, but their warnings may be old. */
        val dishesError: MfpError? = null,
        /** The menu the week already has. */
        val menu: Load<WeeklyMenu?> = Load.Loading,
        /** The meals of the week before, for the first day to copy from. */
        val before: List<MenuMeal> = emptyList(),
        /** Empty until everyone's is read: the names of some would leave somebody out (DIV-2582). */
        val restrictions: List<MemberRestrictions> = emptyList(),
        val withTarget: List<Member> = emptyList(),
        /** Each day as the service last gave it; while it is calculated again, it stays as it was. */
        val previews: Map<LocalDate, Preview> = emptyMap(),
        /** Code of the refused calculation. */
        val previewError: String? = null,
        /** The scene while the app completes the week (RF-ALI-CARDAPIO-018 C08). */
        val waiting: Waiting? = null,
        /** Code of a refused "Completar com o app". */
        val completeError: String? = null,
        val replacing: Boolean = false,
    ) {
        val days: List<LocalDate> get() = MenuPlan.days(weekStart, today)
        val date: LocalDate? get() = step?.let { days.getOrNull(it) }
        val atSummary get() = step == days.size

        val open: Meal?
            get() {
                val waitingFor = date?.let { plan?.openMeals(it) }.orEmpty()
                return picked?.takeIf { it in waitingFor } ?: waitingFor.firstOrNull()
            }

        /** What there is to choose from: without the warnings of now there is no list, as in "Trocar a receita" (DIV-2470). */
        val toChoose: Load<List<Dish>> get() = dishesError?.let { Load.Failed(it) } ?: dishes

        fun dishOf(id: String?): Dish? = (dishes as? Load.Ready)?.value?.firstOrNull { it.recipeId == id }

        /** What the service is asked for a day: with suggestions for the open meal when it is the day on screen. */
        fun asking(day: LocalDate): PreviewDay? = plan?.let { PreviewDay(day, it.choicesToSend(days), it.includeLateSnack, open.takeIf { _ -> day == date }) }

        /** Whether what is on screen was calculated with every meal of the day: just after the last choice, it still is not. */
        fun isWholeDay(day: LocalDate): Boolean {
            val asked = previews[day]?.asked?.choices.orEmpty()
            return plan?.meals.orEmpty().all { meal -> asked.any { it.date == day && it.meal == meal } }
        }

        /** Of the open meal, once they are of what is chosen now. */
        val suggestions: List<Suggestion>? get() = date?.let { d -> previews[d]?.takeIf { it.asked == asking(d) }?.day?.suggestions }

        /** Where "Copiar de" copies from; null hides it (C17). */
        val source: CopySource?
            get() {
                val d = date ?: return null
                if (dishes !is Load.Ready) return null
                return plan?.copySource(d, days, before + (menu as? Load.Ready)?.value?.meals.orEmpty()) { dishOf(it) != null }
            }
    }

    data class Preview(val asked: PreviewDay, val day: DayPreview)

    private val _state = MutableStateFlow<Load<State>>(Load.Loading)
    val state: StateFlow<Load<State>> = _state.asStateFlow()
    private var opened: Pair<String, Boolean>? = null
    private var weekJob: Job? = null
    private var previewJob: Job? = null
    private var refreshJob: Job? = null
    private var completeJob: Job? = null

    /** One write after the other: the last choice is the one that stays. */
    private val writing = Mutex()

    private fun current() = (_state.value as? Load.Ready)?.value
    private fun update(change: State.() -> State) {
        current()?.let { _state.value = Load.Ready(it.change()) }
    }

    /** Opens the week that starts on [week] (ISO); the same one again keeps the step on screen, with the family's restrictions of now. */
    fun load(week: String, resume: Boolean) {
        if (opened == week to resume && _state.value !is Load.Failed) return refresh()
        opened = week to resume
        load()
    }

    fun retry() = load()

    private fun load() {
        val (week, resume) = opened ?: return
        _state.value = Load.Loading
        viewModelScope.launch {
            val ctx = when (val r = useCases.context()) {
                is MfpResult.Success -> r.value ?: return@launch fail(MfpError.NotFound("family-not-found"))
                is MfpResult.Failure -> return@launch fail(r.error)
            }
            val today = useCases.today()
            val weekStart = MenuRules.mondayOf(LocalDate.parse(week))
            // C13: planning is up to the adults, and a week that is over is only for consulting.
            if (!ctx.canEdit || MenuRules.isPastWeek(weekStart, today)) return@launch emit(MenuEffect.Back)
            val plan = useCases.plan(ctx, weekStart)
            val s = State(ctx, today, weekStart, plan)
            _state.value = Load.Ready(if (plan != null && resume) s.copy(step = plan.nextDay(s.days)?.let(s.days::indexOf) ?: s.days.size) else s)
            preview()
            readWeek()
            refresh()
            launch {
                val targets = ctx.members.map { m -> async { m.takeIf { (useCases.targets(ctx, m.memberId) as? MfpResult.Success)?.value != null } } }.mapNotNull { it.await() }
                update { copy(withTarget = targets) }
            }
        }
    }

    private fun fail(error: MfpError) {
        _state.value = Load.Failed(error)
    }

    private fun readWeek() {
        val s = current() ?: return
        weekJob?.cancel()
        weekJob = viewModelScope.launch {
            launch {
                val r = useCases.week(s.context, s.weekStart)
                update { copy(menu = when (r) { is MfpResult.Success -> Load.Ready(r.value); is MfpResult.Failure -> Load.Failed(r.error) }) }
            }
            launch {
                val before = (useCases.week(s.context, s.weekStart.minusWeeks(1)) as? MfpResult.Success)?.value?.meals.orEmpty()
                update { copy(before = before) }
            }
        }
    }

    /** A diet or an allergy set in another screen changes what conflicts: read again on coming back and on every list opened. */
    fun refresh() {
        val ctx = current()?.context ?: return
        refreshJob?.cancel()
        refreshJob = viewModelScope.launch {
            launch { readDishes() }
            launch { useCases.tableRestrictions(ctx).orEmpty().let { r -> update { copy(restrictions = r) } } }
        }
    }

    private suspend fun readDishes() {
        val ctx = current()?.context ?: return
        val r = useCases.dishes(ctx)
        // Reading again keeps the names on screen when it fails.
        when (r) {
            is MfpResult.Success -> update { copy(dishes = Load.Ready(r.value), dishesError = null) }
            is MfpResult.Failure -> return update { copy(dishes = dishes as? Load.Ready ?: Load.Failed(r.error), dishesError = r.error) }
        }
        checkPlan()
    }

    /** C12, on coming back: a dish that left the catalog, or that now conflicts with a restriction, is to choose again. */
    private suspend fun checkPlan() {
        val s = current() ?: return
        val dishes = (s.dishes as? Load.Ready)?.value ?: return
        val plan = s.plan ?: return
        val valid = plan.withCatalog(dishes)
        if (valid != plan) keep(valid)
    }

    /** Another week, on the first page. */
    fun goWeek(weekStart: LocalDate) {
        val s = current() ?: return
        if (MenuRules.isPastWeek(weekStart, s.today)) return
        viewModelScope.launch {
            val plan = useCases.plan(s.context, weekStart)
            update { copy(weekStart = weekStart, plan = plan, menu = Load.Loading, before = emptyList(), previews = emptyMap()) }
            readWeek()
            checkPlan()
        }
    }

    fun begin(meals: List<Meal>) {
        val s = current() ?: return
        val planned = Meal.entries.filter { it in meals }
        val plan = s.plan?.copy(meals = planned) ?: MenuPlan(s.weekStart, planned, savedOn = s.today)
        keep(plan)
        goTo(plan.nextDay(s.days)?.let(s.days::indexOf) ?: s.days.size)
    }

    fun goTo(step: Int?) {
        update { copy(step = step, picked = null, previewError = null) }
        preview()
    }

    /** "Voltar": the day before, the first page and then the menu, at this week. What was being completed stops. */
    fun back() {
        val s = current() ?: return emit(MenuEffect.Back)
        when {
            s.waiting != null -> { completeJob?.cancel(); update { copy(waiting = null) } }
            s.step == null -> { changes.openWeek(s.weekStart); emit(MenuEffect.Back) }
            else -> goTo(if (s.step == 0) null else s.step - 1)
        }
    }

    /** Everything chosen is kept at once: stopping loses nothing (C11). */
    private fun keep(plan: MenuPlan) {
        val s = current() ?: return
        val kept = plan.copy(savedOn = s.today)
        update { copy(plan = kept) }
        viewModelScope.launch { writing.withLock { useCases.keepPlan(s.context, kept) } }
        preview()
    }

    fun openMeal(meal: Meal) {
        update { copy(picked = meal) }
        preview()
    }

    /** [recipeId] null is "Não planejar". */
    fun pick(meal: Meal, recipeId: String?) {
        val s = current() ?: return
        val date = s.date ?: return
        update { copy(picked = null) }
        keep((s.plan ?: return).accept(s.dishOf(recipeId)).choose(date, meal, recipeId))
    }

    /** "Trocar": the meal opens again. */
    fun swap(meal: Meal) {
        val s = current() ?: return
        val date = s.date ?: return
        update { copy(picked = meal) }
        keep((s.plan ?: return).reopen(listOf(Slot(date, meal))))
    }

    fun copyDay() {
        val s = current() ?: return
        val date = s.date ?: return
        val source = s.source ?: return
        update { copy(picked = null) }
        keep(source.meals.fold((s.plan ?: return).copyWholeDay(date, source)) { p, (_, id) -> p.accept(s.dishOf(id)) })
    }

    fun repeat(meal: Meal, dates: List<LocalDate>) {
        val s = current() ?: return
        val plan = s.plan ?: return
        val recipeId = s.date?.let { plan.dishOf(it, meal) } ?: return
        keep(dates.fold(plan) { p, d -> p.choose(d, meal, recipeId) })
    }

    /** What is on screen, as the service would make it: the open day with its suggestions, or every day on the summary. */
    private fun preview() {
        val s = current() ?: return
        s.step ?: return
        val asked = (s.date?.let(::listOf) ?: s.days).mapNotNull(s::asking).filter { s.previews[it.date]?.asked != it }
        previewJob?.cancel()
        update { copy(previewError = null) }
        if (asked.isEmpty()) return
        previewJob = viewModelScope.launch {
            asked.forEach { input ->
                launch {
                    when (val r = useCases.previewDay(s.context, input)) {
                        is MfpResult.Success -> {
                            update { copy(previews = previews + (input.date to Preview(input, r.value))) }
                            // C12: a dish that left the catalog in the middle of the plan opens its meal again.
                            val gone = r.value.unavailable.filter { u -> current()?.plan?.dishOf(u.date, u.meal) != null }
                            if (gone.isNotEmpty()) current()?.plan?.let { keep(it.reopen(gone)) }
                        }
                        is MfpResult.Failure -> update { copy(previewError = errorCode(r.error)) }
                    }
                }
            }
        }
    }

    fun retryPreview() = preview()

    /** C07: keeps every choice, and brings the ones that are missing. */
    fun complete() {
        val s = current() ?: return
        val plan = s.plan ?: return
        if (s.waiting != null) return
        update { copy(waiting = Waiting.Running, completeError = null) }
        completeJob = viewModelScope.launch {
            when (val r = useCases.previewDay(s.context, PreviewDay(s.days.first(), plan.choicesToSend(s.days), plan.includeLateSnack, complete = true))) {
                is MfpResult.Success -> {
                    val kept = plan.reopen(r.value.unavailable)
                    keep(kept.choose(r.value.completed.filter { it.recipeId != null && it.meal in plan.meals && it.date in s.days && kept.choiceOf(it.date, it.meal) == null }))
                    update { copy(waiting = Waiting.Ready) }
                }
                is MfpResult.Failure -> update { copy(waiting = null, completeError = errorCode(r.error)) }
            }
        }
    }

    /** The scene ended: the summary opens. */
    fun showCompleted() {
        update { copy(waiting = null) }
        goTo(current()?.days?.size)
    }

    /** "Criar cardápio": a week that has a menu asks first (C09). */
    fun create() {
        val menu = (current() ?: return).menu
        if (menu is Load.Ready && menu.value != null) update { copy(replacing = true) } else create(replaceExisting = false)
    }

    fun confirmReplace() = create(replaceExisting = true)
    fun cancelReplace() = update { copy(replacing = false) }

    private fun create(replaceExisting: Boolean) {
        val s = current() ?: return
        val plan = s.plan ?: return
        run(
            { writing.withLock { useCases.createPlanned(s.context, plan, s.days, replaceExisting) } },
            onError = { code ->
                update { copy(replacing = code == "menu-exists") }
                // C12: a dish someone deleted meanwhile opens its meal again; the days already calculated do not ask for it.
                if (code != "menu-exists") refresh()
            },
        ) {
            changes.openWeek(s.weekStart)
            changes.changed(MenuNotice.Planned(s.weekStart))
            emit(MenuEffect.Back)
        }
    }
}
