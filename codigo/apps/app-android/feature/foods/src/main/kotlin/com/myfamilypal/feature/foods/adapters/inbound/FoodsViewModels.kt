package com.myfamilypal.feature.foods.adapters.inbound

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.code
import com.myfamilypal.core.navigation.CreatedFood
import com.myfamilypal.core.navigation.FoodUnits
import com.myfamilypal.core.navigation.IngredientFor
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.common.nutrition.NutritionNames
import com.myfamilypal.feature.foods.application.DiaryUseCases
import com.myfamilypal.feature.foods.domain.FoodRules
import com.myfamilypal.feature.foods.domain.ItemKind
import com.myfamilypal.feature.foods.application.FoodsUseCases
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodForm
import com.myfamilypal.feature.foods.domain.FoodIngredient
import com.myfamilypal.feature.foods.domain.FoodSource
import com.myfamilypal.feature.foods.domain.FoodSummary
import com.myfamilypal.feature.foods.domain.FoodsContext
import com.myfamilypal.feature.foods.domain.FormBasis
import com.myfamilypal.feature.foods.domain.FormField
import com.myfamilypal.feature.foods.domain.Measure
import com.myfamilypal.feature.foods.domain.MenuMealGroup
import com.myfamilypal.feature.foods.domain.NewMeasure
import com.myfamilypal.feature.foods.domain.compositeErrors
import com.myfamilypal.feature.foods.domain.validate
import dagger.hilt.android.lifecycle.HiltViewModel
import java.time.LocalDate
import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancelChildren
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.delay
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

// Screen state (UDF) of the food catalog screens (Alimentos prototype). After each command the screens reload now
// and again after ~1 s (the projections are eventually consistent, 03-cqrs-e-eventos).

sealed interface Load<out T> {
    data object Loading : Load<Nothing>
    data class Ready<T>(val value: T) : Load<T>
    data class Failed(val error: MfpError) : Load<Nothing>
}

/** Messages shown once, built in the UI from a resource (the state layer knows no Context). */
sealed interface FoodsNotice {
    data class AddedToFamily(val name: String) : FoodsNotice
    data object Saved : FoodsNotice
    data object Deleted : FoodsNotice
    data object MeasureAdded : FoodsNotice
    data object AllergensSaved : FoodsNotice
    data object MenuMealsSaved : FoodsNotice
    data object ItemRemoved : FoodsNotice
    data object EntryRestored : FoodsNotice
    data class PlannedLogged(val meal: com.myfamilypal.feature.foods.domain.Meal, val name: String, val amount: String) : FoodsNotice
    data class Copied(val count: Int, val meal: com.myfamilypal.feature.foods.domain.Meal) : FoodsNotice

    /** A food registered from "Cadastrar com este código" (RF-ALI-ALIMENTO-008); "Adicionar alimento" takes it. */
    data class CreatedWithCode(val barcode: String) : FoodsNotice

    /** "Pão italiano registrado no café da manhã." or "2 itens registrados no café da manhã." */
    data object TargetsSaved : FoodsNotice
    data object TargetsRemoved : FoodsNotice
    data object RestrictionsSaved : FoodsNotice
    data class Logged(val count: Int, val name: String?, val meal: com.myfamilypal.feature.foods.domain.Meal) : FoodsNotice

    /** A change tapped offline (RN-ALI-DIARIO-019): "Sem conexão. Tente quando estiver online"; nothing is queued. */
    data object Offline : FoodsNotice

    /** Not logged after the screen was left (RN-ALI-DIARIO-024): [restriction] to check first, or it could not be read or saved. [name] of a single item. */
    data class NotLogged(val count: Int, val name: String?, val restriction: Boolean) : FoodsNotice
}

sealed interface FoodsEffect {
    data class Navigate(val route: MfpRoute) : FoodsEffect
    data object Back : FoodsEffect
    data class Snackbar(val notice: FoodsNotice) : FoodsEffect

    /** A Snackbar with "Desfazer" (RF-ALI-DIARIO-006, -008). */
    data class Undoable(val notice: FoodsNotice, val undo: () -> Unit) : FoodsEffect

