package com.myfamilypal.feature.recipes.adapters.inbound

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.code
import com.myfamilypal.core.navigation.CreatedFood
import com.myfamilypal.core.navigation.IngredientFor
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.recipes.application.RecipesUseCases
import com.myfamilypal.feature.recipes.domain.AppRecipeSummary
import com.myfamilypal.feature.recipes.domain.FoodDetail
import com.myfamilypal.feature.recipes.domain.FoodSummary
import com.myfamilypal.feature.recipes.domain.MealGroup
import com.myfamilypal.feature.recipes.domain.MemberRestrictions
import com.myfamilypal.feature.recipes.domain.RecipeDetail
import com.myfamilypal.feature.recipes.domain.RecipeForm
import com.myfamilypal.feature.recipes.domain.RecipeIngredient
import com.myfamilypal.feature.recipes.domain.RecipeRules
import com.myfamilypal.feature.recipes.domain.RecipeSummary
import com.myfamilypal.feature.recipes.domain.RecipesContext
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.coroutines.Job
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

// Screen state (UDF) of the recipe screens (prototype Receitas). After each command the screens reload now and again
// after ~1 s (the projections are eventually consistent, 03-cqrs-e-eventos).

/** How far apart something just created is asked again while the read does not have it. */
private val CREATED_DELAYS_MS = listOf(1_000L, 1_000L, 2_000L, 4_000L)

sealed interface Load<out T> {
    data object Loading : Load<Nothing>
    data class Ready<T>(val value: T) : Load<T>
    data class Failed(val error: MfpError) : Load<Nothing>
}

/** Messages shown once, built in the UI from a resource (the state layer knows no Context). */
enum class RecipesNotice { Saved, Deleted, Favorited, Unfavorited, AddedToFamily }

sealed interface RecipesEffect {
    data class Navigate(val route: MfpRoute) : RecipesEffect
    data class Replace(val route: MfpRoute) : RecipesEffect
    data object Back : RecipesEffect
    data class Snackbar(val notice: RecipesNotice) : RecipesEffect
}

/**
 * What the recipe screens share across the back stack: a change counter (a screen under the one that changed reloads),
 * the message the next visible screen shows and the recipe being written, which survives a trip to register a missing
 * food (RF-ALI-RECEITA-003 C05).
 */
@Singleton
class RecipesChanges @Inject constructor() {
    private val _version = MutableStateFlow(0)
    val version: StateFlow<Int> = _version.asStateFlow()
    private var notice: RecipesNotice? = null
    private val drafts = mutableMapOf<String, RecipeForm>()
    private val unread = mutableSetOf<String>()

    /** A recipe this app just created: until a read brings it, "not found" means the projection is behind, not that it is gone. */
    fun created(id: String) { unread += id }
    fun awaitingFirstRead(id: String) = id in unread
    fun read(id: String) { unread -= id }

    fun changed(notice: RecipesNotice? = null) {
        _version.update { it + 1 }
        if (notice != null) this.notice = notice
    }

    fun take(): RecipesNotice? = notice.also { notice = null }

    fun draft(id: String): RecipeForm? = drafts[id]
    fun saveDraft(id: String, form: RecipeForm) { drafts[id] = form }
    fun clearDraft(id: String) { drafts.remove(id) }

    /** What was being written or announced is the account's: the next one on this device starts clean (DIV-2212). */
    fun signedOut() {
        drafts.clear()
        unread.clear()
        notice = null
    }
}

abstract class RecipesBaseViewModel(protected val useCases: RecipesUseCases, protected val changes: RecipesChanges) : ViewModel() {
    private val _effects = Channel<RecipesEffect>(Channel.BUFFERED)
    val effects = _effects.receiveAsFlow()
    private val _busy = MutableStateFlow(false)
    val busy: StateFlow<Boolean> = _busy.asStateFlow()
    private val _error = MutableStateFlow<String?>(null)

    /** Code of the last refused command (problem+json `code`, or `network`). */
    val error: StateFlow<String?> = _error.asStateFlow()

    protected fun emit(effect: RecipesEffect) {
        _effects.trySend(effect)
    }

    fun clearError() {
        _error.value = null
    }

    fun takeNotice() = changes.take()

