package com.myfamilypal.feature.foods.adapters.inbound

import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.core.navigation.AppNotice
import com.myfamilypal.core.navigation.AppNotices
import com.myfamilypal.core.networking.ConnectivityMonitor
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.application.DiaryUseCases
import com.myfamilypal.feature.foods.application.FoodsUseCases
import com.myfamilypal.feature.foods.domain.PlannedItemLog
import com.myfamilypal.feature.foods.domain.DiaryEntry
import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodSummary
import com.myfamilypal.feature.foods.domain.FoodDiary
import com.myfamilypal.feature.foods.domain.FoodsContext
import com.myfamilypal.feature.foods.domain.IngredientAmount
import com.myfamilypal.feature.foods.domain.ItemKind
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.QuickChanges
import com.myfamilypal.feature.foods.domain.RecipeHit
import dagger.hilt.android.lifecycle.HiltViewModel
import java.time.LocalDate
import java.time.LocalDateTime
import javax.inject.Inject
import kotlinx.coroutines.CoroutineStart
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

// Screen state of the diary (prototype Diario): one member and one day, the item actions and copying a meal.

/** A day that has the meal to copy (RF-ALI-DIARIO-010). */
data class CopySource(val date: LocalDate, val entries: List<DiaryEntry>)

/** "Registrar tudo" of the open sheet: while it reads, the sheet may close; while it records, it stays until the answer. */
enum class PlannedStep { Reading, Sending }

/** "Registrar tudo" on its way: the day and the meal it was tapped on, and what it logs. */
private class PlannedRegistration(
    val at: DiaryViewModel.Day,
    val meal: Meal,
    val records: List<PlannedRecord>,
    val onWarning: (List<PlannedRecord>, RestrictionWarning) -> Unit,
    val onDone: () -> Unit,
) {
    var left = false

    /** The reads are over and the command was sent: it can no longer be taken back. */
    var sending = false
    var work: Job? = null

    /** Who waits for it on the screen. */
    var waiting: Job? = null
}