    /** What was logged, with "Ver diário", which goes back to the diary (prototype AdicionarAlimento `registrado`). */
    data class Logged(val notice: FoodsNotice, val diary: MfpRoute.Diary, val onView: () -> Unit) : FoodsEffect
}

/** A refused command: the problem+json `code` (or `network`) and what the refusal names. */
data class ActionError(val code: String, val details: List<String> = emptyList())

internal fun MfpError.toAction(): ActionError = when (this) {
    is MfpError.Network -> ActionError("network")
    is MfpError.Conflict -> ActionError(code ?: "conflict", details)
    else -> ActionError(code ?: "unknown")
}

/** "Registrar tudo" of one meal of the menu, for one member and one day. */
data class PlannedOnTheWay(val memberId: String, val date: LocalDate, val meal: com.myfamilypal.feature.foods.domain.Meal)

/**
 * What the catalog screens share across the back stack: a change counter (a screen under the one that changed
 * reloads) and the message the next visible screen shows ("Alimento salvo." after going back).
 */
@Singleton
class FoodsChanges @Inject constructor() {
    private val _version = MutableStateFlow(0)
    val version: StateFlow<Int> = _version.asStateFlow()
    private val _notice = MutableStateFlow<FoodsNotice?>(null)
    val notice: StateFlow<FoodsNotice?> = _notice.asStateFlow()

    fun changed(notice: FoodsNotice? = null) {
        _version.update { it + 1 }
        if (notice != null) _notice.value = notice
    }

    /** The member and the day of a log, for the diary that "Ver diário" opens. */
    data class LoggedDay(val memberId: String, val date: LocalDate)

    private var loggedDay: LoggedDay? = null

    /**
     * "Ver diário" was tapped: the diary it opens may already be in the stack, moved to another day by the arrows, and
     * shows the day of the log instead (RF-ALI-DIARIO-003).
     */
    fun viewDay(memberId: String, date: LocalDate) {
        loggedDay = LoggedDay(memberId, date)
    }

    fun takeDay(): LoggedDay? = loggedDay.also { loggedDay = null }

    private val _keptStale = MutableStateFlow(emptySet<String>())
    /** Stale-suggestion notices the person kept, per member and weight ("Manter"): until the app closes, saved nowhere (RN-ALI-MACRO-016). */
    val keptStale: StateFlow<Set<String>> = _keptStale.asStateFlow()

    fun keepStale(key: String) = _keptStale.update { it + key }

    private val _plannedOnTheWay = MutableStateFlow(emptySet<PlannedOnTheWay>())
    /** The meals of the menu still being logged, also from a diary already left: none is offered again meanwhile (RN-ALI-DIARIO-024). */
    val plannedOnTheWay: StateFlow<Set<PlannedOnTheWay>> = _plannedOnTheWay.asStateFlow()

    /** [meal] is on its way until [block] ends, or is given up. */
    suspend fun <T> whileOnTheWay(meal: PlannedOnTheWay, block: suspend () -> T): T {
        _plannedOnTheWay.update { it + meal }
        try {
            return block()
        } finally {
            _plannedOnTheWay.update { it - meal }
        }
    }

    private val _plannedLogged = MutableStateFlow(emptyMap<PlannedOnTheWay, Int>())
    /** The [version] each meal of the menu was logged at: a diary read before it still shows the meal as planned, and does not offer it. */
    val plannedLogged: StateFlow<Map<PlannedOnTheWay, Int>> = _plannedLogged.asStateFlow()

    /** [meal] was logged. Call it while it is still on its way. */
    fun logged(meal: PlannedOnTheWay) {
        _plannedLogged.update { it + (meal to version.value + 1) }
        changed()
    }

    /** Where what was asked goes on after its screen closes, until it ends or the person signs out (RN-ALI-DIARIO-024). */
    val beyondScreens: CoroutineScope by lazy { CoroutineScope(goingOn + Dispatchers.Main.immediate) }
    private val goingOn = SupervisorJob()

    fun take(): FoodsNotice? = _notice.value.also { _notice.value = null }