    /** Runs a command once at a time; a failure becomes [error]. */
    protected fun <T> run(block: suspend () -> MfpResult<T>, onDone: (T) -> Unit) {
        if (_busy.value) return
        viewModelScope.launch {
            _busy.value = true
            _error.value = null
            when (val r = block()) {
                is MfpResult.Success -> onDone(r.value)
                is MfpResult.Failure -> _error.value = if (r.error is MfpError.Network) "network" else r.error.code ?: "unknown"
            }
            _busy.value = false
        }
    }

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

/**
 * RF-ALI-RECEITA-001, RF-ALI-RESTRICAO-005 C02: the family's recipes, by meal group, favorites and name. With "Do app"
 * on, the recipes of the app take their place and the meal chips filter them (RF-ALI-RECEITA-010).
 */
@HiltViewModel
class RecipesListViewModel @Inject constructor(useCases: RecipesUseCases, changes: RecipesChanges) : RecipesBaseViewModel(useCases, changes) {
    /** `null` is "Todas". */
    sealed interface Filter {
        data class Group(val group: MealGroup) : Filter
        data object Favorites : Filter
    }

    data class State(
        val context: RecipesContext,
        val all: List<RecipeSummary>,
        val favorites: List<String> = emptyList(),
        val excluded: List<String> = emptyList(),
        val text: String = "",
        val filter: Filter? = null,
        val results: Load<List<RecipeSummary>> = Load.Ready(all),
        val fromApp: Boolean = false,
        val appResults: Load<List<AppRecipeSummary>> = Load.Loading,
    ) {
        val searching get() = RecipesUseCases.searchText(text).isNotEmpty()

        /** The list on screen: the family's or the app's. */
        val shown: Load<List<Any>> get() = if (fromApp) appResults else results

        val asked get() = Opening(text, filter, fromApp)

        /** No recipe at all in the family (state "vazio"). */
        val emptyFamily get() = !fromApp && !searching && filter == null && all.isEmpty()

        val items: List<RecipeSummary>
            get() = ((results as? Load.Ready)?.value ?: emptyList()).filter { r ->
                when (val f = filter) {
                    null -> true
                    Filter.Favorites -> r.recipeId in favorites
                    is Filter.Group -> f.group in RecipeRules.groupsOfMeals(r.meals)
                }
            }

        val appItems: List<AppRecipeSummary>
            get() = ((appResults as? Load.Ready)?.value ?: emptyList()).filter { r -> (filter as? Filter.Group)?.let { it.group in RecipeRules.groupsOfMeals(r.recipe.meals) } ?: true }
    }

    private val _state = MutableStateFlow<Load<State>>(Load.Loading)
    val state: StateFlow<Load<State>> = _state.asStateFlow()
    private var searchJob: Job? = null

    /** The search the results on screen answer: a reload of the same one keeps them meanwhile. */
    private var answered: Answered? = null

    private data class Answered(val text: String, val fromApp: Boolean)

    /** The search and the chips asked while the list still loads; the first list opens on them. */
    data class Opening(val text: String = "", val filter: Filter? = null, val fromApp: Boolean = false) {
        fun picked(chip: Filter?) = copy(filter = if (filter == chip) null else chip, fromApp = fromApp && chip is Filter.Group)

        fun appToggled() = copy(fromApp = !fromApp, filter = filter.takeIf { it is Filter.Group })
    }

    private val _opening = MutableStateFlow(Opening())
    val opening: StateFlow<Opening> = _opening.asStateFlow()
    private var opened = false

    /**
     * Opens the list, once, on the meal group of the `Receitas` route (`breakfast`, `lunchAndDinner`, `snacks`;
     * RF-ALI-CARDAPIO-013 C02); an unknown one is "Todas".
     */
    fun openOn(meal: String?) {
        if (opened) return
        opened = true
        val filter = MealGroup.entries.firstOrNull { it.name.replaceFirstChar(Char::lowercase) == meal }?.let { Filter.Group(it) }
        _opening.update { it.copy(filter = filter) }
        update { it.copy(filter = filter) }
    }

    init {
        load()
        reloadOnChanges { refresh() }
    }

    /** Loads again on the search and the chips now on screen, not on the ones asked during the first load. */
    fun retry() {
        (state.value as? Load.Ready)?.value?.let { _opening.value = it.asked }
        load()
    }

