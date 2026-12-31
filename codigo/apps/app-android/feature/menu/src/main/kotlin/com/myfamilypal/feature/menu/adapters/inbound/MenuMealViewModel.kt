package com.myfamilypal.feature.menu.adapters.inbound

import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.application.MenuUseCases
import com.myfamilypal.feature.menu.domain.Adjust
import com.myfamilypal.feature.menu.domain.AdjustedMeal
import com.myfamilypal.feature.menu.domain.AmountChange
import com.myfamilypal.feature.menu.domain.DayTotal
import com.myfamilypal.feature.menu.domain.Dish
import com.myfamilypal.feature.menu.domain.MacroTargets
import com.myfamilypal.feature.menu.domain.Macros
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MealAdjust
import com.myfamilypal.feature.menu.domain.MealChange
import com.myfamilypal.feature.menu.domain.Member
import com.myfamilypal.feature.menu.domain.MemberRestrictions
import com.myfamilypal.feature.menu.domain.TableRestrictions
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuMeal
import com.myfamilypal.feature.menu.domain.MenuRules
import com.myfamilypal.feature.menu.domain.Portion
import com.myfamilypal.feature.menu.domain.RecipeInfo
import com.myfamilypal.feature.menu.domain.ServingChange
import com.myfamilypal.feature.menu.domain.Slot
import dagger.hilt.android.lifecycle.HiltViewModel
import java.time.LocalDate
import javax.inject.Inject
import kotlinx.coroutines.Job
import kotlinx.coroutines.async
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

/**
 * Adjust a meal of the menu: the serving and the flexible ingredients of one person at a time, with the effect on their
 * day, another dish, the same meal on other days or none. RF-ALI-CARDAPIO-004, -010, -014, -015, -019 C03 and RF-ALI-RESTRICAO-004 C04.
 */
@HiltViewModel
class MenuMealViewModel @Inject constructor(useCases: MenuUseCases, changes: MenuChanges) : MenuBaseViewModel(useCases, changes) {
    private var date: String = ""
    private var mealWire: String = ""

    /** Another dish, or "Voltar ao calculado", as the service would leave the meal and everyone's day; not saved yet. */
    data class Recalculated(val recalculate: List<String>, val adjusted: AdjustedMeal)

    data class State(
        val context: MenuContext,
        val today: LocalDate,
        val menuId: String,
        /** As the menu has it. */
        val meal: MenuMeal,
        val dayTotals: List<DayTotal>,
        /** Who is being adjusted. */
        val selected: String,
        /** What was changed, by member: whoever was not touched shows what the menu has. */
        val edits: Map<String, Portion> = emptyMap(),
        val recalculated: Recalculated? = null,
        /** Allergens and diets of the dishes read, by id. */
        val infos: Map<String, RecipeInfo> = emptyMap(),
        val restrictions: List<MemberRestrictions> = emptyList(),
        /** Whose restrictions could not be read: the warnings on screen are not all there is (RF-ALI-RESTRICAO-004 C05). */
        val unread: List<Member> = emptyList(),
        val readingRestrictions: Boolean = false,
        /** By member, once it was read; null without a target. */
        val targets: Map<String, MacroTargets?> = emptyMap(),
    ) {
        /**
         * Who can be adjusted. Without the list (only its read failed), the person adjusts their own amounts (DIV-2583); what is
         * said of restrictions keeps to [context], as nobody was read there.
         */
        val people: List<Member> get() = context.members.ifEmpty { listOf(Member(context.memberId, "", dependent = false)) }
        val member: Member get() = people.firstOrNull { it.memberId == selected } ?: people.first()

        /** The meal on screen: the menu's, or the one the service worked out. */
        val shown: MenuMeal get() = recalculated?.adjusted?.meal ?: meal
        val info: RecipeInfo? get() = infos[shown.recipeId]
        val swapped get() = shown.recipeId != meal.recipeId

        private fun calculated(memberId: String) = Adjust.portionOf(shown, memberId)
        fun portionFor(memberId: String): Portion = edits[memberId] ?: calculated(memberId)
        val portion: Portion get() = portionFor(member.memberId)
        private fun isEdited(memberId: String) = portionFor(memberId) != calculated(memberId)

        private fun List<DayTotal>.of(memberId: String) = firstOrNull { it.memberId == memberId && it.date == meal.date }?.values

        /** The member's day as the menu has it. Without its total (an older service), the meal alone still shows what changes. */
        val dayBefore: Macros get() = dayTotals.of(member.memberId) ?: Adjust.valuesOf(meal, Adjust.portionOf(meal, member.memberId))
        val dayNow: Macros
            get() {
                val base = if (recalculated == null) dayBefore else recalculated.adjusted.dayTotals.of(member.memberId) ?: Macros.NONE
                return Adjust.dayWith(base, shown, calculated(member.memberId), portion)
            }

        val canGoBack get() = isEdited(member.memberId) || Adjust.isManual(shown, member.memberId)

        /** The serving of who has a target came from it (RN-ALI-CARDAPIO-004), and nobody changed it. */
        val servingCalculated get() = shown.flexibleIngredients.isEmpty() && targets[member.memberId] != null && !canGoBack

        /** What saving sends, only what changed; null without any. */
        val change: MealChange?
            get() {
                val edited = people.map { it.memberId }.filter(::isEdited)
                val served = edited.filter { portionFor(it).servings != calculated(it).servings }
                // With another serving, the flexible ingredients go as they are on screen: the service does not choose others for them.
                val amounts = edited.flatMap { id ->
                    val now = calculated(id).amounts
                    portionFor(id).amounts.filter { (foodId, amount) -> id in served || amount != now[foodId] }.map { (foodId, amount) -> AmountChange(id, foodId, amount) }
                }
                val back = recalculated?.recalculate.orEmpty()
                if (edited.isEmpty() && back.isEmpty() && !swapped) return null
                return MealChange(Slot(meal.date, meal.meal), shown.recipeId.takeIf { swapped }, served.map { ServingChange(it, portionFor(it).servings) }, amounts, back)
            }
    }

