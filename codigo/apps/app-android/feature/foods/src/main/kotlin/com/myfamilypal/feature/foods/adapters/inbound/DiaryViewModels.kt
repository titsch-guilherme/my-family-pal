package com.myfamilypal.feature.foods.adapters.inbound

import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.application.DiaryUseCases
import com.myfamilypal.feature.foods.application.FoodsUseCases
import com.myfamilypal.feature.foods.domain.DiaryEntry
import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodDiary
import com.myfamilypal.feature.foods.domain.FoodsContext
import com.myfamilypal.feature.foods.domain.ItemKind
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.PlannedMeal
import com.myfamilypal.feature.foods.domain.PlannedReplacement
import dagger.hilt.android.lifecycle.HiltViewModel
import java.time.LocalDate
import java.time.LocalDateTime
import javax.inject.Inject
import kotlinx.coroutines.Job
import kotlinx.coroutines.async
import kotlinx.coroutines.delay
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

// Screen state of the diary (prototype Diario): one member and one day, the item actions and copying a meal.

/** One checked item of "Registrar <refeição>": [servings] of the planned item, or [replacement]; [name] and [amount] for the Snackbar. */
data class PlannedPick(val servings: Double?, val replacement: PlannedReplacement?, val name: String, val amount: String)

/** The text typed in "Trocar" and its results (null while under 2 characters). */
data class SwapSearch(val text: String, val result: Load<AddFoodViewModel.Search>?)

/** A day that has the meal to copy (RF-ALI-DIARIO-010). */
data class CopySource(val date: LocalDate, val entries: List<DiaryEntry>)

/** RF-ALI-DIARIO-001, -002, -006, -008, -010, -011, -013, -014, -015: the day of a member. */
@HiltViewModel
class DiaryViewModel @Inject constructor(private val diary: DiaryUseCases, useCases: FoodsUseCases, changes: FoodsChanges) : FoodsBaseViewModel(useCases, changes) {
    data class Day(
        val context: FoodsContext,
        val memberId: String,
        val date: LocalDate,
        val today: LocalDate,
        val now: LocalDateTime,
        val diary: Load<FoodDiary>,
        val favorites: Set<String> = emptySet(),
    ) {
        val self get() = memberId == context.memberId
        val member get() = context.members.firstOrNull { it.memberId == memberId }
        val memberName get() = member?.displayName ?: context.memberNames[memberId].orEmpty()
        val future get() = date > today
        val canLog get() = date <= today

        /** Meal of the hour on today, breakfast on another day (RN-ALI-DIARIO-002). */
        val meal get() = Meal.ofHour(now, date)

        fun isFavorite(e: DiaryEntry) = e.sourceId != null && "${if (e.kind == EntryKind.Food) ItemKind.Food.wire else ItemKind.Recipe.wire}#${e.sourceId}" in favorites
    }

    private val _state = MutableStateFlow<Load<Day>>(Load.Loading)
    val state: StateFlow<Load<Day>> = _state.asStateFlow()
    private val _copySources = MutableStateFlow<Load<List<CopySource>>>(Load.Loading)
    val copySources: StateFlow<Load<List<CopySource>>> = _copySources.asStateFlow()
    private val _editFood = MutableStateFlow<FoodDetail?>(null)

    /** The food of the entry being edited, for its measures (RF-ALI-DIARIO-008 C01). */
    val editFood: StateFlow<FoodDetail?> = _editFood.asStateFlow()
    private var asked: Pair<String?, String?>? = null

    init {
        reloadOnChanges { refresh(quiet = true) }
    }

    fun takeNotice() = changes.take()

    fun load(memberId: String?, date: String?) {
        if (asked == memberId to date) return
        asked = memberId to date
        _state.value = Load.Loading
        viewModelScope.launch {
            when (val r = useCases.context()) {
                is MfpResult.Failure -> _state.value = Load.Failed(r.error)
                is MfpResult.Success -> {
                    val today = diary.today()
                    val day = runCatching { date?.let(LocalDate::parse) }.getOrNull() ?: today
                    open(Day(r.value, diary.memberOf(r.value, memberId), day, today, diary.now(), Load.Loading))
                }
            }
        }
    }

    fun retry() {
        val day = current()
        if (day == null) {
            val (m, d) = asked ?: (null to null)
            asked = null
            load(m, d)
        } else {
            open(day.copy(diary = Load.Loading))
        }
    }