    private fun load() {
        _state.value = Load.Loading
        viewModelScope.launch {
            val ctx = when (val r = useCases.context()) {
                is MfpResult.Failure -> { _state.value = Load.Failed(r.error); return@launch }
                is MfpResult.Success -> r.value
            }
            when (val all = useCases.search(ctx)) {
                is MfpResult.Failure -> _state.value = Load.Failed(all.error)
                is MfpResult.Success -> {
                    val asked = _opening.value
                    _state.value = Load.Ready(State(ctx, all.value, text = asked.text, filter = asked.filter, fromApp = asked.fromApp))
                    if (asked.fromApp || RecipesUseCases.searchText(asked.text).isNotEmpty()) search(0)
                    loadExtras(ctx)
                }
            }
        }
    }

    private suspend fun loadExtras(ctx: RecipesContext) {
        (useCases.favorites(ctx) as? MfpResult.Success)?.value?.let { f -> update { it.copy(favorites = f) } }
        (useCases.restrictions(ctx) as? MfpResult.Success)?.value?.let { r -> update { it.copy(excluded = r.excludedAllergens) } }
    }

    private fun update(change: (State) -> State) = _state.update { s -> if (s is Load.Ready) Load.Ready(change(s.value)) else s }

    private fun refresh() {
        val s = (state.value as? Load.Ready)?.value ?: return
        viewModelScope.launch {
            (useCases.search(s.context) as? MfpResult.Success)?.value?.let { all -> update { it.copy(all = all) } }
            search(0)
            loadExtras(s.context)
        }
    }

    /** "Todas" and "Favoritas" are of the family's recipes: they leave the ones of the app. */
    fun setFilter(filter: Filter?) {
        val s = (state.value as? Load.Ready)?.value ?: return _opening.update { it.picked(filter) }
        val asked = s.asked.picked(filter)
        update { it.copy(filter = asked.filter, fromApp = asked.fromApp) }
        if (s.fromApp && !asked.fromApp) search(0)
    }

    fun toggleApp() {
        val s = (state.value as? Load.Ready)?.value ?: return _opening.update { it.appToggled() }
        val asked = s.asked.appToggled()
        update { it.copy(fromApp = asked.fromApp, filter = asked.filter, appResults = Load.Loading) }
        search(0)
    }

    fun retryResults() = search(0)

    fun setText(text: String) {
        if (state.value !is Load.Ready) return _opening.update { it.copy(text = text) }
        update { it.copy(text = text) }
        search(300)
    }

    private fun search(debounce: Long) {
        searchJob?.cancel()
        searchJob = viewModelScope.launch {
            delay(debounce)
            val s = (state.value as? Load.Ready)?.value ?: return@launch
            if (!s.fromApp && !s.searching) {
                answered = null
                return@launch update { it.copy(results = Load.Ready(it.all)) }
            }
            // Data already shown is never covered (RN-APP-DADOS-007): the results stay while the same search is read
            // again, even if that read fails.
            val asked = Answered(RecipesUseCases.searchText(s.text), s.fromApp)
            val reload = s.shown is Load.Ready && answered == asked
            if (!reload) update { if (s.fromApp) it.copy(appResults = Load.Loading) else it.copy(results = Load.Loading) }
            if (s.fromApp) {
                val r = useCases.searchApp(s.context, s.text)
                if (reload && r is MfpResult.Failure) return@launch
                answered = asked
                return@launch update { it.copy(appResults = if (r is MfpResult.Success) Load.Ready(r.value) else Load.Failed((r as MfpResult.Failure).error)) }
            }
            val r = useCases.search(s.context, s.text)
            if (reload && r is MfpResult.Failure) return@launch
            answered = asked
            update { it.copy(results = if (r is MfpResult.Success) Load.Ready(r.value) else Load.Failed((r as MfpResult.Failure).error)) }
        }
    }
}

/** RF-ALI-RECEITA-002, -005, -006, -009; RF-ALI-RESTRICAO-005 C01. */
@HiltViewModel
class RecipeDetailViewModel @Inject constructor(useCases: RecipesUseCases, changes: RecipesChanges) : RecipesBaseViewModel(useCases, changes) {
    data class Content(val context: RecipesContext, val recipe: RecipeDetail, val favorite: Boolean = false, val restrictions: MemberRestrictions? = null)

    private val _state = MutableStateFlow<Load<Content>>(Load.Loading)
    val state: StateFlow<Load<Content>> = _state.asStateFlow()
    private var recipeId: String? = null