    /** The day being opened, the notices kept and the message not shown yet are the account's (DIV-2212). */
    fun signedOut() {
        goingOn.cancelChildren()
        loggedDay = null
        _keptStale.value = emptySet()
        _notice.value = null
    }
}

abstract class FoodsBaseViewModel(protected val useCases: FoodsUseCases, protected val changes: FoodsChanges) : ViewModel() {
    private val _effects = Channel<FoodsEffect>(Channel.BUFFERED)
    val effects = _effects.receiveAsFlow()
    private val _busy = MutableStateFlow(false)
    val busy: StateFlow<Boolean> = _busy.asStateFlow()
    private val _error = MutableStateFlow<ActionError?>(null)
    val error: StateFlow<ActionError?> = _error.asStateFlow()

    protected fun emit(effect: FoodsEffect) {
        _effects.trySend(effect)
    }

    fun clearError() {
        _error.value = null
    }

    protected fun fail(error: ActionError) {
        _error.value = error
    }

    /** Runs a command once at a time; a failure becomes [error] unless [handled] takes it. Cancelled, it neither answers nor fails. */
    protected fun <T> run(block: suspend () -> MfpResult<T>, handled: (ActionError) -> Boolean = { false }, onDone: (T) -> Unit): Job? {
        if (_busy.value) return null
        return viewModelScope.launch {
            _busy.value = true
            _error.value = null
            try {
                val r = block()
                ensureActive()
                when (r) {
                    is MfpResult.Success -> onDone(r.value)
                    is MfpResult.Failure -> r.error.toAction().let { if (!handled(it)) _error.value = it }
                }
            } finally {
                _busy.value = false
            }
        }
    }

    private var reading: Job? = null

    /**
     * A registration that first reads what the member avoids: until [block] says it started to log, [giveUp] takes it back.
     */
    protected fun <T> runReading(block: suspend (logging: () -> Unit) -> MfpResult<T>, onDone: (T) -> Unit) {
        var logs = false
        val job = run({
            block {
                logs = true
                reading = null
            }
        }, onDone = onDone)
        if (job != null) reading = job.takeUnless { logs }
    }

    /**
     * The person went to change what was being registered, while the restrictions were still being read: nothing is logged,
     * and neither the warning nor an error about it shows later. What already started to log goes on.
     */
    open fun giveUp() {
        reading?.cancel()
        reading = null
    }

    /** Reloads when another screen changed the catalog, now and again after ~1 s (eventual consistency). */
    protected fun reloadOnChanges(reload: () -> Unit) {
        viewModelScope.launch {
            changes.version.drop(1).collect {
                reload()
                delay(1_000)
                reload()
            }
        }
    }
}

// ----------------------------------------------------------------------------------------------- list

/** RF-ALI-ALIMENTO-001, -012, -015: the family's foods, then the base, with search and category chips. */
@HiltViewModel
class FoodsListViewModel @Inject constructor(private val diary: DiaryUseCases, useCases: FoodsUseCases, changes: FoodsChanges) : FoodsBaseViewModel(useCases, changes) {
    data class Results(val items: List<FoodSummary>, val nextCursor: String?, val loadingMore: Boolean = false) {
        val family get() = items.filter { it.source == FoodSource.Family }
        val base get() = items.filter { it.source == FoodSource.Base }
    }

    /** `favorites`: ids of the foods the user marked, with the badge on the list too (DEC-740, DIV-304). */
    data class State(val context: FoodsContext, val text: String, val category: String, val results: Load<Results>, val favorites: Set<String> = emptySet()) {
        val searching get() = FoodsUseCases.searchText(text).isNotEmpty()

        /** "A família ainda não cadastrou alimentos": no search, no category and no family food (RF-ALI-ALIMENTO-015). */
        val emptyFamily get() = !searching && category.isEmpty() && (results as? Load.Ready)?.value?.family?.isEmpty() == true
    }

    private val _state = MutableStateFlow<Load<State>>(Load.Loading)
    val state: StateFlow<Load<State>> = _state.asStateFlow()
    private var searchJob: Job? = null