    /** A meal of the menu without a dish: the one chosen goes into it, with the amounts of each member (RF-ALI-CARDAPIO-019 C03). */
    data class Empty(val context: MenuContext, val menuId: String, val slot: Slot, val restrictions: List<MemberRestrictions> = emptyList())

    /**
     * A dish that needs a confirmation before it goes into the meal (RF-ALI-CARDAPIO-004 C03, RF-ALI-RESTRICAO-004 C04); always,
     * with a member of [unread], whose restrictions could not be read (C06).
     */
    data class Confirm(val dish: Dish, val otherMeals: List<Meal>?, val conflicts: List<MenuRules.Conflict>, val unread: List<Member> = emptyList())

    private val _state = MutableStateFlow<Load<State?>>(Load.Loading)

    /** Ready(null): the meal is not in the menu, the week is past or the user cannot edit. */
    val state: StateFlow<Load<State?>> = _state.asStateFlow()
    private val _empty = MutableStateFlow<Empty?>(null)

    /** Set with a `Ready(null)`: what is missing is only the dish. */
    val empty: StateFlow<Empty?> = _empty.asStateFlow()
    private val _dishes = MutableStateFlow<Load<List<Dish>>>(Load.Loading)
    val dishes: StateFlow<Load<List<Dish>>> = _dishes.asStateFlow()
    private var restrictionsRead: Job? = null
    private var table: TableRestrictions? = null

    /** The dish picked that still waits for the restrictions: what the person does next takes its place. */
    private var picking: Job? = null
    private val _confirm = MutableStateFlow<Confirm?>(null)
    val confirm: StateFlow<Confirm?> = _confirm.asStateFlow()
    private val _previewing = MutableStateFlow(false)

    /** The service is working out another dish or the calculated amounts. */
    val previewing: StateFlow<Boolean> = _previewing.asStateFlow()

    /** Opens the meal of [date] (ISO) and [meal] (contract); the same slot again keeps what is being edited. */
    fun load(date: String, meal: String) {
        if (date == this.date && meal == mealWire && _state.value !is Load.Failed) return
        this.date = date
        mealWire = meal
        load()
    }

    fun retry() = load()

    private fun current() = (_state.value as? Load.Ready)?.value

    private fun change(block: (State) -> State) {
        current()?.let { _state.value = Load.Ready(block(it)) }
    }