    /** Another day or member (the arrows, the calendar, "Hoje" and the member chips). */
    fun go(date: LocalDate? = null, memberId: String? = null) {
        val day = current() ?: return
        clearError()
        open(day.copy(date = date ?: day.date, memberId = memberId?.let { diary.memberOf(day.context, it) } ?: day.memberId, diary = Load.Loading))
    }

    private fun open(day: Day) {
        _state.value = Load.Ready(day)
        fetch(day)
    }

    private fun refresh(quiet: Boolean) {
        val day = current() ?: return
        if (!quiet) _state.value = Load.Ready(day.copy(diary = Load.Loading))
        fetch(day)
    }

    private fun fetch(day: Day) {
        viewModelScope.launch {
            val r = diary.day(day.context, day.memberId, day.date)
            val favorites = (diary.favorites(day.context, day.memberId) as? MfpResult.Success)?.value?.favorites.orEmpty()
            val now = current() ?: return@launch
            if (now.memberId != day.memberId || now.date != day.date) return@launch
            _state.value = Load.Ready(
                now.copy(
                    diary = when (r) {
                        is MfpResult.Success -> Load.Ready(r.value)
                        is MfpResult.Failure -> if (now.diary is Load.Ready) now.diary else Load.Failed(r.error)
                    },
                    favorites = favorites.map { "${it.itemKind.wire}#${it.itemId}" }.toSet(),
                ),
            )
        }
    }

    private fun current() = (state.value as? Load.Ready)?.value

    private fun changed() {
        changes.changed()
        refresh(quiet = true)
    }

    private val _planning = MutableStateFlow<Meal?>(null)

    /** The meal whose sheet "Registrar <refeição>" is open (RF-ALI-DIARIO-006, DEC-526). */
    val planning: StateFlow<Meal?> = _planning.asStateFlow()
    private val _swapSearch = MutableStateFlow<SwapSearch?>(null)

    /** The search of "Trocar" in that sheet: family recipes first, then foods (RN-ALI-DIARIO-020). */
    val swapSearch: StateFlow<SwapSearch?> = _swapSearch.asStateFlow()
    private var swapJob: Job? = null

    /** RF-ALI-DIARIO-006: "Comi o planejado" opens the sheet with each planned item checked, at the member's portion. */
    fun atePlanned(plan: PlannedMeal) {
        clearError()
        _swapSearch.value = null
        _planning.value = plan.meal
    }

    fun closePlanned() {
        _planning.value = null
        _swapSearch.value = null
    }

    /** "Registrar tudo": one entry per checked item, each "do cardápio"; the Snackbar undoes them all. */
    fun logPlanned(meal: Meal, picks: List<PlannedPick>) {
        val day = current() ?: return
        if (picks.isEmpty()) return
        run<List<String>>({
            val ids = mutableListOf<String>()
            for (p in picks) {
                when (val r = diary.logPlanned(day.context, day.memberId, day.date, meal, p.servings, p.replacement)) {
                    is MfpResult.Success -> ids += r.value.entryIds
                    is MfpResult.Failure -> {
                        if (ids.isNotEmpty()) changed()
                        return@run r
                    }
                }
            }
            MfpResult.Success(ids.toList())
        }) { ids ->
            closePlanned()
            changed()
            val only = picks.singleOrNull()
            val notice = if (only != null) FoodsNotice.PlannedLogged(meal, only.name, 0.0, amount = only.amount) else FoodsNotice.Logged(picks.size, null, meal)
            emit(FoodsEffect.Undoable(notice) { run({ removeAll(day, ids) }) { changed() } })
        }
    }

    private suspend fun removeAll(day: Day, ids: List<String>): MfpResult<Unit> {
        for (id in ids) (diary.remove(day.context, id) as? MfpResult.Failure)?.let { return it }
        return MfpResult.Success(Unit)
    }

    /** The search of "Trocar", after 300 ms (2 characters or more), as "Adicionar alimento" (RF-ALI-DIARIO-005). */
    fun searchSwap(text: String) {
        val day = current() ?: return
        val needle = FoodsUseCases.searchText(text)
        _swapSearch.value = SwapSearch(text, if (needle.isEmpty()) null else _swapSearch.value?.result ?: Load.Loading)
        swapJob?.cancel()
        if (needle.isEmpty()) return
        swapJob = viewModelScope.launch {
            delay(300)
            val foods = useCases.search(day.context, text, null)
            val recipes = diary.gateway.searchRecipes(day.context.familyId, needle)
            val result = when (foods) {
                is MfpResult.Failure -> Load.Failed(foods.error)
                is MfpResult.Success -> Load.Ready(AddFoodViewModel.Search(foods.value.items, (recipes as? MfpResult.Success)?.value.orEmpty()))
            }
            if (_swapSearch.value?.text == text) _swapSearch.value = SwapSearch(text, result)
        }
    }