    /** The search and the category the results on screen answer: a reload of the same ones keeps them meanwhile. */
    private var answered: Pair<String, String>? = null

    /** The search and the category asked while the screen still loads: the first search uses them. */
    data class Opening(val text: String = "", val category: String = "")

    private val _opening = MutableStateFlow(Opening())
    val opening: StateFlow<Opening> = _opening.asStateFlow()

    init {
        loadContext()
        reloadOnChanges {
            current()?.let {
                search(it, debounce = false)
                loadFavorites(it.context)
            }
        }
    }

    fun retry() = (state.value as? Load.Ready)?.value?.let { search(it, debounce = false) } ?: loadContext()

    private fun loadContext() {
        _state.value = Load.Loading
        viewModelScope.launch {
            when (val r = useCases.context()) {
                is MfpResult.Failure -> _state.value = Load.Failed(r.error)
                is MfpResult.Success -> {
                    search(State(r.value, _opening.value.text, _opening.value.category, Load.Loading), debounce = false)
                    loadFavorites(r.value)
                }
            }
        }
    }

    private fun loadFavorites(context: FoodsContext) = viewModelScope.launch {
        val quick = (diary.favorites(context, context.memberId) as? MfpResult.Success)?.value ?: return@launch
        val ids = quick.favorites.filter { it.itemKind == ItemKind.Food }.map { it.itemId }.toSet()
        current()?.let { _state.value = Load.Ready(it.copy(favorites = ids)) }
    }

    fun setText(text: String) {
        val s = current() ?: return _opening.update { it.copy(text = text) }
        val next = s.copy(text = text)
        if (FoodsUseCases.searchText(text) == FoodsUseCases.searchText(s.text)) _state.value = Load.Ready(next) else search(next, debounce = true)
    }

    fun setCategory(category: String) {
        val s = current() ?: return _opening.update { it.copy(category = if (it.category == category) "" else category) }
        search(s.copy(category = if (s.category == category) "" else category), debounce = false)
    }

    fun loadMore() {
        val s = current() ?: return
        val results = (s.results as? Load.Ready)?.value ?: return
        val cursor = results.nextCursor ?: return
        if (results.loadingMore) return
        _state.value = Load.Ready(s.copy(results = Load.Ready(results.copy(loadingMore = true))))
        viewModelScope.launch {
            val r = useCases.search(s.context, s.text, s.category.ifEmpty { null }, cursor)
            val now = current() ?: return@launch
            val shown = (now.results as? Load.Ready)?.value ?: return@launch
            // A reload that answered meanwhile starts over from the first page.
            if (!shown.loadingMore) return@launch
            _state.value = Load.Ready(
                now.copy(
                    results = Load.Ready(
                        when (r) {
                            is MfpResult.Success -> Results(shown.items + r.value.items, r.value.nextCursor)
                            is MfpResult.Failure -> shown.copy(loadingMore = false)
                        },
                    ),
                ),
            )
        }
    }

    private fun current() = (state.value as? Load.Ready)?.value

    private fun search(next: State, debounce: Boolean) {
        searchJob?.cancel()
        // Data already shown is never covered (RN-APP-DADOS-007): the last results stay while typing and while the same
        // search is read again, even if that read fails; a new category shows the skeleton.
        val asked = FoodsUseCases.searchText(next.text) to next.category
        val reload = !debounce && next.results is Load.Ready && answered == asked
        val shown = if (debounce || reload) next else next.copy(results = Load.Loading)
        // The favorites arrive on their own: a reload that started from an older state must not drop them.
        _state.value = Load.Ready(shown.copy(favorites = current()?.favorites?.takeIf { it.isNotEmpty() } ?: next.favorites))
        searchJob = viewModelScope.launch {
            if (debounce) delay(SEARCH_DEBOUNCE_MS)
            val r = useCases.search(next.context, next.text, next.category.ifEmpty { null })
            if (reload && r is MfpResult.Failure) return@launch
            answered = asked
            val now = current() ?: next
            _state.value = Load.Ready(
                now.copy(
                    results = when (r) {
                        is MfpResult.Success -> Load.Ready(Results(r.value.items, r.value.nextCursor))
                        is MfpResult.Failure -> Load.Failed(r.error)
                    },
                ),
            )
        }
    }