    init {
        reloadOnChanges { refresh() }
    }

    fun load(id: String) {
        if (recipeId == id) return
        recipeId = id
        _state.value = Load.Loading
        refresh()
    }

    fun retry() {
        _state.value = Load.Loading
        refresh()
    }

    private fun refresh() {
        val id = recipeId ?: return
        viewModelScope.launch {
            val ctx = when (val r = useCases.context()) {
                is MfpResult.Failure -> { _state.value = Load.Failed(r.error); return@launch }
                is MfpResult.Success -> r.value
            }
            when (val r = readRecipe(ctx, id)) {
                is MfpResult.Failure -> if (_state.value !is Load.Ready || r.error.code == "recipe-not-found") _state.value = Load.Failed(r.error)
                is MfpResult.Success -> {
                    changes.read(id)
                    val favorite = (useCases.favorites(ctx) as? MfpResult.Success)?.value?.contains(id) == true
                    val restrictions = (useCases.restrictions(ctx) as? MfpResult.Success)?.value
                    _state.value = Load.Ready(Content(ctx, r.value, favorite, restrictions))
                }
            }
        }
    }

    /** RF-ALI-RECEITA-003 C01: the recipe just saved is asked again for about 8 s while the read does not have it (DIV-192). */
    private suspend fun readRecipe(ctx: RecipesContext, id: String): MfpResult<RecipeDetail> {
        var r = useCases.recipe(ctx, id)
        for (wait in CREATED_DELAYS_MS) {
            if ((r as? MfpResult.Failure)?.error?.code != "recipe-not-found" || !changes.awaitingFirstRead(id)) break
            delay(wait)
            r = useCases.recipe(ctx, id)
        }
        return r
    }

    private fun content() = (state.value as? Load.Ready)?.value

    fun toggleFavorite() {
        val c = content() ?: return
        val next = !c.favorite
        run({ useCases.setFavorite(c.context, c.recipe.recipeId, next) }) {
            _state.value = Load.Ready(c.copy(favorite = next))
            emit(RecipesEffect.Snackbar(if (next) RecipesNotice.Favorited else RecipesNotice.Unfavorited))
        }
    }

    fun delete(onDone: () -> Unit) {
        val c = content() ?: return
        run({ useCases.delete(c.context, c.recipe.recipeId) }) {
            onDone()
            // Read again, the service answers "not found" (ADR-0078) while this screen is still leaving.
            recipeId = null
            changes.changed(RecipesNotice.Deleted)
            emit(RecipesEffect.Back)
        }
    }
}

/** RF-ALI-RECEITA-010: one recipe of the app, read only, and its copy to the family. */
@HiltViewModel
class AppRecipeViewModel @Inject constructor(useCases: RecipesUseCases, changes: RecipesChanges) : RecipesBaseViewModel(useCases, changes) {
    data class Content(val context: RecipesContext, val recipe: RecipeDetail, val familyRecipeId: String?, val restrictions: MemberRestrictions? = null)

    private val _state = MutableStateFlow<Load<Content>>(Load.Loading)
    val state: StateFlow<Load<Content>> = _state.asStateFlow()
    private var baseRecipeId: String? = null

    /** The copy just made, for while the reads do not have it. */
    private var added: String? = null

    init {
        reloadOnChanges { refresh() }
    }

    fun load(id: String) {
        if (baseRecipeId == id) return
        baseRecipeId = id
        retry()
    }

    fun retry() {
        _state.value = Load.Loading
        refresh()
    }

    private fun refresh() {
        val id = baseRecipeId ?: return
        viewModelScope.launch {
            val ctx = when (val r = useCases.context()) {
                is MfpResult.Failure -> { if (_state.value !is Load.Ready) _state.value = Load.Failed(r.error); return@launch }
                is MfpResult.Success -> r.value
            }
            when (val r = useCases.appRecipe(ctx, id)) {
                is MfpResult.Failure -> if (_state.value !is Load.Ready) _state.value = Load.Failed(r.error)
                is MfpResult.Success -> {
                    val copy = r.value.familyRecipeId ?: added?.takeIf(changes::awaitingFirstRead)
                    _state.value = Load.Ready(Content(ctx, r.value.recipe, copy, (useCases.restrictions(ctx) as? MfpResult.Success)?.value))
                }
            }
        }
    }