    fun clearSwapSearch() {
        swapJob?.cancel()
        _swapSearch.value = null
    }

    /** A food picked in "Trocar": its detail, for the measures and the calories of each (RN-ALI-DIARIO-020). */
    fun swapFood(foodId: String, then: (FoodDetail) -> Unit) {
        val day = current() ?: return
        run({ useCases.food(day.context, foodId) }) { then(it) }
    }

    /** RF-ALI-DIARIO-008 C03: removes the entry; "Desfazer" logs it again from its source. */
    fun remove(entry: DiaryEntry) {
        val day = current() ?: return
        run({ diary.remove(day.context, entry.entryId) }) {
            changed()
            val again = DiaryUseCases.relogItem(entry)
            emit(
                if (again == null) {
                    FoodsEffect.Snackbar(FoodsNotice.ItemRemoved)
                } else {
                    FoodsEffect.Undoable(FoodsNotice.ItemRemoved) {
                        run({ diary.log(day.context, day.memberId, day.date, entry.meal, listOf(again)) }) {
                            changed()
                            emit(FoodsEffect.Snackbar(FoodsNotice.EntryRestored))
                        }
                    }
                },
            )
        }
    }

    /** RF-ALI-DIARIO-009 C01 from an entry of the day. */
    fun setFavorite(entry: DiaryEntry, favorite: Boolean) {
        val day = current() ?: return
        if (entry.sourceId == null) return
        run({ diary.setFavorite(day.context, day.memberId, entry, favorite) }) { changed() }
    }

    /** Opens "Alterar registro": a food entry loads the food for its measures. */
    fun startEdit(entry: DiaryEntry) {
        _editFood.value = null
        clearError()
        val day = current() ?: return
        val foodId = entry.sourceId?.takeIf { entry.kind == EntryKind.Food } ?: return
        viewModelScope.launch {
            (useCases.food(day.context, foodId) as? MfpResult.Success)?.value?.let { _editFood.value = it }
        }
    }

    /** RF-ALI-DIARIO-008 C01, C02: quantity, measure and meal; nothing changed closes without a command. */
    fun saveEdit(entry: DiaryEntry, meal: Meal, measureId: String?, quantity: Double?, onDone: () -> Unit) {
        val day = current() ?: return
        val newMeal = meal.takeIf { it != entry.meal }
        val newQuantity = quantity?.takeIf { entry.kind != EntryKind.Quick && it != entry.quantity }
        val newMeasure = measureId?.takeIf { it.isNotEmpty() && it != entry.measureId }
        if (newMeal == null && newQuantity == null && newMeasure == null) return onDone()
        run({ diary.update(day.context, entry.entryId, newMeal, newMeasure, newQuantity) }) {
            changed()
            onDone()
        }
    }

    /** The last 7 days before the day that have [meal], up to 3 (RF-ALI-DIARIO-010). */
    fun loadCopySources(meal: Meal) {
        val day = current() ?: return
        clearError()
        _copySources.value = Load.Loading
        viewModelScope.launch {
            val days = (1..LOOKBACK_DAYS).map { day.date.minusDays(it.toLong()) }
            val found = days.map { d -> async { d to diary.day(day.context, day.memberId, d) } }.awaitAll()
            _copySources.value = Load.Ready(
                found.mapNotNull { (d, r) -> (r as? MfpResult.Success)?.value?.entries?.filter { it.meal == meal }?.takeIf { it.isNotEmpty() }?.let { CopySource(d, it) } }.take(MAX_SOURCES),
            )
        }
    }

    /** CMD-CopyDiaryMeal: the copied items add to the ones already there. */
    fun copy(fromDate: LocalDate, fromMeal: Meal, toMeal: Meal, onDone: () -> Unit) {
        val day = current() ?: return
        run({ diary.copy(day.context, day.memberId, fromDate, fromMeal, day.date, toMeal) }) { result ->
            changed()
            onDone()
            emit(FoodsEffect.Snackbar(FoodsNotice.Copied(result.entryIds.size, toMeal)))
        }
    }

    companion object {
        const val LOOKBACK_DAYS = 7
        const val MAX_SOURCES = 3
    }
}