    fun takeNotice() = changes.take()

    companion object {
        const val SEARCH_DEBOUNCE_MS = 300L
    }
}

// --------------------------------------------------------------------------------------------- detail

/** Choice of 100 g / 100 mL among the measures of a base item (RF-ALI-ALIMENTO-004 C01). */
const val GRAMS_100 = "per-100"

/** RF-ALI-ALIMENTO-003, -004, -007, -009, -013, -014; RF-ALI-RESTRICAO-006: base read only, family with actions. */
@HiltViewModel
class FoodDetailViewModel @Inject constructor(private val diary: DiaryUseCases, useCases: FoodsUseCases, changes: FoodsChanges) : FoodsBaseViewModel(useCases, changes) {
    /** [restrictions]: the user's own, for the warnings of RF-ALI-RESTRICAO-005 C01. */
    data class Content(val context: FoodsContext, val food: FoodDetail, val chosen: String? = null, val alreadyInFamily: Boolean = false, val restrictions: DietaryRestrictions? = null) {
        val family get() = food.source == FoodSource.Family
        val canEdit get() = context.canEdit

        /** Measure the calorie panel shows: the default for a family food, the one picked for a base item. */
        val shownMeasure: Measure? get() = if (family) food.defaultMeasure else choiceMeasure(chosen ?: food.defaultMeasure?.measureId ?: GRAMS_100) ?: food.defaultMeasure

        val selectedId get() = chosen ?: food.defaultMeasure?.measureId

        fun choiceMeasure(id: String): Measure? =
            if (id == GRAMS_100) Measure("", "serving", FoodsFormat.basis(food.liquid), 100.0) else food.measures.firstOrNull { it.measureId == id }
    }

    private val _state = MutableStateFlow<Load<Content>>(Load.Loading)
    val state: StateFlow<Load<Content>> = _state.asStateFlow()
    private var foodId: String? = null

    init {
        reloadOnChanges { refresh(quiet = true) }
    }

    fun load(foodId: String) {
        if (this.foodId == foodId) return
        this.foodId = foodId
        refresh()
    }

    fun refresh(quiet: Boolean = false) {
        val id = foodId ?: return
        if (!quiet) _state.value = Load.Loading
        viewModelScope.launch {
            val context = when (val r = useCases.context()) {
                is MfpResult.Failure -> return@launch run { if (!quiet) _state.value = Load.Failed(r.error) }
                is MfpResult.Success -> r.value
            }
            when (val r = useCases.food(context, id)) {
                is MfpResult.Failure -> if (!quiet || r.error.code == "food-not-found") _state.value = Load.Failed(r.error)
                is MfpResult.Success -> {
                    val old = (state.value as? Load.Ready)?.value
                    _state.value = Load.Ready(Content(context, r.value, old?.chosen, r.value.inFamily || old?.alreadyInFamily == true, old?.restrictions))
                    if (old?.restrictions == null) {
                        (diary.gateway.getDietaryRestrictions(context.familyId, context.memberId) as? MfpResult.Success)?.value?.let { rs -> update { it.copy(restrictions = rs) } }
                    }
                }
            }
        }
    }

    fun choose(measureId: String) = update { it.copy(chosen = measureId) }

    /** RF-ALI-ALIMENTO-004: adds with the picked measure as default when it is not the item's own default. */
    fun addToFamily() {
        val c = content() ?: return
        val pick = c.chosen?.takeIf { it != c.food.defaultMeasure?.measureId }?.let { c.choiceMeasure(it) }
        val measure = pick?.let { NewMeasure(it.kind, it.baseAmount, it.name, it.measureId.ifEmpty { null }) }
        // "Já está no catálogo da família" replaces the dock instead of an error (RF-ALI-ALIMENTO-004 C02).
        val already: (ActionError) -> Boolean = { e -> (e.code == "already-in-family").also { if (it) update { s -> s.copy(alreadyInFamily = true) } } }
        run({ useCases.addToFamily(c.context, c.food, measure) }, already) {
            changes.changed(FoodsNotice.AddedToFamily(c.food.name))
            emit(FoodsEffect.Back)
        }
    }

