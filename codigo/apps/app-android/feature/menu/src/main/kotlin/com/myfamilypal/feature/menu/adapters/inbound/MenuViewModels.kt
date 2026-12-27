package com.myfamilypal.feature.menu.adapters.inbound

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.code
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitConversion
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.feature.menu.application.MenuUseCases
import com.myfamilypal.feature.menu.domain.AmountChange
import com.myfamilypal.feature.menu.domain.FlexibleAmount
import com.myfamilypal.feature.menu.domain.FlexibleIngredient
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MemberRestrictions
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuGuide
import com.myfamilypal.feature.menu.domain.MenuMeal
import com.myfamilypal.feature.menu.domain.MenuRules
import com.myfamilypal.feature.menu.domain.RecipeInfo
import com.myfamilypal.feature.menu.domain.RecipeOption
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
    data object MealSaved : MenuNotice
    data object MealCleared : MenuNotice
    data class MealRepeated(val days: Int) : MenuNotice
}

sealed interface MenuEffect {
    data class Navigate(val route: MfpRoute) : MenuEffect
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

    /** A message not shown yet is the account's (DIV-2212). */
    fun signedOut() { notice = null }
}

private fun errorCode(error: MfpError) = if (error is MfpError.Network) "network" else error.code ?: "unknown"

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

    /** Runs a command once at a time; a failure becomes [error] and [onError]. */
    protected fun <T> run(block: suspend () -> MfpResult<T>, onError: (String) -> Unit = {}, onDone: (T) -> Unit) {
        if (_busy.value) return
        viewModelScope.launch {
            _busy.value = true
            _error.value = null
            when (val r = block()) {
                is MfpResult.Success -> onDone(r.value)
                is MfpResult.Failure -> {
                    val code = errorCode(r.error)
                    _error.value = code
                    onError(code)
                }
            }
            _busy.value = false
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
 * repeat a week. RF-ALI-CARDAPIO-001, -002, -003, -005, -006, -008, -009, -012 and RF-ALI-RESTRICAO-004.
 */
@HiltViewModel
class MenuWeekViewModel @Inject constructor(useCases: MenuUseCases, changes: MenuChanges) : MenuBaseViewModel(useCases, changes) {
    data class State(
        val context: MenuContext,
        val today: LocalDate,
        val weekStart: LocalDate,
        val day: LocalDate,
        val menu: Load<WeeklyMenu?>,
        val generating: Boolean = false,
        /** The first-use guide, read when the week has no menu and the member can edit (RF-ALI-CARDAPIO-013). */
        val guide: MenuGuide? = null,
        /** Warnings just closed, hidden while the service saves it (RF-ALI-CARDAPIO-009 C05). */
        val closing: Set<String> = emptySet(),
        /** Code of a refused "Fechar aviso": the warning is back on screen. */
        val dismissError: String? = null,
    ) {
        val past get() = MenuRules.isPastWeek(weekStart, today)
        val canEdit get() = context.canEdit && !past

        /** "Repetir esta semana" on a past week copies it into the week of today. */
        val repeatTarget: LocalDate get() = if (past) MenuRules.mondayOf(today) else weekStart
    }

    /** What the generate sheet and the "gerando" panel show: the recipes and the restrictions the generator works with. */
    data class Extras(val recipes: Int, val restrictions: List<MemberRestrictions>)

    private val _state = MutableStateFlow<Load<State>>(Load.Loading)
    val state: StateFlow<Load<State>> = _state.asStateFlow()
    private val _extras = MutableStateFlow<Extras?>(null)
    val extras: StateFlow<Extras?> = _extras.asStateFlow()
    private val _pastWeeks = MutableStateFlow<Load<List<WeeklyMenu>>>(Load.Loading)
    val pastWeeks: StateFlow<Load<List<WeeklyMenu>>> = _pastWeeks.asStateFlow()

    /** The source week waiting for "Substituir?" after `menu-exists` (DEC-104 item 1). */
    private val _replace = MutableStateFlow<LocalDate?>(null)
    private var rereadJob: Job? = null
    val replace: StateFlow<LocalDate?> = _replace.asStateFlow()

    init {
        load()
        reloadOnChanges { reloadWeek() }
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
            val s = State(ctx, today, MenuRules.mondayOf(today), today, Load.Loading)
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
        val s = current()?.takeIf { it.menu is Load.Ready } ?: return
        viewModelScope.launch { fetch(s.weekStart) }
        rereadSoon() // the coverage of a new target is recalculated a moment later (DIV-1312)
    }

    private suspend fun fetch(weekStart: LocalDate) {
        val s = current() ?: return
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
        _state.value = Load.Ready(s.copy(weekStart = monday, day = d, menu = if (monday == s.weekStart) s.menu else Load.Loading, dismissError = if (monday == s.weekStart) s.dismissError else null))
        if (monday != s.weekStart) viewModelScope.launch { fetch(monday) }
    }

    fun selectDay(day: LocalDate) {
        val s = current() ?: return
        _state.value = Load.Ready(s.copy(day = day))
    }

    /** Recipes and restrictions for the generate sheet's note and the "gerando" panel. */
    fun loadExtras() {
        val s = current() ?: return
        if (_extras.value != null) return
        viewModelScope.launch {
            val recipes = (useCases.recipes(s.context) as? MfpResult.Success)?.value?.size ?: 0
            _extras.value = Extras(recipes, useCases.restrictions(s.context))
        }
    }

    fun loadPastWeeks() {
        val s = current() ?: return
        _pastWeeks.value = Load.Loading
        viewModelScope.launch {
            val weeks = (1..PAST_WEEKS).map { s.weekStart.minusWeeks(it) }
            val found = weeks.map { w -> async { (useCases.week(s.context, w) as? MfpResult.Success)?.value } }.awaitAll().filterNotNull()
            _pastWeeks.value = Load.Ready(found)
        }
    }

    fun generate(replaceExisting: Boolean, includeLateSnack: Boolean) {
        val s = current() ?: return
        loadExtras()
        _state.value = Load.Ready(s.copy(generating = true))
        run(
            { useCases.generate(s.context, s.weekStart, replaceExisting, includeLateSnack) },
            onError = { current()?.let { _state.value = Load.Ready(it.copy(generating = false)) } },
        ) {
            viewModelScope.launch {
                fetch(s.weekStart)
                current()?.let { _state.value = Load.Ready(it.copy(generating = false)) }
                emit(MenuEffect.Snackbar(MenuNotice.Generated(s.weekStart)))
                rereadSoon()
            }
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
    fun navigate(route: MfpRoute) = emit(MenuEffect.Navigate(route))
}

/**
 * Adjust a meal of the menu (prototype Cardapio, states refeicao and duplicarRefeicao): swap the recipe, change each
 * member's serving, repeat it on other days or leave it empty. RF-ALI-CARDAPIO-004, -005 C02, -010, RF-ALI-RESTRICAO-004 C04.
 */
@HiltViewModel
class MenuMealViewModel @Inject constructor(useCases: MenuUseCases, changes: MenuChanges) : MenuBaseViewModel(useCases, changes) {
    private var date: String = ""
    private var mealWire: String = ""

    data class State(
        val context: MenuContext,
        val today: LocalDate,
        val menuId: String,
        val meal: MenuMeal,
        val recipeId: String,
        val shown: MenuMeal,
        val texts: Map<String, String>,
        val info: RecipeInfo? = null,
        val restrictions: List<MemberRestrictions> = emptyList(),
        /** What was typed for the flexible ingredients; the others show what the menu has. */
        val amountTexts: Map<AmountKey, String> = emptyMap(),
    ) {
        /** What the field of a member's amount shows. */
        fun amountText(ingredient: FlexibleIngredient, member: FlexibleAmount, us: Boolean): String =
            amountTexts[AmountKey(ingredient.foodId, member.memberId, us)] ?: MenuFormat.ingredientQuantity(member.amount, ingredient.liquid, us)

        /** The amount in g or mL, `null` when invalid. What was not typed keeps its exact amount: 46.25 g shows as 46 and still adds up as 46.25. */
        fun amountOf(ingredient: FlexibleIngredient, member: FlexibleAmount, us: Boolean): Double? {
            val text = amountText(ingredient, member, us)
            if (text == MenuFormat.ingredientQuantity(member.amount, ingredient.liquid, us)) return member.amount
            // The limit is what the service stores, in g or mL: 400 oz fits the field and does not fit it.
            return MenuRules.parseAmount(text)?.let { UnitConversion.toSi(it, MenuFormat.ingredientUnit(ingredient.liquid, us)) }?.takeIf { it <= MenuRules.AMOUNT_MAX }
        }

        private fun <T> amounts(block: (FlexibleIngredient, FlexibleAmount) -> T?): List<T> =
            shown.flexibleIngredients.flatMap { i -> i.members.mapNotNull { block(i, it) } }

        fun amountsInvalid(us: Boolean) = amounts { i, m -> m.takeIf { amountOf(i, m, us) == null } }.isNotEmpty()
        fun changedAmounts(us: Boolean) = amounts { i, m -> amountOf(i, m, us)?.takeIf { it != m.amount }?.let { AmountChange(m.memberId, i.foodId, it) } }

        val parsed: Map<String, Double?> get() = texts.mapValues { MenuRules.parseServing(it.value) }
        val invalid get() = parsed.values.any { it == null }
        val changed get() = recipeId != meal.recipeId || context.members.any { m -> parsed[m.memberId]?.let { it != MenuRules.servingOf(meal, m.memberId) } == true }
    }

    /** With the units, so what was typed in grams is never read as ounces when they change. */
    data class AmountKey(val foodId: String, val memberId: String, val us: Boolean)

    /** A recipe that needs a confirmation before it goes into the meal (RF-ALI-CARDAPIO-004 C03, RF-ALI-RESTRICAO-004 C04). */
    data class Confirm(val recipe: RecipeOption, val otherMeals: List<Meal>?, val conflicts: List<MenuRules.Conflict>)

    private val _state = MutableStateFlow<Load<State?>>(Load.Loading)

    /** Ready(null): the meal is not in the menu, the week is past or the user cannot edit. */
    val state: StateFlow<Load<State?>> = _state.asStateFlow()
    private val _recipes = MutableStateFlow<Load<List<RecipeOption>>>(Load.Loading)
    val recipes: StateFlow<Load<List<RecipeOption>>> = _recipes.asStateFlow()
    private val _confirm = MutableStateFlow<Confirm?>(null)
    val confirm: StateFlow<Confirm?> = _confirm.asStateFlow()

    /** Opens the meal of [date] (ISO) and [meal] (contract); the same slot again keeps what is being edited. */
    fun load(date: String, meal: String) {
        if (date == this.date && meal == mealWire && _state.value !is Load.Failed) return
        this.date = date
        mealWire = meal
        load()
    }

    fun retry() = load()

    private fun current() = (_state.value as? Load.Ready)?.value

    private fun load() {
        _state.value = Load.Loading
        viewModelScope.launch {
            val ctx = when (val r = useCases.context()) {
                is MfpResult.Success -> r.value ?: kotlin.run { _state.value = Load.Ready(null); return@launch }
                is MfpResult.Failure -> { _state.value = Load.Failed(r.error); return@launch }
            }
            val today = useCases.today()
            val day = runCatching { LocalDate.parse(date) }.getOrDefault(today)
            val slot = Meal.of(mealWire) ?: Meal.Lunch
            val menu = when (val r = useCases.week(ctx, day)) {
                is MfpResult.Success -> r.value
                is MfpResult.Failure -> { _state.value = Load.Failed(r.error); return@launch }
            }
            val meal = menu?.meals?.firstOrNull { it.date == day && it.meal == slot }
            if (menu == null || meal == null || !ctx.canEdit || MenuRules.isPastWeek(menu.weekStart, today)) {
                _state.value = Load.Ready(null)
                return@launch
            }
            val texts = ctx.members.associate { it.memberId to MenuFormat.servingText(MenuRules.servingOf(meal, it.memberId)) }
            _state.value = Load.Ready(State(ctx, today, menu.menuId, meal, meal.recipeId, meal, texts))
            val info = (useCases.dish(ctx, meal) as? MfpResult.Success)?.value
            val restrictions = useCases.restrictions(ctx)
            current()?.let { _state.value = Load.Ready(it.copy(info = info.takeIf { i -> i?.recipeId == it.recipeId } ?: it.info, restrictions = restrictions)) }
        }
    }

    fun setServing(memberId: String, text: String) {
        val s = current() ?: return
        _state.value = Load.Ready(s.copy(texts = s.texts + (memberId to text)))
    }

    fun setAmount(foodId: String, memberId: String, us: Boolean, text: String) {
        val s = current() ?: return
        _state.value = Load.Ready(s.copy(amountTexts = s.amountTexts + (AmountKey(foodId, memberId, us) to text)))
    }

    fun loadRecipes() {
        val s = current() ?: return
        if (_recipes.value is Load.Ready) return
        _recipes.value = Load.Loading
        viewModelScope.launch {
            _recipes.value = when (val r = useCases.recipes(s.context)) {
                is MfpResult.Success -> Load.Ready(r.value)
                is MfpResult.Failure -> Load.Failed(r.error)
            }
        }
    }

    /** A recipe of other meals or with a restriction of someone at the table asks first. */
    fun pick(recipe: RecipeOption) {
        val s = current() ?: return
        viewModelScope.launch {
            val info = (useCases.recipe(s.context, recipe.recipeId) as? MfpResult.Success)?.value
            val other = recipe.meals.takeIf { it.isNotEmpty() && s.meal.meal !in it }
            val conflicts = MenuRules.conflicts(info, s.restrictions, MenuFormat::restrictionFor)
            if (other != null || conflicts.isNotEmpty()) _confirm.value = Confirm(recipe, other, conflicts) else use(recipe, info)
        }
    }

    fun confirmPick() {
        val c = _confirm.value ?: return
        _confirm.value = null
        viewModelScope.launch {
            val s = current() ?: return@launch
            use(c.recipe, (useCases.recipe(s.context, c.recipe.recipeId) as? MfpResult.Success)?.value)
        }
    }

    fun cancelPick() {
        _confirm.value = null
    }

    private fun use(recipe: RecipeOption, info: RecipeInfo?) {
        val s = current() ?: return
        val shown = if (recipe.recipeId == s.meal.recipeId) s.meal else s.meal.copy(recipeId = recipe.recipeId, recipeName = recipe.name, perServing = s.meal.perServing.copy(kcal = recipe.kcal), serving = null, flexibleIngredients = emptyList())
        _state.value = Load.Ready(s.copy(recipeId = recipe.recipeId, shown = shown, info = info))
    }

    fun save() {
        val s = current() ?: return
        val us = UnitsInUse.current.food == UnitChoice.Food.Us
        if (s.invalid || s.amountsInvalid(us)) return
        val amounts = s.changedAmounts(us)
        // Nothing changed: saving just goes back, as the web.
        if (!s.changed && amounts.isEmpty()) {
            emit(MenuEffect.Back)
            return
        }
        run({ useCases.saveMeal(s.context, s.menuId, s.meal, s.recipeId, s.parsed.mapValues { it.value!! }, amounts) }) {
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

/** Today's and tomorrow's meals of the family menu (prototype Cardapio, state hoje; RF-ALI-CARDAPIO-011). An adult opens a meal to adjust it. */
@HiltViewModel
class MenuTodayViewModel @Inject constructor(useCases: MenuUseCases, changes: MenuChanges) : MenuBaseViewModel(useCases, changes) {
    data class Day(val date: LocalDate, val meals: List<MenuMeal>)
    data class State(val context: MenuContext, val today: Day, val tomorrow: Day, val draft: Boolean)

    private val _state = MutableStateFlow<Load<State>>(Load.Loading)
    val state: StateFlow<Load<State>> = _state.asStateFlow()

    init {
        load()
        reloadOnChanges { load() }
    }

    fun retry() = load()

    /** The screen is back in front: the day is read again, as in [MenuWeekViewModel.shown]. */
    fun shown() {
        if (_state.value is Load.Ready) load(keep = true)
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
            // Tomorrow may be in the next week's menu.
            val tomorrowWeek = if (MenuRules.mondayOf(tomorrow) == MenuRules.mondayOf(today)) thisWeek else (useCases.week(ctx, tomorrow) as? MfpResult.Success)?.value
            _state.value = Load.Ready(
                State(ctx, Day(today, MenuRules.mealsOf(thisWeek, today)), Day(tomorrow, MenuRules.mealsOf(tomorrowWeek, tomorrow)), thisWeek?.status == com.myfamilypal.feature.menu.domain.MenuStatus.Draft),
            )
        }
    }

    fun openWeek() = emit(MenuEffect.Navigate(MfpRoute.Menu))

    fun adjust(meal: MenuMeal) = emit(MenuEffect.Navigate(MfpRoute.MenuMeal(meal.date.toString(), meal.meal.wire)))
}