    private fun load() {
        _state.value = Load.Loading
        _empty.value = null
        viewModelScope.launch {
            val ctx = when (val r = useCases.context()) {
                is MfpResult.Success -> r.value ?: kotlin.run { _state.value = Load.Ready(null); return@launch }
                is MfpResult.Failure -> { _state.value = Load.Failed(r.error); return@launch }
            }
            val today = useCases.today()
            val day = runCatching { LocalDate.parse(date) }.getOrDefault(today)
            val slot = Meal.of(mealWire) ?: Meal.Lunch
            val mine = async { useCases.targets(ctx, ctx.memberId) }
            val menu = when (val r = useCases.week(ctx, day)) {
                is MfpResult.Success -> r.value
                is MfpResult.Failure -> { _state.value = Load.Failed(r.error); return@launch }
            }
            val meal = menu?.meals?.firstOrNull { it.date == day && it.meal == slot }
            if (menu == null || !ctx.canEdit || MenuRules.isPastWeek(menu.weekStart, today)) {
                _state.value = Load.Ready(null)
                return@launch
            }
            if (meal == null) {
                _empty.value = Empty(ctx, menu.menuId, Slot(day, slot))
                _state.value = Load.Ready(null)
                loadDishes()
                return@launch
            }
            _state.value = Load.Ready(State(ctx, today, menu.menuId, meal, menu.dayTotals, ctx.memberId))
            // Before the rest: starting it later would cancel the read that a dish already picked is waiting for.
            readRestrictions(ctx)
            setTargets(ctx.memberId, mine.await())
            launch { ctx.members.filter { it.memberId != ctx.memberId }.forEach { setTargets(it.memberId, useCases.targets(ctx, it.memberId)) } }
            setInfo(useCases.dish(ctx, meal))
        }
    }

    private fun readRestrictions(ctx: MenuContext) {
        restrictionsRead?.cancel()
        restrictionsRead = viewModelScope.launch {
            change { it.copy(readingRestrictions = true) }
            val now = useCases.restrictions(ctx)
            table = now
            change { it.copy(restrictions = now.read, unread = now.unread, readingRestrictions = false) }
            _empty.update { it?.copy(restrictions = now.read) }
        }
    }

    /** "Tentar de novo" of the restrictions that could not be read: the meal and what was adjusted in it stay. */
    fun retryRestrictions() {
        current()?.let { readRestrictions(it.context) }
    }

    /** A target that did not load is as one not read yet: the day shows only its total. */
    private fun setTargets(memberId: String, read: MfpResult<MacroTargets?>) {
        if (read is MfpResult.Success) change { it.copy(targets = it.targets + (memberId to read.value)) }
    }

    private fun setInfo(read: MfpResult<RecipeInfo>) {
        if (read is MfpResult.Success) change { it.copy(infos = it.infos + (read.value.recipeId to read.value)) }
    }

    fun select(memberId: String) = change { it.copy(selected = memberId) }

    /** The person's new serving or amount, only on screen until "Salvar". */
    fun setPortion(memberId: String, portion: Portion) = change { it.copy(edits = it.edits + (memberId to portion)) }

    /** RF-ALI-CARDAPIO-015 C06: what is not saved yet is undone here; what is saved, the service calculates again. */
    fun backToCalculated() {
        val s = current() ?: return
        val member = s.member.memberId
        if (!Adjust.isManual(s.shown, member)) return change { it.copy(edits = it.edits - member) }
        val recalculate = s.recalculated?.recalculate.orEmpty() + member
        ask(s, MealAdjust(s.meal.meal, s.shown.recipeId.takeIf { s.swapped }, recalculate)) { it.edits - member }
    }

    /** Asks the service how the meal would be; [keep] are the changes that still count. */
    private fun ask(s: State, adjust: MealAdjust, keep: (State) -> Map<String, Portion>) {
        run({ useCases.previewMeal(s.context, s.meal, adjust) }, running = _previewing) { adjusted ->
            change { it.copy(recalculated = Recalculated(adjust.recalculate, adjusted), edits = keep(it)) }
        }
    }