    fun delete(onDone: () -> Unit) {
        val c = content() ?: return
        run({ useCases.delete(c.context, c.food.foodId) }) {
            onDone()
            // Read again, the service answers "not found" (ADR-0078) while this screen is still leaving.
            foodId = null
            changes.changed(FoodsNotice.Deleted)
            emit(FoodsEffect.Back)
        }
    }

    fun takeNotice() = changes.take()

    private fun content() = (state.value as? Load.Ready)?.value
    private fun update(change: (Content) -> Content) = content()?.let { _state.value = Load.Ready(change(it)) }
}

// ----------------------------------------------------------------------------------------------- form

/** RF-ALI-ALIMENTO-005, -006, -011, -016, -018: one form for create (per 100, per label serving or by ingredients) and edit. */
@HiltViewModel
class FoodFormViewModel @Inject constructor(useCases: FoodsUseCases, changes: FoodsChanges, private val createdFood: CreatedFood) : FoodsBaseViewModel(useCases, changes) {
    data class Content(
        val context: FoodsContext,
        val foodId: String?,
        val initial: FoodForm,
        val form: FoodForm,
        val submitted: Boolean = false,
        /** Offers "Pelos ingredientes": not to the ingredient of another composite food. */
        val byIngredients: Boolean = true,
    ) {
        val editing get() = foodId != null
        val errors get() = if (form.composite) form.compositeErrors() else toSave.validate().errors
        val shownErrors get() = if (submitted) errors else emptyMap()

        /** A composite food needs an ingredient (RF-ALI-ALIMENTO-018 C06). */
        val canSave get() = !form.composite || form.ingredients.isNotEmpty()

        /** The form as kept: the label serving is typed in the unit of the preferences and goes in g or mL (RN-ALI-ALIMENTO-011). */
        val toSave: FoodForm get() = FoodRules.parseDecimal(form.servingAmount)?.takeIf { FoodUnits.us && !it.isNaN() }
            ?.let { form.copy(servingAmount = FoodRules.round2(FoodUnits.stored(it, form.liquid)).toString()) } ?: form
    }

    private val _state = MutableStateFlow<Load<Content>>(Load.Loading)
    val state: StateFlow<Load<Content>> = _state.asStateFlow()
    val picker = FoodPicker(useCases, viewModelScope)
    private var loaded = false
    private var reread: () -> Unit = {}
    private var barcode: String? = null
    private var ingredientFor: IngredientFor? = null

    init {
        // RF-ALI-ALIMENTO-022: the food found or registered by its barcode comes back as the ingredient to measure.
        viewModelScope.launch {
            createdFood.foodId(IngredientFor.CompositeFood).collect { id ->
                val step = picker.state.value
                if (id == null || step == null || step.foodId != null) return@collect
                createdFood.taken(IngredientFor.CompositeFood)
                picker.choose(id, justCreated = true)
            }
        }
    }

    fun retry() = reread()

