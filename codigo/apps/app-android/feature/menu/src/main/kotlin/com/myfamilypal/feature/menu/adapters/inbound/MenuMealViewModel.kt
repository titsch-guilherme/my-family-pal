package com.myfamilypal.feature.menu.adapters.inbound

import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.PickedFoods
import com.myfamilypal.feature.menu.application.MenuUseCases
import com.myfamilypal.feature.menu.domain.Adjust
import com.myfamilypal.feature.menu.domain.AdjustedMeal
import com.myfamilypal.feature.menu.domain.DayTotal
import com.myfamilypal.feature.menu.domain.HandChanges
import com.myfamilypal.feature.menu.domain.MacroTargets
import com.myfamilypal.feature.menu.domain.Macros
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MealAdjust
import com.myfamilypal.feature.menu.domain.MealChange
import com.myfamilypal.feature.menu.domain.Member
import com.myfamilypal.feature.menu.domain.MemberRestrictions
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuMeal
import com.myfamilypal.feature.menu.domain.MenuRules
import com.myfamilypal.feature.menu.domain.PickedItem
import com.myfamilypal.feature.menu.domain.Portion
import com.myfamilypal.feature.menu.domain.RecipeInfo
import com.myfamilypal.feature.menu.domain.Slot
import dagger.hilt.android.lifecycle.HiltViewModel
import java.time.LocalDate
import javax.inject.Inject
import kotlinx.coroutines.Job
import kotlinx.coroutines.async
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

/**
 * Adjust a meal of the menu: the serving and the flexible ingredients of one person at a time, with the effect on their
 * day, other items picked in the search, the same meal on other days or none. RF-ALI-CARDAPIO-004, -010, -014, -015,
 * -019 C03, -021 and RF-ALI-RESTRICAO-004 C04.
 */
@HiltViewModel
class MenuMealViewModel @Inject constructor(useCases: MenuUseCases, changes: MenuChanges, private val pickedFoods: PickedFoods) : MenuBaseViewModel(useCases, changes) {
    private var date: String = ""
    private var mealWire: String = ""

    /** Other items, or "Voltar ao calculado", as the service would leave the meal and everyone's day; not saved yet. What was set by hand before it was asked is in [asked], and the meal already has it. */
    data class Recalculated(val asked: MealAdjust, val adjusted: AdjustedMeal)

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
        /** By member, the amounts whose own bar was moved since the service was last asked ([ask]). */
        val touched: Map<String, Set<String>> = emptyMap(),
        val recalculated: Recalculated? = null,
        /** Allergens and diets of what was read, by id. */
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
        val items: List<PickedItem> get() = shown.picked

        /** Of everything the meal has. */
        val shownInfos: List<RecipeInfo> get() = items.mapNotNull { infos[it.itemId] }
        val swapped get() = recalculated?.asked?.run { recipeId != null || items.isNotEmpty() } == true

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

        /** Everything set by hand and not saved, on top of what the service was already told. */
        fun handChanges(whole: (memberId: String) -> Boolean = { false }): HandChanges =
            people.map { it.memberId }.filter(::isEdited).fold(recalculated?.asked?.byHand ?: HandChanges()) { all, id ->
                all.then(id, Adjust.changesOf(shown, id, calculated(id), portionFor(id), whole(id)))
            }