/** RF-ALI-DIARIO-001, -002, -006, -008, -010, -011, -013, -014, -015, -021 C05: the day of a member. */
@HiltViewModel
class DiaryViewModel @Inject constructor(
    private val diary: DiaryUseCases,
    useCases: FoodsUseCases,
    changes: FoodsChanges,
    private val connectivity: ConnectivityMonitor,
    private val notices: AppNotices,
) : FoodsBaseViewModel(useCases, changes) {
    data class Day(
        val context: FoodsContext,
        val memberId: String,
        val date: LocalDate,
        val today: LocalDate,
        val now: LocalDateTime,
        val diary: Load<FoodDiary>,
        val favorites: Set<String> = emptySet(),
        /** [FoodsChanges.version] when the reading of [diary] started. */
        val readAt: Int = 0,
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

    /** The connection (ADR-0042): offline the diary is read only (RN-ALI-DIARIO-019). */
    val online: StateFlow<Boolean> = connectivity.online

    /**
     * RN-ALI-DIARIO-019: logging, changing, removing, "Comi o planejado" and copying need the connection; offline they say so
     * and nothing is queued. True when the change may go on.
     */
    fun canChange(): Boolean {
        if (connectivity.online.value) return true
        emit(FoodsEffect.Snackbar(FoodsNotice.Offline))
        return false
    }

    /** [onlyThisMember]: the screen does not let choose whose diary it is, so it closes when that member left the family (DIV-2148). */
    fun load(memberId: String?, date: String?, onlyThisMember: Boolean = false) {
        val logged = changes.takeDay()
        if (asked == memberId to date) {
            // "Ver diário" chooses the day of the log: it stays there even when midnight has passed.
            if (logged != null) current()?.let { _state.value = Load.Ready(it.copy(today = diary.today(), now = diary.now())) }
            val day = current()
            if (logged != null && day != null && (logged.memberId != day.memberId || logged.date != day.date)) {
                // "Ver diário" after a log, on a diary the arrows had moved to another day.
                go(logged.date, logged.memberId)
                return
            }
            // Back on the diary: the menu, the targets or another member may have changed the day meanwhile (as the web).
            refresh(quiet = true)
            if (!onlyThisMember) checkMember()
            return
        }
        asked = memberId to date
        _state.value = Load.Loading
        viewModelScope.launch {
            val r = useCases.context()
            // Another member or day was asked for meanwhile: this answer is late (DIV-2123).
            if (asked != memberId to date) return@launch
            when (r) {
                is MfpResult.Failure -> _state.value = Load.Failed(r.error)
                is MfpResult.Success -> {
                    val today = diary.today()
                    val day = runCatching { date?.let(LocalDate::parse) }.getOrNull() ?: today
                    when (val member = diary.memberOf(r.value, memberId)) {
                        is MfpResult.Failure -> _state.value = Load.Failed(member.error)
                        is MfpResult.Success -> if (onlyThisMember && diary.left(r.value, memberId, member.value)) {
                            emit(FoodsEffect.Back)
                        } else {
                            open(Day(r.value, member.value, day, today, diary.now(), Load.Loading))
                        }
                    }
                }
            }
        }
    }

    /** Another member's diary, back on the screen: when they left the family meanwhile, the user's own opens (DIV-2148). */
    private fun checkMember() {
        val day = current()?.takeIf { !it.self } ?: return
        viewModelScope.launch {
            val context = (useCases.context() as? MfpResult.Success)?.value ?: return@launch
            val member = (diary.memberOf(context, day.memberId) as? MfpResult.Success)?.value ?: return@launch
            val now = current()?.takeIf { it.memberId == day.memberId } ?: return@launch
            if (member != day.memberId) open(now.copy(context = context, memberId = member, diary = Load.Loading, favorites = emptySet()))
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

    /**
     * The day of the device is checked again (RN-ALI-CARDAPIO-028): who was on today goes on to the new day, and who had chosen
     * another day stays on it. A page of one day does not [follow]: it only stops calling that day "today".
     */
    fun checkToday(follow: Boolean = true) {
        val day = current() ?: return
        val today = diary.today()
        if (today == day.today) return
        val turned = day.copy(today = today, now = diary.now())
        if (follow && day.date == day.today) open(turned.copy(date = today, diary = Load.Loading)) else _state.value = Load.Ready(turned)
    }

    /** Another day or member (the arrows, the calendar, "Hoje" and the member chips). */
    fun go(date: LocalDate? = null, memberId: String? = null) {
        val day = current() ?: return
        clearError()
        val member = when (val m = diary.memberOf(day.context, memberId ?: day.memberId)) {
            is MfpResult.Success -> m.value
            // The list of members was not read with the diary: read it again instead of showing the wrong person.
            is MfpResult.Failure -> return load(memberId, (date ?: day.date).toString())
        }
        // The favorites are of one member: another one starts without them until their own answer.
        val favorites = if (member == day.memberId) day.favorites else emptySet()
        open(day.copy(date = date ?: day.date, memberId = member, diary = Load.Loading, favorites = favorites))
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

    /** Number of the last reading asked for, and of the newest one already on screen (the day and the favorites apart). */
    private var readings = 0
    private var shownDay = 0
    private var shownFavorites = 0

    /**
     * Reads the day and the favorites, each one shown as soon as it answers: a slow favorites query never holds the day
     * just changed (RF-ALI-DIARIO-003). Readings overlap, so an older answer never covers a newer one.
     */
    private fun fetch(day: Day) {
        val reading = ++readings
        val readAt = changes.version.value
        viewModelScope.launch {
            val answer = diary.day(day.context, day.memberId, day.date)
            val now = stillOn(day)?.takeIf { reading > shownDay } ?: return@launch
            when (answer) {
                is MfpResult.Success -> {
                    shownDay = reading
                    _state.value = Load.Ready(now.copy(diary = Load.Ready(answer.value), readAt = readAt))
                }
                is MfpResult.Failure -> if (now.diary !is Load.Ready) _state.value = Load.Ready(now.copy(diary = Load.Failed(answer.error)))
            }
        }
        viewModelScope.launch {
            val answer = diary.favorites(day.context, day.memberId) as? MfpResult.Success ?: return@launch
            val now = stillOn(day)?.takeIf { reading > shownFavorites } ?: return@launch
            shownFavorites = reading
            _state.value = Load.Ready(now.copy(favorites = answer.value.favorites.map { "${it.itemKind.wire}#${it.itemId}" }.toSet()))
        }
    }

    /** The state on screen, while it is still the member and the day of the reading. */
    private fun stillOn(day: Day) = current()?.takeIf { it.memberId == day.memberId && it.date == day.date }

    private fun current() = (state.value as? Load.Ready)?.value

    private fun changed() {
        changes.changed()
        refresh(quiet = true)
    }

    private var registration: PlannedRegistration? = null

    private val _plannedStep = MutableStateFlow<PlannedStep?>(null)
    val plannedStep: StateFlow<PlannedStep?> = _plannedStep.asStateFlow()

    /** The meals not offered now: the ones on their way, and the ones logged that the day on screen does not show yet. */
    val plannedOnTheWay: StateFlow<Set<PlannedOnTheWay>> = combine(changes.plannedOnTheWay, changes.plannedLogged, _state) { onTheWay, logged, day ->
        val readAt = (day as? Load.Ready)?.value?.readAt ?: 0
        onTheWay + logged.filterValues { it > readAt }.keys
    }.stateIn(viewModelScope, SharingStarted.Eagerly, changes.plannedOnTheWay.value)

    /** False once the person went to another screen of the app, until this one comes back. */
    private var onScreen = true

    /**
     * RF-ALI-DIARIO-006: "Registrar tudo" logs each checked item of the planned meal, as it was planned, with another
     * quantity or swapped; the Snackbar undoes them all. Items with something the member avoids go to [onWarning] first, all
     * in one warning, and nothing is logged until it is [confirmed] (RN-ALI-DIARIO-012). Who changes an item during the reads gives up
     * ([giveUp]); who closes the sheet or goes to another screen leaves it to end by itself ([leavePlanned]).
     */
    fun logPlanned(meal: Meal, records: List<PlannedRecord>, confirmed: Boolean, onWarning: (List<PlannedRecord>, RestrictionWarning) -> Unit, onDone: () -> Unit) {
        val day = current() ?: return
        if (records.isEmpty() || !canChange()) return
        val r = PlannedRegistration(day, meal, records, onWarning, onDone)
        r.waiting = run({
            // It survives the screen, which only waits for it while it is open.
            val work = changes.beyondScreens.async(start = CoroutineStart.LAZY) {
                changes.whileOnTheWay(PlannedOnTheWay(day.memberId, day.date, meal)) { settle(r, logOnce(r, confirmed)) }
            }
            r.work = work
            registration = r
            _plannedStep.value = PlannedStep.Reading
            work.await()
            MfpResult.Success(Unit)
        }) {}
    }

    private sealed interface PlannedEnd {
        data class Logged(val items: List<PlannedRecord>, val ids: List<String>) : PlannedEnd
        data class Asking(val items: List<PlannedRecord>, val warning: RestrictionWarning) : PlannedEnd
        data class Failed(val error: ActionError) : PlannedEnd
    }

    private suspend fun logOnce(r: PlannedRegistration, confirmed: Boolean): PlannedEnd {
        val items = r.records
        if (!confirmed) {
            when (val warning = check(r.at, items)) {
                is MfpResult.Failure -> return PlannedEnd.Failed(warning.error.toAction())
                is MfpResult.Success -> warning.value?.let { return PlannedEnd.Asking(items, it) }
            }
        }
        r.sending = true
        if (registration === r) _plannedStep.value = PlannedStep.Sending
        return when (val sent = logAll(r.at, r.meal, items)) {
            is MfpResult.Failure -> PlannedEnd.Failed(sent.error.toAction())
            is MfpResult.Success -> PlannedEnd.Logged(items, sent.value)
        }
    }

    private fun settle(r: PlannedRegistration, end: PlannedEnd) {
        if (registration === r) {
            registration = null
            _plannedStep.value = null
        }
        when {
            end is PlannedEnd.Logged -> {
                changes.logged(PlannedOnTheWay(r.at.memberId, r.at.date, r.meal))
                refresh(quiet = true)
                // Left already: another meal may be open by now.
                if (!r.left) r.onDone()
                val only = end.items.singleOrNull()
                val notice = if (only != null) FoodsNotice.PlannedLogged(r.meal, only.name, only.amount) else FoodsNotice.Logged(end.items.size, null, r.meal)
                say(notice, r.at, end.ids)
            }
            r.left -> {
                // The message goes to the screen the person is on, and no question opens over it (RF-ALI-DIARIO-021 C05).
                val items = r.records
                say(FoodsNotice.NotLogged(items.size, items.singleOrNull()?.name, restriction = end is PlannedEnd.Asking))
            }
            end is PlannedEnd.Asking -> r.onWarning(end.items, end.warning)
            end is PlannedEnd.Failed -> fail(end.error)
        }
    }

    /** On the diary, its Snackbar; on another screen, the message of the app. With [ids], "Desfazer" takes them out of [day]. */
    private fun say(notice: FoodsNotice, day: Day? = null, ids: List<String> = emptyList()) {
        if (onScreen) return emit(if (day == null) FoodsEffect.Snackbar(notice) else FoodsEffect.Undoable(notice) { run({ removeAll(day, ids) }) { changed() } })
        val undo = day?.let {
            AppNotice.Action({ it.getString(R.string.nutrition_undo) }) { _ ->
                changes.beyondScreens.launch {
                    removeAll(it, ids)
                    changes.changed()
                }
            }
        }
        notices.show(AppNotice({ noticeText(it, notice) }, undo))
    }

    /**
     * The sheet of the planned meal was closed, or the person went to another screen, after "Registrar tudo": it goes on by
     * itself, with what was there when it was tapped (RN-ALI-DIARIO-024), and the sheet does not wait open for them to log it again.
     */
    fun leavePlanned() {
        val r = registration ?: return
        registration = null
        _plannedStep.value = null
        r.left = true
        r.waiting?.cancel()
        r.onDone()
    }

    /** What changes the answer takes it back; what was already sent goes on. */
    override fun giveUp() {
        super.giveUp()
        val r = registration?.takeUnless { it.sending } ?: return
        registration = null
        _plannedStep.value = null
        r.work?.cancel()
    }

    /** The diary is the open screen, also after a gesture to leave it that was given up. */
    fun inFront() {
        onScreen = true
    }

    /** Another screen of the app is open now, over this one or in its place. */
    fun leftScreen() {
        onScreen = false
        leavePlanned()
    }

    override fun onCleared() = leftScreen()

    /** The warning about the items, if any. */
    private suspend fun check(day: Day, records: List<PlannedRecord>): MfpResult<RestrictionWarning?> =
        when (val avoids = diary.gateway.getDietaryRestrictions(day.context.familyId, day.memberId)) {
            is MfpResult.Failure -> avoids
            is MfpResult.Success -> diary.conflicts(day.context, avoids.value, { records }) { it.source }
                .map { (_, conflicts) -> conflicts.takeIf { it.isNotEmpty() }?.let { RestrictionWarning(avoids.value, it, records.size) } }
        }

    private suspend fun logAll(day: Day, meal: Meal, records: List<PlannedRecord>): MfpResult<List<String>> {
        val ids = mutableListOf<String>()
        // The items of a meal with several go at once: all of them are recorded, or none (RF-ALI-CARDAPIO-021 C09).
        val items = records.mapNotNull { r -> r.itemId?.let { PlannedItemLog(it, r.servings, r.replacement, r.ingredientAmounts) } }
        for (r in records.filter { it.itemId == null }) {
            when (val done = diary.logPlanned(day.context, day.memberId, day.date, meal, r.servings, r.replacement, r.ingredientAmounts)) {
                is MfpResult.Failure -> return done
                is MfpResult.Success -> ids += done.value.entryIds
            }
        }
        if (items.isNotEmpty()) {
            when (val done = diary.logPlannedItems(day.context, day.memberId, day.date, meal, items)) {
                is MfpResult.Failure -> return done
                is MfpResult.Success -> ids += done.value.entryIds
            }
        }
        return MfpResult.Success(ids)
    }

    /** What "Trocar" found: the family's recipes first, then the foods (RF-ALI-DIARIO-005). */
    data class SwapResults(val recipes: List<RecipeHit> = emptyList(), val foods: List<FoodSummary> = emptyList())

    private val _swapResults = MutableStateFlow(SwapResults())
    val swapResults: StateFlow<SwapResults> = _swapResults.asStateFlow()
    private var swapJob: Job? = null

    fun searchSwap(text: String) {
        val day = current() ?: return
        swapJob?.cancel()
        val needle = FoodsUseCases.searchText(text)
        if (needle.isEmpty()) {
            _swapResults.value = SwapResults()
            return
        }
        swapJob = viewModelScope.launch {
            delay(300)
            val foods = useCases.search(day.context, text, null)
            val recipes = diary.gateway.searchRecipes(day.context.familyId, needle)
            _swapResults.value = SwapResults((recipes as? MfpResult.Success)?.value.orEmpty(), (foods as? MfpResult.Success)?.value?.items.orEmpty())
        }
    }

    /** The food picked in "Trocar", with its measures. */
    fun swapFood(foodId: String, onFood: (FoodDetail) -> Unit) {
        val day = current() ?: return
        run({ useCases.food(day.context, foodId) }) { onFood(it) }
    }

    /** The recipe picked in "Trocar", with its ingredients, which the search does not bring (RN-ALI-DIARIO-022). */
    fun swapRecipe(recipeId: String, onRecipe: (RecipeHit) -> Unit) {
        val day = current() ?: return
        run({ diary.gateway.getRecipe(day.context.familyId, recipeId) }) { onRecipe(it) }
    }

    /** RF-ALI-DIARIO-008 C03: removes the entry; "Desfazer" logs it again from its source. */
    fun remove(entry: DiaryEntry) {
        val day = current() ?: return
        if (!canChange()) return
        run({ diary.remove(day.context, entry.entryId) }) {
            changed()
            val again = DiaryUseCases.relogItem(entry)
            emit(
                if (again == null) {
                    FoodsEffect.Snackbar(FoodsNotice.ItemRemoved)
                } else {
                    FoodsEffect.Undoable(FoodsNotice.ItemRemoved) {
                        run({ diary.relog(day.context, day.memberId, day.date, entry.meal, again) }) {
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
        if (!canChange()) return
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

    /** RF-ALI-DIARIO-008 C01, C02 and RF-ALI-DIARIO-019 C06: quantity, measure, meal and ingredients, or the values of quick calories (RF-ALI-DIARIO-020); nothing changed closes without a command. */
    fun saveEdit(entryId: String, meal: Meal?, measureId: String?, quantity: Double?, ingredientAmounts: List<IngredientAmount>, quick: QuickChanges? = null, onDone: () -> Unit) {
        val day = current() ?: return
        if (!canChange()) return
        val values = quick?.takeIf { !it.isEmpty }
        if (meal == null && quantity == null && measureId == null && ingredientAmounts.isEmpty() && values == null) return onDone()
        run({ diary.update(day.context, entryId, meal, measureId, quantity, ingredientAmounts, values) }) {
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
        if (!canChange()) return
        run({ diary.copy(day.context, day.memberId, fromDate, fromMeal, day.date, toMeal) }) { result ->
            changed()
            onDone()
            // As the web and the prototype `copiado`: "Desfazer" takes the copied items out again.
            val ids = result.entryIds
            emit(
                FoodsEffect.Undoable(FoodsNotice.Copied(ids.size, toMeal)) {
                    run({ removeAll(day, ids) }) { changed() }
                },
            )
        }
    }

    /** Removes the entries one by one, stopping at the first failure. */
    private suspend fun removeAll(day: Day, ids: List<String>): MfpResult<Unit> {
        for (id in ids) {
            val r = diary.remove(day.context, id)
            if (r is MfpResult.Failure) return r
        }
        return MfpResult.Success(Unit)
    }

    companion object {
        const val LOOKBACK_DAYS = 7
        const val MAX_SOURCES = 3
    }
}