    // [ingredientFor]: opened by a recipe or a composite food that misses this one, which gets it back when saved (RF-ALI-RECEITA-003 C05).
    /** [barcode]: "Cadastrar com este código" fills the code in (RF-ALI-ALIMENTO-008 C01). */
    fun load(foodId: String?, barcode: String? = null, ingredientFor: IngredientFor? = null) {
        if (loaded) return
        loaded = true
        reread = {
            loaded = false
            _state.value = Load.Loading
            load(foodId, barcode, ingredientFor)
        }
        this.ingredientFor = ingredientFor
        this.barcode = barcode
        viewModelScope.launch {
            val context = when (val r = useCases.context()) {
                is MfpResult.Failure -> return@launch run { _state.value = Load.Failed(r.error) }
                is MfpResult.Success -> r.value
            }
            if (!context.canEdit) return@launch run { _state.value = Load.Failed(MfpError.Forbidden("adult-required")) }
            if (foodId == null) {
                // A product nobody has is registered by its label, as an ingredient (RN-ALI-ALIMENTO-024).
                val label = barcode != null && ingredientFor != null
                val form = FoodForm(barcode = barcode.orEmpty(), basis = if (label) FormBasis.PerServing else FormBasis.Per100)
                // Who read the code has the label at hand, and a food made of ingredients keeps no code (RN-ALI-ALIMENTO-024).
                return@launch run { _state.value = Load.Ready(Content(context, null, form, form, byIngredients = ingredientFor != IngredientFor.CompositeFood && !label)) }
            }
            when (val r = useCases.food(context, foodId)) {
                is MfpResult.Failure -> _state.value = Load.Failed(r.error)
                is MfpResult.Success -> {
                    if (r.value.source != FoodSource.Family) return@launch run { _state.value = Load.Failed(MfpError.NotFound("food-not-found")) }
                    val form = FoodForm.from(r.value)
                    _state.value = Load.Ready(Content(context, foodId, form, form))
                }
            }
        }
    }

    fun edit(change: (FoodForm) -> FoodForm) {
        val c = (state.value as? Load.Ready)?.value ?: return
        if (error.value?.code == "barcode-in-family" && change(c.form).barcode != c.form.barcode) clearError()
        _state.value = Load.Ready(c.copy(form = change(c.form)))
    }

    /** "Adicionar ingrediente" (RF-ALI-ALIMENTO-018): opens the picker without the food being edited. */
    fun addIngredient() {
        val c = (state.value as? Load.Ready)?.value ?: return
        picker.open(c.context, exclude = c.foodId)
    }

    /** "Código de barras" beside the search; the form and the search stay under the reader. */
    fun scanIngredient() = emit(FoodsEffect.Navigate(MfpRoute.IngredientBarcode(IngredientFor.CompositeFood)))

    fun ingredientChosen(ingredient: FoodIngredient) {
        edit { it.copy(ingredients = it.ingredients + ingredient) }
        picker.close()
    }

    /** Validates; returns the first field with an error, for the screen to focus, or saves. */
    fun save(): FormField? {
        val c = (state.value as? Load.Ready)?.value ?: return null
        _state.value = Load.Ready(c.copy(submitted = true))
        if (!c.canSave || c.errors.isNotEmpty()) {
            // The fields say what is wrong now; the last answer of the service is old.
            clearError()
            return c.errors.keys.firstOrNull()
        }
        run({ useCases.save(c.context, c.toSave, c.foodId) }) { id ->
            val code = barcode
            ingredientFor?.let { createdFood.give(id, it) }
            changes.changed(if (code != null && ingredientFor == null && c.foodId == null && !c.form.composite && c.form.barcode.trim() == code) FoodsNotice.CreatedWithCode(code) else FoodsNotice.Saved)
            emit(FoodsEffect.Back)
        }
        return null
    }
}

// ------------------------------------------------------------------------------- measures and allergens

/** RF-ALI-ALIMENTO-010 C03 (measures), RF-ALI-RESTRICAO-006 (allergens and diets) of a family food; RF-ALI-ALIMENTO-019 (menu meals) of any food. */
@HiltViewModel
class FamilyFoodViewModel @Inject constructor(useCases: FoodsUseCases, changes: FoodsChanges) : FoodsBaseViewModel(useCases, changes) {
    data class Content(val context: FoodsContext, val food: FoodDetail)

    private val _state = MutableStateFlow<Load<Content>>(Load.Loading)
    val state: StateFlow<Load<Content>> = _state.asStateFlow()
    private var foodId: String? = null
    private var baseAllowed = false

    /** [baseAllowed]: the page also works on a base item ("Usar no cardápio", RF-ALI-ALIMENTO-019). */
    fun load(foodId: String, baseAllowed: Boolean = false) {
        if (this.foodId == foodId) return
        this.foodId = foodId
        this.baseAllowed = baseAllowed
        refresh(quiet = false)
    }