    /** Read on every open: a diet or an allergy set in another screen changes what conflicts (RF-ALI-RESTRICAO-004 C04). */
    fun loadDishes() {
        picking?.cancel()
        val ctx = current()?.context ?: _empty.value?.context ?: return
        _dishes.value = Load.Loading
        readRestrictions(ctx)
        viewModelScope.launch {
            _dishes.value = when (val r = useCases.dishes(ctx)) {
                is MfpResult.Success -> Load.Ready(r.value)
                is MfpResult.Failure -> Load.Failed(r.error)
            }
        }
    }

    /** A dish of other meals or with a restriction of someone at the table asks first. */
    fun pick(picked: Dish) {
        picking?.cancel()
        picking = viewModelScope.launch {
            restrictionsRead?.join()
            val ctx = current()?.context ?: _empty.value?.context ?: return@launch
            // Someone whose restrictions failed to load is not someone without any: they are read again and, if they fail again,
            // the question says who was not read, with what the list of now says the dish has (RF-ALI-RESTRICAO-004 C06).
            if (table?.everyone != true) {
                readRestrictions(ctx)
                restrictionsRead?.join()
            }
            val everyoneRead = table?.everyone == true
            val list = if (everyoneRead) null else (useCases.dishes(ctx) as? MfpResult.Success)?.value
            val dish = list?.firstOrNull { it.recipeId == picked.recipeId } ?: picked
            val s = current()
            val empty = _empty.value
            val meal = s?.meal?.meal ?: empty?.slot?.meal ?: return@launch
            val restrictions = s?.restrictions ?: empty?.restrictions.orEmpty()
            // The details tell what conflicts, as in "Contém leite (creme de leite)", and the list may be from before a
            // restriction that was just set: only a family without any skips them.
            val restricted = restrictions.any { it.diet != null || it.excludedAllergens.isNotEmpty() }
            val info = if (dish.warnings.isEmpty() && !restricted) null else (useCases.dish(ctx, dish) as? MfpResult.Success)?.value
            val other = dish.meals.takeIf { it.isNotEmpty() && !dish.serves(meal) }
            val conflicts = MenuRules.conflicts(dish, info, restrictions, MenuFormat::restrictionFor)
            if (other != null || conflicts.isNotEmpty() || !everyoneRead) _confirm.value = Confirm(dish, other, conflicts, table?.unread.orEmpty()) else use(dish)
        }
    }

    fun confirmPick() {
        val c = _confirm.value ?: return
        _confirm.value = null
        use(c.dish)
    }

    fun cancelPick() {
        _confirm.value = null
    }

    private fun use(dish: Dish) {
        _empty.value?.let { return choose(it, dish) }
        val s = current() ?: return
        if (dish.recipeId == s.meal.recipeId) {
            change { it.copy(recalculated = null, edits = emptyMap()) }
        } else {
            ask(s, MealAdjust(s.meal.meal, dish.recipeId)) { emptyMap() }
        }
        viewModelScope.launch { setInfo(useCases.dish(s.context, dish)) }
    }

    private fun choose(empty: Empty, dish: Dish) = run({ useCases.chooseMeal(empty.context, empty.menuId, empty.slot, dish.recipeId) }) {
        changes.changed(MenuNotice.MealSaved)
        emit(MenuEffect.Back)
    }

    fun save() {
        picking?.cancel()
        val s = current() ?: return
        // Nothing changed: saving just goes back, as the web.
        val change = s.change ?: return emit(MenuEffect.Back)
        run({ useCases.saveMeal(s.context, s.menuId, change) }) {
            changes.changed(MenuNotice.MealSaved)
            emit(MenuEffect.Back)
        }
    }

    fun clear() {
        picking?.cancel()
        val s = current() ?: return
        run({ useCases.clearMeal(s.context, s.menuId, s.meal) }) {
            changes.changed(MenuNotice.MealCleared)
            emit(MenuEffect.Back)
        }
    }

    fun repeat(dates: List<LocalDate>, target: Meal, onDone: () -> Unit) {
        val s = current() ?: return
        run({ useCases.repeatMeal(s.context, s.menuId, s.meal, dates, target) }) {
            onDone()
            changes.changed()
            emit(MenuEffect.Snackbar(MenuNotice.MealRepeated(dates.size)))
        }
    }
}