    fun addToFamily() {
        val c = (state.value as? Load.Ready)?.value ?: return
        run({ copyOf(c) }) { copy ->
            if (copy != null) {
                changes.created(copy)
                added = copy
                _state.value = Load.Ready(c.copy(familyRecipeId = copy))
            }
            changes.changed()
            emit(RecipesEffect.Snackbar(RecipesNotice.AddedToFamily))
        }
    }

    /** null: another adult added it in the meantime. The family has it, which is what was asked; the next read brings the copy. */
    private suspend fun copyOf(c: Content): MfpResult<String?> {
        val r = useCases.addToFamily(c.context, c.recipe.recipeId)
        return if ((r as? MfpResult.Failure)?.error?.code == "already-in-family") MfpResult.Success(null) else r
    }
}

/** RF-ALI-RECEITA-003, -004, -006, -008: the form and its two steps (choose the ingredient, how much of it). */
@HiltViewModel
class RecipeFormViewModel @Inject constructor(useCases: RecipesUseCases, changes: RecipesChanges, private val createdFood: CreatedFood) : RecipesBaseViewModel(useCases, changes) {
    sealed interface Step {
        data object Form : Step
        data object Search : Step
        data class Quantity(val foodId: String, val editing: RecipeIngredient? = null) : Step
    }

    data class State(
        val context: RecipesContext,
        val recipeId: String?,
        val form: RecipeForm,
        val menuWeeks: List<String> = emptyList(),
        val step: Step = Step.Form,
        val showErrors: Boolean = false,
        val searchText: String = "",
        val foods: Load<List<FoodSummary>>? = null,
        val food: Load<FoodDetail>? = null,
    ) {
        val errors get() = RecipeRules.validate(form)
        val searching get() = RecipesUseCases.searchText(searchText).isNotEmpty()
    }

    private val _state = MutableStateFlow<Load<State>>(Load.Loading)
    val state: StateFlow<Load<State>> = _state.asStateFlow()
    private var asked: String? = null
    private var searchJob: Job? = null

    init {
        // RF-ALI-RECEITA-003 C05, RF-ALI-RECEITA-013: the food registered from this search, or found by its barcode, comes back as the ingredient to measure.
        viewModelScope.launch {
            createdFood.foodId(IngredientFor.Recipe).collect { id ->
                if (id == null || (state.value as? Load.Ready)?.value?.step != Step.Search) return@collect
                createdFood.taken(IngredientFor.Recipe)
                searchJob?.cancel()
                update { it.copy(searchText = "", foods = null) }
                chooseFood(id, justCreated = true)
            }
        }
    }

    private val draftId get() = (state.value as? Load.Ready)?.value?.recipeId ?: NEW

    fun load(recipeId: String?) {
        val key = recipeId ?: NEW
        if (asked == key) return
        asked = key
        _state.value = Load.Loading
        viewModelScope.launch {
            val ctx = when (val r = useCases.context()) {
                is MfpResult.Failure -> { _state.value = Load.Failed(r.error); return@launch }
                is MfpResult.Success -> r.value
            }
            if (recipeId == null) {
                _state.value = Load.Ready(State(ctx, null, changes.draft(NEW) ?: RecipeForm()))
                return@launch
            }
            when (val r = useCases.recipe(ctx, recipeId)) {
                is MfpResult.Failure -> _state.value = Load.Failed(r.error)
                is MfpResult.Success -> _state.value = Load.Ready(State(ctx, recipeId, changes.draft(recipeId) ?: RecipeRules.formOf(r.value), r.value.menuWeeks))
            }
        }
    }

    fun retry() {
        val a = asked ?: return
        asked = null
        load(a.takeIf { it != NEW })
    }

    private fun update(change: (State) -> State) = _state.update { s -> if (s is Load.Ready) Load.Ready(change(s.value)) else s }

    fun change(transform: (RecipeForm) -> RecipeForm) {
        update { it.copy(form = transform(it.form)) }
        (state.value as? Load.Ready)?.value?.let { changes.saveDraft(draftId, it.form) }
    }

    fun toggleGroup(group: MealGroup) = change { f ->
        f.copy(groups = if (group in f.groups) f.groups - group else MealGroup.entries.filter { it == group || it in f.groups })
    }