    fun retry() {
        _state.value = Load.Loading
        refresh(quiet = false)
    }

    private fun refresh(quiet: Boolean) {
        val id = foodId ?: return
        viewModelScope.launch {
            val context = when (val r = useCases.context()) {
                is MfpResult.Failure -> return@launch run { if (!quiet) _state.value = Load.Failed(r.error) }
                is MfpResult.Success -> r.value
            }
            if (!context.canEdit) return@launch run { _state.value = Load.Failed(MfpError.Forbidden("adult-required")) }
            when (val r = useCases.food(context, id)) {
                is MfpResult.Failure -> if (!quiet) _state.value = Load.Failed(r.error)
                is MfpResult.Success -> _state.value =
                    if (r.value.source == FoodSource.Family || baseAllowed) Load.Ready(Content(context, r.value)) else Load.Failed(MfpError.NotFound("food-not-found"))
            }
        }
    }

    /** Adds the measure and stays on the screen with the new line (the snackbar confirms). */
    fun addMeasure(kind: String, amount: Double, name: String, onDone: () -> Unit) {
        val c = (state.value as? Load.Ready)?.value ?: return
        run({ useCases.addMeasure(c.context, c.food.foodId, kind, amount, name) }) {
            onDone()
            changes.changed()
            emit(FoodsEffect.Snackbar(FoodsNotice.MeasureAdded))
            viewModelScope.launch {
                refresh(quiet = true)
                delay(1_000)
                refresh(quiet = true)
            }
        }
    }

    fun setAllergens(allergens: Set<String>, fits: Set<String>) {
        val c = (state.value as? Load.Ready)?.value ?: return
        val ordered = ALLERGEN_IDS.filter { it in allergens }
        val notFor = NutritionNames.diets.map { it.id }.filter { it !in fits }
        run({ useCases.setAllergens(c.context, c.food.foodId, ordered, notFor) }) {
            changes.changed(FoodsNotice.AllergensSaved)
            emit(FoodsEffect.Back)
        }
    }

    /** RF-ALI-ALIMENTO-019: the meals of the generated menu; a base item stays in the base. */
    fun setMenuMeals(groups: Set<MenuMealGroup>) {
        val c = (state.value as? Load.Ready)?.value ?: return
        run({ useCases.setMenuMeals(c.context, c.food.foodId, groups) }) {
            changes.changed(FoodsNotice.MenuMealsSaved)
            emit(FoodsEffect.Back)
        }
    }

    companion object {
        /** Order of the approved prototype (most common first); allergens missing here follow in the artifact's order. */
        private val ORDER = listOf("milk", "egg", "wheat", "gluten-cereals", "soy", "peanut", "tree-nuts", "sesame", "fish", "crustacean-shellfish", "mollusks")
        val ALLERGEN_IDS: List<String> = NutritionNames.allergens.map { it.id }.let { all -> ORDER.filter { it in all } + all.filter { it !in ORDER } }

        /** Food groups each allergen belongs to, for the diets' exclusions (ART-RESTRICOES-ALIMENTARES `dietExclusions`). */
        private val GROUPS = mapOf("milk" to listOf("dairy"), "egg" to listOf("eggs"), "fish" to listOf("fish"), "crustacean-shellfish" to listOf("seafood"), "mollusks" to listOf("seafood"))
        private val EXCLUDES = mapOf(
            "vegetarian" to listOf("meat", "poultry", "fish", "seafood"),
            "vegan" to listOf("meat", "poultry", "fish", "seafood", "dairy", "eggs", "honey"),
            "pescatarian" to listOf("meat", "poultry"),
        )

        fun conflictingAllergens(diet: String, allergens: Collection<String>): List<String> =
            ALLERGEN_IDS.filter { a -> a in allergens && GROUPS[a].orEmpty().any { it in EXCLUDES[diet].orEmpty() } }

        /** Diets the food serves, from what the family marked: the diets not in `notForDiets`. */
        fun fitsDiets(food: FoodDetail): Set<String> = NutritionNames.diets.map { it.id }.filter { it !in food.notForDiets }.toSet()
    }
}