        /** What saving sends, only what changed; null without any. */
        val change: MealChange?
            get() {
                val asked = recalculated?.asked
                val recalculate = asked?.recalculate.orEmpty()
                if (people.none { isEdited(it.memberId) } && recalculate.isEmpty() && !swapped) return null
                // One command makes the meal and sets the amounts: where the service works the plate out again, it would count
                // with an amount changed after what is on screen, and give other amounts to the rest of it.
                val again = asked != null && asked.items.isNotEmpty() && Adjust.reworks(meal, asked.items)
                val byHand = handChanges { shown.items.isNotEmpty() && (again || it in recalculate) }
                return MealChange(Slot(meal.date, meal.meal), asked?.recipeId, asked?.items.orEmpty(), byHand, recalculate)
            }
    }

    /** A meal of the menu without anything: what is picked goes into it, with the amounts of each member (RF-ALI-CARDAPIO-019 C03). */
    data class Empty(val context: MenuContext, val menuId: String, val slot: Slot)

    private val _state = MutableStateFlow<Load<State?>>(Load.Loading)

    /** Ready(null): the meal is not in the menu, the week is past or the user cannot edit. */
    val state: StateFlow<Load<State?>> = _state.asStateFlow()
    private val _empty = MutableStateFlow<Empty?>(null)

    /** Set with a `Ready(null)`: what is missing is only what to eat. */
    val empty: StateFlow<Empty?> = _empty.asStateFlow()
    private var restrictionsRead: Job? = null
    private var picking: Job? = null
    private val _previewing = MutableStateFlow(false)

    /** The service is working out other items or the calculated amounts. */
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
        picking?.cancel()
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
                takePicked()
                return@launch
            }
            _state.value = Load.Ready(State(ctx, today, menu.menuId, meal, menu.dayTotals, ctx.memberId))
            readRestrictions(ctx)
            takePicked()
            setTargets(ctx.memberId, mine.await())
            launch { ctx.members.filter { it.memberId != ctx.memberId }.forEach { setTargets(it.memberId, useCases.targets(ctx, it.memberId)) } }
            readInfos()
        }
    }

    /** What is picked in the search for this meal, as soon as it comes: the search may still be closing. */
    private fun takePicked() {
        picking?.cancel()
        picking = viewModelScope.launch {
            pickedFoods.waiting.collect {
                val picked = pickedFoods.take { it.date == date && it.meal == mealWire } ?: return@collect
                _empty.value?.let { choose(it, picked.foods.toItems()) } ?: use(picked.foods.toItems(), picked.swap)
            }
        }
    }

    private fun readRestrictions(ctx: MenuContext) {
        restrictionsRead?.cancel()
        restrictionsRead = viewModelScope.launch {
            change { it.copy(readingRestrictions = true) }
            val now = useCases.restrictions(ctx)
            change { it.copy(restrictions = now.read, unread = now.unread, readingRestrictions = false) }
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

    private fun readInfos() {
        val s = current() ?: return
        s.items.filter { it.itemId !in s.infos }.distinctBy { it.itemId }.forEach { item ->
            viewModelScope.launch {
                val read = useCases.info(s.context, item)
                if (read is MfpResult.Success) change { it.copy(infos = it.infos + (item.itemId to read.value)) }
            }
        }
    }

    fun select(memberId: String) = change { it.copy(selected = memberId) }

    /** The person's new serving or amount, only on screen until "Salvar"; [touched] is the amount whose own bar was moved. */
    fun setPortion(memberId: String, portion: Portion, touched: String? = null) = change {
        it.copy(edits = it.edits + (memberId to portion), touched = it.touched + (memberId to it.touched[memberId].orEmpty() + setOfNotNull(touched)))
    }

    /** RF-ALI-CARDAPIO-015 C06: what is not saved yet is undone here; what is saved, the service calculates again. */
    fun backToCalculated() {
        val s = current() ?: return
        val member = s.member.memberId
        if (!Adjust.isManual(s.shown, member)) return change { it.copy(edits = it.edits - member) }
        val asked = s.recalculated?.asked ?: MealAdjust(s.meal.meal)
        ask(s, asked.copy(recalculate = (asked.recalculate + member).distinct(), byHand = asked.byHand.without(member))) { now, answer -> now.edits - member + s.changedSince(now, answer, listOf(member)) }
    }

    /** What was changed after the service was asked with this state: it was told of the rest (DIV-2677). */
    private fun State.changedSince(now: State, answer: MenuMeal, memberIds: List<String> = people.map { it.memberId }): Map<String, Portion> =
        memberIds.mapNotNull { id -> Adjust.rebased(shown, answer, id, portionFor(id), now.portionFor(id), now.touched[id].orEmpty())?.let { id to it } }.toMap()

    /** Asks the service how the meal would be; [keep] are the changes it was not told of, in the meal it answers with. */
    private fun ask(s: State, adjust: MealAdjust, keep: (now: State, answer: MenuMeal) -> Map<String, Portion>) {
        change { it.copy(touched = emptyMap()) }
        run({ useCases.previewMeal(s.context, s.meal, adjust) }, running = _previewing) { adjusted ->
            change { it.copy(recalculated = Recalculated(adjust, adjusted), edits = keep(it, adjusted.meal)) }
            readInfos()
        }
    }

    /** "Trocar" of an item, or "Adicionar item": the search of the diary, which brings back what was picked (RN-ALI-CARDAPIO-027). */
    fun search(swap: String? = null) {
        val s = current() ?: return
        emit(MenuEffect.Navigate(searchFor(s.meal.date, s.meal.meal, s.items.size, swap)))
    }

    /** "Escolher" of a meal without anything. */
    fun searchForEmpty() {
        val slot = _empty.value?.slot ?: return
        emit(MenuEffect.Navigate(searchFor(slot.date, slot.meal)))
    }

    private fun use(foods: List<PickedItem>, swap: String?) {
        val s = current() ?: return
        // A diet or an allergy set in another screen changes what is said of the meal.
        readRestrictions(s.context)
        if (swap == null) return keepRest(s, MenuRules.withItems(s.items, foods))
        val items = MenuRules.withItems(emptyList(), s.items.flatMap { if (it.itemId == swap) foods else listOf(it) })
        // Another dish alone starts over.
        if (s.items.size == 1) {
            // Back to the dish the menu has: the swap is undone.
            if (items.size == 1 && s.meal.picked.singleOrNull()?.sameAs(items.single()) == true) return change { it.copy(recalculated = null, edits = emptyMap()) }
            val recipeId = MenuRules.recipeOf(items)
            ask(s, MealAdjust(s.meal.meal, recipeId, items = if (recipeId == null) items else emptyList())) { _, _ -> emptyMap() }
        } else {
            keepRest(s, items)
        }
    }

    /** "Tirar" of an item. */
    fun remove(itemId: String) {
        val s = current() ?: return
        keepRest(s, s.items.filter { it.itemId != itemId })
    }

    /** Items that come and go leave what was changed in the others, and the service counts with it. */
    private fun keepRest(s: State, items: List<PickedItem>) =
        ask(s, MealAdjust(s.meal.meal, recalculate = s.recalculated?.asked?.recalculate.orEmpty(), items = items, byHand = s.handChanges().on(s.shown, items))) { now, answer -> s.changedSince(now, answer) }

    private fun choose(empty: Empty, foods: List<PickedItem>) =
        run({ useCases.chooseMeal(empty.context, empty.menuId, empty.slot, MenuRules.withItems(emptyList(), foods)) }) {
            changes.changed(MenuNotice.MealSaved)
            emit(MenuEffect.Back)
        }

    fun save() {
        val s = current() ?: return
        // Nothing changed: saving just goes back, as the web.
        val change = s.change ?: return emit(MenuEffect.Back)
        run({ useCases.saveMeal(s.context, s.menuId, change) }) {
            changes.changed(MenuNotice.MealSaved)
            emit(MenuEffect.Back)
        }
    }

    fun clear() {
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