    fun save() {
        val s = (state.value as? Load.Ready)?.value ?: return
        update { it.copy(showErrors = true) }
        if (s.errors.isNotEmpty()) {
            // The fields say what is wrong now; the last answer of the service is old.
            clearError()
            return
        }
        run({ useCases.save(s.context, s.form, s.recipeId) }) { id ->
            changes.clearDraft(draftId)
            if (s.recipeId == null) changes.created(id)
            changes.changed(RecipesNotice.Saved)
            emit(if (s.recipeId == null) RecipesEffect.Replace(MfpRoute.RecipeDetail(id)) else RecipesEffect.Back)
        }
    }

    /** "Cancelar": the recipe being written is dropped. */
    fun cancel() {
        changes.clearDraft(draftId)
        emit(RecipesEffect.Back)
    }

    fun openSearch() = update { it.copy(step = Step.Search) }

    fun setSearchText(text: String) {
        update { it.copy(searchText = text, foods = it.foods?.takeIf { found -> found !is Load.Failed } ?: Load.Loading.takeIf { _ -> it.foods != null }) }
        searchJob?.cancel()
        searchJob = viewModelScope.launch {
            delay(300)
            val s = (state.value as? Load.Ready)?.value ?: return@launch
            if (!s.searching) return@launch update { it.copy(foods = null) }
            update { it.copy(foods = Load.Loading) }
            val r = useCases.searchFoods(s.context, s.searchText)
            update { it.copy(foods = if (r is MfpResult.Success) Load.Ready(r.value) else Load.Failed((r as MfpResult.Failure).error)) }
        }
    }

    /** [justCreated]: the read may not have the food yet, so "not found" is asked again for about 8 s. */
    fun chooseFood(foodId: String, editing: RecipeIngredient? = null, justCreated: Boolean = false) {
        update { it.copy(step = Step.Quantity(foodId, editing), food = Load.Loading) }
        viewModelScope.launch {
            val s = (state.value as? Load.Ready)?.value ?: return@launch
            var r = useCases.food(s.context, foodId)
            for (wait in if (justCreated) CREATED_DELAYS_MS else emptyList()) {
                if ((r as? MfpResult.Failure)?.error?.code != "food-not-found") break
                delay(wait)
                r = useCases.food(s.context, foodId)
            }
            // Another ingredient, or back to the search, while this one was being read.
            if (((state.value as? Load.Ready)?.value?.step as? Step.Quantity)?.foodId != foodId) return@launch
            update { it.copy(food = if (r is MfpResult.Success) Load.Ready(r.value) else Load.Failed((r as MfpResult.Failure).error)) }
        }
    }

    fun editIngredient(ingredient: RecipeIngredient) = chooseFood(ingredient.foodId, ingredient)

    /** Back from a step: the quantity of a new ingredient goes back to the search, anything else to the form. */
    fun stepBack() = update { s ->
        val step = s.step
        s.copy(step = if (step is Step.Quantity && step.editing == null) Step.Search else Step.Form)
    }

    fun doneIngredient(ingredient: RecipeIngredient) {
        val step = (state.value as? Load.Ready)?.value?.step as? Step.Quantity ?: return
        change { f -> f.copy(ingredients = if (step.editing != null) f.ingredients.map { if (it.foodId == step.editing.foodId) ingredient else it } else f.ingredients + ingredient) }
        update { it.copy(step = Step.Form, searchText = "", foods = null, food = null) }
    }

    fun removeIngredient() {
        val step = (state.value as? Load.Ready)?.value?.step as? Step.Quantity ?: return
        change { f -> f.copy(ingredients = f.ingredients.filter { it.foodId != step.editing?.foodId }) }
        update { it.copy(step = Step.Form, food = null) }
    }

    /** "Cadastrar alimento": the form is kept for the way back (RF-ALI-RECEITA-003 C05). */
    fun createFood() = leave(MfpRoute.FoodCreateForRecipe)

    /** "Código de barras" beside the search (RF-ALI-RECEITA-013): the reader gives back the food to measure. */
    fun scanIngredient() = leave(MfpRoute.IngredientBarcode(IngredientFor.Recipe))

    private fun leave(route: MfpRoute) {
        (state.value as? Load.Ready)?.value?.let { changes.saveDraft(draftId, it.form) }
        emit(RecipesEffect.Navigate(route))
    }

    companion object {
        const val NEW = "new"
    }
}
