package com.myfamilypal.feature.foods.adapters.inbound

import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.core.navigation.AppNotice
import com.myfamilypal.core.navigation.AppNotices
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.PickedFood
import com.myfamilypal.core.navigation.PickedFoods
import com.myfamilypal.feature.foods.domain.MenuWarning
import com.myfamilypal.feature.foods.application.DiaryUseCases
import com.myfamilypal.feature.foods.application.FoodsUseCases
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.BarcodeFormat
import com.myfamilypal.feature.foods.domain.BarcodeLookup
import com.myfamilypal.feature.foods.domain.Barcodes
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.ItemSource
import com.myfamilypal.feature.foods.domain.conflictOf
import com.myfamilypal.feature.foods.domain.none
import com.myfamilypal.feature.foods.domain.FoodDiary
import com.myfamilypal.feature.foods.domain.FoodSummary
import com.myfamilypal.feature.foods.domain.FoodsContext
import com.myfamilypal.feature.foods.domain.IngredientAmount
import com.myfamilypal.feature.foods.domain.ItemKind
import com.myfamilypal.feature.foods.domain.LogItem
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.QuickItem
import com.myfamilypal.feature.foods.domain.RecentAndFavorites
import com.myfamilypal.feature.foods.domain.RecipeHit
import dagger.hilt.android.lifecycle.HiltViewModel
import java.time.LocalDate
import javax.inject.Inject
import kotlinx.coroutines.CoroutineStart
import kotlinx.coroutines.Job
import kotlinx.coroutines.async
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

// Screen state of "Adicionar alimento" (prototype AdicionarAlimento): the meal, search, recents, favorites, the items
// chosen to log at once, "Quanto?" of one item and quick calories.

/** An item on its way to the diary: what LogFood receives plus what the list shows. */
data class Chosen(
    val kind: ItemKind,
    val id: String,
    val name: String,
    /** Values of one unit of the measure (per `quantity` = 1). */
    val unitValues: Macros,
    val quantity: Double,
    val measureId: String? = null,
    val measureName: String? = null,
    /** Allergens of a recipe (a food's come from GetFood in "Quanto?"). */
    val allergens: List<String> = emptyList(),
    /** Servings a recipe yields, for its line in "Quanto?" ("rende 4 porções"). */
    val servings: Int? = null,
    /** For the line of the "Escolhidos" tab, as the web: seal, base amount of one unit of the measure, fiber of one unit. */
    val verified: Boolean = false,
    val unitBase: Double? = null,
    val liquid: Boolean = false,
    val unitFiber: Double? = null,
    /** The ingredients changed or taken out in "Quanto?", for this quantity (RN-ALI-DIARIO-022). */
    val ingredientAmounts: List<IngredientAmount> = emptyList(),
) {
    val key get() = "${kind.wire}#$id"
    val values get() = scale(unitValues, quantity)

    fun toLogItem(): LogItem = if (kind == ItemKind.Food) LogItem.Food(id, measureId, quantity, ingredientAmounts) else LogItem.Recipe(id, quantity, ingredientAmounts)

    companion object {
        fun scale(m: Macros, k: Double) = Macros(m.kcal * k, m.proteinG * k, m.carbsG * k, m.fatG * k)
        private fun per(m: Macros, q: Double) = scale(m, if (q > 0) 1 / q else 1.0)

        fun of(item: QuickItem): Chosen {
            val q = item.lastQuantity ?: 1.0
            return Chosen(
                item.itemKind, item.itemId, item.name, per(item.values, q), q, item.lastMeasureId, item.measureName,
                verified = item.verified, unitBase = item.baseAmount?.div(q), liquid = item.liquid, unitFiber = item.nutrients["fiber"]?.div(q),
            )
        }

        /** A recipe is chosen with 1 serving (RF-ALI-DIARIO-005 C02). */
        fun of(item: RecipeHit) = Chosen(ItemKind.Recipe, item.recipeId, item.name, item.perServing, 1.0, measureName = "serving", allergens = item.allergens, servings = item.servings)

        /** A product found by its code: per 100 g (or mL), the values of the label (RF-ALI-ALIMENTO-002 C01). */
        fun per100(food: FoodDetail): Chosen {
            val universal = if (food.liquid) "milliliter" else "gram"
            return Chosen(ItemKind.Food, food.foodId, food.name, scale(food.per100, 0.01), 100.0, universal, universal, food.allergens)
        }

        fun of(item: FoodSummary): Chosen {
            if (item.defaultMeasure != null) {
                val q = item.defaultQuantity ?: 1.0
                return Chosen(
                    ItemKind.Food, item.foodId, item.name, per(item.perDefault, q), q, measureName = item.defaultMeasure,
                    verified = item.verified, unitBase = item.baseAmount / q, liquid = item.liquid, unitFiber = item.nutrients["fiber"]?.div(q),
                )
            }
            // No measure: grams (or milliliters) of the base amount.
            val universal = if (item.liquid) "milliliter" else "gram"
            return Chosen(
                ItemKind.Food, item.foodId, item.name, per(item.perDefault, item.baseAmount), item.baseAmount, universal, universal,
                verified = item.verified, liquid = item.liquid, unitFiber = item.nutrients["fiber"]?.div(item.baseAmount),
            )
        }
    }
}

/** The barcode reader inside "Adicionar alimento" (RF-ALI-DIARIO-004, RF-ALI-ALIMENTO-002, -008; prototype states
 * `leitor`, `digitarCodigo` and `naoEncontrado`). */
/** What the reader's screens do, shared by "Adicionar alimento" and the food list's "Ler código de barras". */
interface BarcodeScanner {
    fun scanned(raw: String, format: BarcodeFormat)
    fun typeCode()
    fun setCode(text: String)
    fun closeScanner()
}

/** How a "Registrar" ends. */
private sealed interface Outcome {
    data class Logged(val items: List<Chosen>) : Outcome

    /** Something the member avoids: nothing was logged, and the person answers first. */
    data class Asking(val items: List<Chosen>, val warning: RestrictionWarning) : Outcome
    data class Failed(val error: ActionError) : Outcome

    /** There was nothing left to log: the quantity was cleared, or the items taken out. */
    data object Nothing : Outcome
}

/**
 * A "Registrar", with the meal, the day and the person of the tap. It goes on by itself when the person leaves the screen
 * (RN-ALI-DIARIO-024): [left] says so, and then [items] no longer changes.
 */
private class Registration(val at: AddFoodViewModel.State, val single: Boolean, var items: () -> List<Chosen>) {
    var left = false

    /** The reads are over and the command was sent: it can no longer be taken back. */
    var sending = false
    var work: Job? = null

    /** Who waits for it on the screen. */
    var waiting: Job? = null

    /** What left "Escolhidos" because it was on its way, to come back when it is not logged. */
    var takenOut: List<Chosen> = emptyList()
}

sealed interface Scan {
    /** The camera (or, without access, the explanation and the alternatives). */
    data object Camera : Scan

    /** "Digitar o código": [tried] shows the format error after "Buscar" (RF-ALI-ALIMENTO-002 C04). */
    data class Typing(val text: String = "", val tried: Boolean = false) : Scan {
        val code get() = Barcodes.typed(text)
    }

    /** No food with the code: adults register it with the code filled in, dependents are told why not (C04, C05). */
    data class NotFound(val code: String, val canCreate: Boolean) : Scan
}

/** RN-ALI-CARDAPIO-026: items in a meal of the menu. */
private const val MENU_ITEMS_MAX = 10

/** RF-ALI-DIARIO-003, -004, -005, -007, -009, -011 C01, -014 C05, -017; RF-ALI-CARDAPIO-021 for a meal of the menu. */
@HiltViewModel
class AddFoodViewModel @Inject constructor(private val diary: DiaryUseCases, useCases: FoodsUseCases, changes: FoodsChanges, private val pickedFoods: PickedFoods, private val notices: AppNotices) : FoodsBaseViewModel(useCases, changes), BarcodeScanner {
    enum class Tab { Recent, Favorites, Chosen }

    data class Search(val foods: List<FoodSummary>, val recipes: List<RecipeHit>)

    /**
     * The search for a meal of the menu (RN-ALI-CARDAPIO-027): [room] items still fit, and [swap] is the item one of them
     * takes the place of. [everyone]: what each person who eats avoids, the ones who were read.
     */
    data class ForMenu(val room: Int, val swap: String?, val everyone: Map<String, DietaryRestrictions> = emptyMap())

    data class State(
        val context: FoodsContext,
        val memberId: String,
        val date: LocalDate,
        val meal: Meal,
        /** The day being logged; none for a meal of the menu. */
        val diary: FoodDiary?,
        val quick: RecentAndFavorites = RecentAndFavorites(emptyList(), emptyList()),
        /** The diet and the allergens the member avoids, with the restrictions that say why; null until they are read. */
        val avoids: DietaryRestrictions? = null,
        val text: String = "",
        val search: Load<Search>? = null,
        val tab: Tab = Tab.Recent,
        val chosen: List<Chosen> = emptyList(),
        val scan: Scan? = null,
        /** The food found by a code and the code, for "Produto encontrado · código …" in "Quanto?". */
        val found: Pair<String, String>? = null,
        val menu: ForMenu? = null,
    ) {
        val searching get() = FoodsUseCases.searchText(text).isNotEmpty()
        val memberName get() = context.members.firstOrNull { it.memberId == memberId }?.displayName ?: context.memberNames[memberId].orEmpty()
        fun isChosen(key: String) = chosen.any { it.key == key }

        /** The meal of the menu has no room for one more (RN-ALI-CARDAPIO-026); a swap changes the one picked. */
        val full get() = menu != null && menu.swap == null && chosen.size >= menu.room

        /** The chosen items with [c], in its place or as a new one; a swap keeps only one. */
        fun with(c: Chosen) = when {
            isChosen(c.key) -> chosen.map { if (it.key == c.key) c else it }
            menu?.swap != null -> listOf(c)
            else -> chosen + c
        }
        fun current(c: Chosen) = chosen.firstOrNull { it.key == c.key } ?: c
        fun isFavorite(key: String) = quick.favorites.any { "${it.itemKind.wire}#${it.itemId}" == key }
    }

    private val _state = MutableStateFlow<Load<State>>(Load.Loading)
    val state: StateFlow<Load<State>> = _state.asStateFlow()
    private val _detailFood = MutableStateFlow<FoodDetail?>(null)

    /** The food of "Quanto?", for its measures and allergens. */
    val detailFood: StateFlow<FoodDetail?> = _detailFood.asStateFlow()
    private val _detailRecipe = MutableStateFlow<RecipeHit?>(null)

    /** The recipe of "Quanto?", with the ingredients and allergens, which the lists do not bring (RF-ALI-DIARIO-019 C02). */
    val detailRecipe: StateFlow<RecipeHit?> = _detailRecipe.asStateFlow()
    private val _asking = MutableStateFlow<Chosen?>(null)

    /** The item with something the member avoids, waiting for "Registrar" to be confirmed (RN-ALI-DIARIO-012). */
    val asking: StateFlow<Chosen?> = _asking.asStateFlow()
    private val _askingList = MutableStateFlow<Pair<List<Chosen>, RestrictionWarning>?>(null)

    /** "Registrar N itens" with something the member avoids: what will be logged and the one warning about it (RN-ALI-DIARIO-012). */
    val askingList: StateFlow<Pair<List<Chosen>, RestrictionWarning>?> = _askingList.asStateFlow()
    private val _askingMenu = MutableStateFlow<Pair<List<Chosen>, MenuWarning>?>(null)

    /** What goes into the meal of the menu and the one warning about it, waiting for "Usar mesmo assim" (RF-ALI-CARDAPIO-021 C07). */
    val askingMenu: StateFlow<Pair<List<Chosen>, MenuWarning>?> = _askingMenu.asStateFlow()
    private val _logs = MutableStateFlow(0)

    /** Counts the registrations, so "Quanto?" and "Calorias rápidas" close after one. */
    val logs: StateFlow<Int> = _logs.asStateFlow()
    private val _opening = MutableStateFlow<Chosen?>(null)

    /** "Quanto?" to open on arrival: the recipe of "Registrar no diário" with 1 serving (RF-ALI-RECEITA-002). */
    val opening: StateFlow<Chosen?> = _opening.asStateFlow()
    private var asked: Triple<String, String, String>? = null
    private var askedMenu: ForMenu? = null
    private var recipeAsked: String? = null

    /** Counts what "Quanto?" opened and closed: details asked for another item are late. */
    private var opened = 0

    fun openRecipe(recipeId: String?) {
        if (recipeId.isNullOrEmpty() || recipeAsked == recipeId) return
        recipeAsked = recipeId
        viewModelScope.launch {
            val ctx = (useCases.context() as? MfpResult.Success)?.value ?: return@launch
            (diary.gateway.getRecipe(ctx.familyId, recipeId) as? MfpResult.Success)?.value?.let {
                opened++
                _detailRecipe.value = it
                _opening.value = Chosen.of(it)
            }
        }
    }

    fun takeOpening(): Chosen? = _opening.value.also { _opening.value = null }

    init {
        // Back from "Cadastrar com este código": the new food opens in "Quanto?" for the meal (RF-ALI-DIARIO-004 C04).
        viewModelScope.launch {
            changes.notice.collect { n ->
                val pending = (current()?.scan as? Scan.NotFound)?.code
                if (n is FoodsNotice.CreatedWithCode && n.barcode == pending) {
                    changes.take()
                    lookup(n.barcode, retries = 3)
                }
            }
        }
    }

    /** Counts the steps of the reader opened and closed: an answer asked in an earlier one is late. */
    private var step = 0

    private var seen = false
    private var rereadJob: Job? = null

    /**
     * The screen came back, from "Cadastrar" for example: the typed search is read again, now and after ~1 s (eventual
     * consistency), so the new item is on the list (RF-ALI-DIARIO-003 C04).
     */
    fun shown() {
        onScreen = true
        if (!seen) {
            seen = true
            return
        }
        rereadJob?.cancel()
        rereadJob = viewModelScope.launch {
            reread()
            delay(1_000)
            reread()
        }
    }

    /** Same search again with the results kept on screen; a failure leaves them as they are. */
    private suspend fun reread() {
        val s = current()?.takeIf { it.searching } ?: return
        val foods = useCases.search(s.context, s.text, null) as? MfpResult.Success ?: return
        val recipes = diary.gateway.searchRecipes(s.context.familyId, FoodsUseCases.searchText(s.text)) as? MfpResult.Success
        update { if (it.text == s.text) it.copy(search = Load.Ready(Search(foods.value.items, recipes?.value.orEmpty()))) else it }
    }

    /** "Alimento salvo." of a food created from here; the other notices belong to the diary. */
    fun takeNotice(): FoodsNotice? = if (changes.notice.value == FoodsNotice.Saved) changes.take() else null

    fun openScanner() {
        leave()
        step++
        clearError()
        update { it.copy(scan = Scan.Camera) }
    }

    override fun typeCode() {
        step++
        clearError()
        update { it.copy(scan = Scan.Typing()) }
    }

    override fun setCode(text: String) = update { it.copy(scan = Scan.Typing(text, (it.scan as? Scan.Typing)?.tried == true)) }

    override fun closeScanner() {
        step++
        clearError()
        update { it.copy(scan = null) }
    }

    /** "Buscar" of "Digitar o código": the same search as the camera's (RF-ALI-DIARIO-004 C03). */
    fun searchTyped() {
        val typing = current()?.scan as? Scan.Typing ?: return
        val code = typing.code ?: return update { it.copy(scan = typing.copy(tried = true)) }
        lookup(code)
    }

    /** A code read by the camera; misreads (check digit) are ignored and the camera keeps reading. */
    override fun scanned(raw: String, format: BarcodeFormat) {
        if (current()?.scan != Scan.Camera || busy.value) return
        Barcodes.scanned(raw, format)?.let { lookup(it) }
    }

    private fun lookup(code: String, retries: Int = 0) {
        val s = current() ?: return
        val asked = step
        // "Voltar" before the answer: the step it belongs to is gone, even if the same one was opened again.
        // The product is read in the same run, so the camera does not search the code again meanwhile.
        run({ lookupWithFood(s.context, code) }, handled = { step != asked }) { (r, food) ->
            if (step != asked) return@run
            when {
                food != null -> {
                    opened++
                    _detailFood.value = food
                    update { it.copy(scan = null, found = food.foodId to code) }
                    _opening.value = Chosen.per100(food)
                }
                // The new food may take a moment to reach the query side (eventual consistency).
                retries > 0 -> viewModelScope.launch {
                    delay(700)
                    if (step == asked) lookup(code, retries - 1)
                }
                else -> update { it.copy(scan = Scan.NotFound(code, r.canCreate)) }
            }
        }
    }

    /** The answer for a code and, when there is a product, its detail for "Quanto?". */
    private suspend fun lookupWithFood(context: FoodsContext, code: String): MfpResult<Pair<BarcodeLookup, FoodDetail?>> {
        val r = when (val answer = diary.gateway.lookupFoodByBarcode(context.familyId, code)) {
            is MfpResult.Failure -> return answer
            is MfpResult.Success -> answer.value
        }
        val foodId = r.foodId ?: return MfpResult.Success(r to null)
        return when (val food = useCases.food(context, foodId)) {
            is MfpResult.Failure -> food
            is MfpResult.Success -> MfpResult.Success(r to food.value)
        }
    }

    private var searchJob: Job? = null

    fun load(memberId: String, date: String, meal: String) {
        if (asked == Triple(memberId, date, meal)) return
        asked = Triple(memberId, date, meal)
        _state.value = Load.Loading
        viewModelScope.launch {
            val r = useCases.context()
            if (r is MfpResult.Failure) {
                _state.value = Load.Failed(r.error)
                return@launch
            }
            val ctx = (r as MfpResult.Success).value
            val member = when (val m = diary.memberOf(ctx, memberId)) {
                is MfpResult.Failure -> {
                    _state.value = Load.Failed(m.error)
                    return@launch
                }
                is MfpResult.Success -> m.value
            }
            if (diary.left(ctx, memberId, member)) {
                // They left the family: the food would be logged to the user, and this screen does not say whose it is (DIV-2148).
                emit(FoodsEffect.Back)
                return@launch
            }
            val day = runCatching { LocalDate.parse(date) }.getOrDefault(diary.today())
            when (val d = diary.day(ctx, member, day)) {
                is MfpResult.Failure -> _state.value = Load.Failed(d.error)
                is MfpResult.Success -> {
                    _state.value = Load.Ready(State(ctx, member, day, Meal.of(meal) ?: Meal.ofHour(diary.now(), day), d.value))
                    refreshQuick()
                    readAvoids(ctx.familyId, member)
                }
            }
        }
    }

    /**
     * The same search for a meal of the menu: there is no diary to read, and only who plans the menu picks foods for it. An
     * address that is not of a meal goes back too.
     */
    fun loadForMenu(date: String, meal: String, room: Int, swap: String?) {
        val menu = ForMenu(if (room in 1..MENU_ITEMS_MAX) room else MENU_ITEMS_MAX, swap)
        if (asked == Triple("", date, meal) && askedMenu == menu) return
        asked = Triple("", date, meal)
        askedMenu = menu
        _state.value = Load.Loading
        viewModelScope.launch {
            val day = runCatching { LocalDate.parse(date) }.getOrNull()
            val of = Meal.of(meal)
            when (val r = useCases.context()) {
                is MfpResult.Failure -> _state.value = Load.Failed(r.error)
                is MfpResult.Success -> if (day == null || of == null || !r.value.canEdit) {
                    emit(FoodsEffect.Back)
                } else {
                    _state.value = Load.Ready(State(r.value, r.value.memberId, day, of, diary = null, menu = menu))
                    refreshQuick()
                    readEveryone()
                }
            }
        }
    }

    /** What the family avoids, the members not read yet; who fails again stays out. */
    private suspend fun readEveryone(): Map<String, DietaryRestrictions> {
        val s = current() ?: return emptyMap()
        val read = diary.everyone(s.context, s.menu?.everyone.orEmpty())
        update { it.copy(menu = it.menu?.copy(everyone = it.menu.everyone + read)) }
        return read
    }

    fun retry() {
        val a = asked ?: return
        asked = null
        askedMenu?.let { loadForMenu(a.second, a.third, it.room, it.swap) } ?: load(a.first, a.second, a.third)
    }

    private fun current() = (state.value as? Load.Ready)?.value
    private fun update(f: (State) -> State) = _state.update { s -> if (s is Load.Ready) Load.Ready(f(s.value)) else s }

    private fun refreshQuick() {
        val s = current() ?: return
        viewModelScope.launch { (diary.favorites(s.context, s.memberId) as? MfpResult.Success)?.value?.let { q -> update { it.copy(quick = q) } } }
    }

    fun setMeal(meal: Meal) {
        giveUp()
        update { it.copy(meal = meal) }
    }

    fun setTab(tab: Tab) = update { it.copy(tab = tab, text = "", search = null) }

    /** RF-ALI-DIARIO-003: foods and family recipes, after 300 ms (2 characters or more). */
    fun setText(text: String) {
        val s = current() ?: return
        val needle = FoodsUseCases.searchText(text)
        update { it.copy(text = text, search = if (needle.isEmpty()) null else it.search?.takeIf { found -> found !is Load.Failed } ?: Load.Loading) }
        searchJob?.cancel()
        if (needle.isEmpty()) return
        searchJob = viewModelScope.launch {
            delay(300)
            val foods = useCases.search(s.context, text, null)
            val recipes = diary.gateway.searchRecipes(s.context.familyId, needle)
            update {
                it.copy(
                    search = when (foods) {
                        is MfpResult.Failure -> Load.Failed(foods.error)
                        is MfpResult.Success -> Load.Ready(Search(foods.value.items, (recipes as? MfpResult.Success)?.value.orEmpty()))
                    },
                )
            }
        }
    }

    /** "+" adds the item to the chosen ones; on a chosen one it takes it out (RF-ALI-DIARIO-017). */
    fun toggle(c: Chosen) {
        changing()
        update { s ->
            when {
                s.isChosen(c.key) -> s.copy(chosen = s.chosen.filterNot { it.key == c.key })
                s.full -> s
                else -> s.copy(chosen = s.with(c))
            }
        }
    }

    /** "Escolher" of "Quanto?": adds or replaces with the quantity and measure chosen; a "Registrar" still reading is taken back. */
    fun choose(c: Chosen) {
        giveUp()
        update { it.copy(chosen = it.with(c)) }
    }

    /** The question on its way was about the items as they were (the diary's asks about them as they are at the end). */
    private fun changing() {
        if (current()?.menu != null) giveUp()
    }

    fun openDetail(c: Chosen) {
        leave()
        opened++
        _detailFood.value = null
        _detailRecipe.value = null
        _asking.value = null
        clearError()
        val s = current() ?: return
        viewModelScope.launch { readAllergens(s, c) }
    }

    fun closeDetail() {
        leave()
        opened++
        _asking.value = null
        clearError()
    }

    /** What the member avoids, kept for the screen; a failure leaves it unread. */
    private suspend fun readAvoids(familyId: String, memberId: String): MfpResult<DietaryRestrictions> =
        diary.gateway.getDietaryRestrictions(familyId, memberId).map { r ->
            update { it.copy(avoids = r) }
            r
        }

    /** What the item has, allergens and the diets it does not fit, from its detail, kept for "Quanto?" unless it already shows another one. */
    private suspend fun readAllergens(s: State, c: Chosen, asked: Int = opened): MfpResult<Pair<List<String>, List<String>>> {
        return if (c.kind == ItemKind.Food) {
            useCases.food(s.context, c.id).map { food ->
                if (asked == opened) _detailFood.value = food
                food.allergens to food.notForDiets
            }
        } else {
            diary.gateway.getRecipe(s.context.familyId, c.id).map { recipe ->
                if (asked == opened) _detailRecipe.value = recipe
                recipe.allergens to recipe.notForDiets
            }
        }
    }

    private fun allergensRead(c: Chosen): Pair<List<String>, List<String>>? =
        if (c.kind == ItemKind.Food) {
            _detailFood.value?.takeIf { it.foodId == c.id }?.let { it.allergens to it.notForDiets }
        } else {
            _detailRecipe.value?.takeIf { it.recipeId == c.id }?.let { it.allergens to it.notForDiets }
        }

    private var registration: Registration? = null

    /** The ones that go on after their screen was left. */
    private val behind = mutableListOf<Registration>()

    /** False once the person went to another screen of the app, until this one comes back. */
    private var onScreen = true

    /** Starts [block] where it survives the screen; the screen waits for it while it is open. */
    private fun start(r: Registration, block: suspend (Registration) -> Outcome) {
        r.waiting = run({
            val work = changes.beyondScreens.async(start = CoroutineStart.LAZY) { block(r).also { settle(r, it) } }
            r.work = work
            registration = r
            work.await()
            MfpResult.Success(Unit)
        }) {}
    }

    private fun settle(r: Registration, end: Outcome) {
        if (registration === r) registration = null
        if (r.left) return settleBehind(r, end)
        when (end) {
            is Outcome.Logged -> done(r.at, end.items.size, end.items.singleOrNull()?.name, end.items)
            is Outcome.Asking -> if (r.single) _asking.value = end.items.single() else _askingList.value = end.items to end.warning
            is Outcome.Failed -> fail(end.error)
            Outcome.Nothing -> Unit
        }
    }

    /** The person left: the message goes to the screen they are on, and no question opens over it (RF-ALI-DIARIO-021). */
    private fun settleBehind(r: Registration, end: Outcome) {
        behind -= r
        if (end is Outcome.Logged) {
            counted(r.at)
            return say(FoodsNotice.Logged(end.items.size, end.items.singleOrNull()?.name, r.at.meal), r.at)
        }
        update { s -> s.copy(chosen = s.chosen + r.takenOut.filterNot { s.isChosen(it.key) }) }
        val items = r.items()
        say(FoodsNotice.NotLogged(items.size, items.singleOrNull()?.name, restriction = end is Outcome.Asking))
    }

    /** [of] the day of what was logged, for "Ver diário". */
    private fun say(notice: FoodsNotice, of: State? = null) {
        val logged = of?.let { FoodsEffect.Logged(notice, diaryOf(it)) { changes.viewDay(it.memberId, it.date) } }
        if (onScreen) return emit(logged ?: FoodsEffect.Snackbar(notice))
        notices.show(AppNotice({ noticeText(it, notice) }, logged?.let { l ->
            AppNotice.Action({ it.getString(R.string.add_food_view_diary) }) { navigator ->
                l.onView()
                navigator.navigate(l.diary)
            }
        }))
    }

    /**
     * The person went to another screen after "Registrar": it goes on by itself, with what was asked (RN-ALI-DIARIO-024).
     * Until the answer, the items are out of "Escolhidos", not to be logged again nor discarded. The search for a meal of the
     * menu logs nothing: its question is taken back.
     */
    fun leave() {
        super.giveUp()
        val r = registration ?: return
        registration = null
        val items = r.items()
        // The quantity was cleared, or the items taken out, while it waited.
        if (items.isEmpty() && !r.sending) {
            r.work?.cancel()
            return
        }
        r.left = true
        r.items = { items }
        val out = current()?.chosen.orEmpty().filter { c -> items.any { it.key == c.key } }
        update { it.copy(chosen = it.chosen - out.toSet()) }
        r.takenOut = out
        behind += r
        r.waiting?.cancel()
    }

    /** The screen is the open one, also after a gesture to leave it that was given up. */
    fun inFront() {
        onScreen = true
    }

    /** Another screen of the app is open now, over this one or in its place. */
    fun leftScreen() {
        onScreen = false
        leave()
    }

    override fun onCleared() = leftScreen()

    /** What changes the answer takes the question back; what was already sent goes on. */
    override fun giveUp() {
        super.giveUp()
        val r = registration?.takeUnless { it.sending } ?: return
        registration = null
        r.work?.cancel()
    }

    /** The restrictions of the member: the ones of the screen, or read now. */
    private suspend fun avoidsFor(s: State): MfpResult<DietaryRestrictions> = s.avoids?.let { MfpResult.Success(it) } ?: readAvoids(s.context.familyId, s.memberId)

    private suspend fun send(r: Registration, items: List<Chosen>): Outcome {
        r.items = { items }
        r.sending = true
        return when (val sent = diary.log(r.at.context, r.at.memberId, r.at.date, r.at.meal, items.map { it.toLogItem() })) {
            is MfpResult.Success -> Outcome.Logged(items)
            is MfpResult.Failure -> Outcome.Failed(sent.error.toAction())
        }
    }

    /**
     * "Registrar" of "Quanto?": asks first when the item has something the member avoids. What was not read yet is read
     * now, and without an answer nothing is logged: the person sees the error and tries again (DIV-2471). The quantity may
     * change while it waits: what counts is what [latest] says at the end, and null, a quantity that cannot be read, logs
     * nothing. Who leaves "Quanto?" meanwhile asked for what was there on the tap.
     */
    fun register(c: Chosen, latest: () -> Chosen? = { c }) {
        val s = current() ?: return
        val asked = opened
        start(Registration(s, single = true) { listOfNotNull(c.takeIf { latest() != null }) }) { r ->
            val avoids = when (val read = avoidsFor(s)) {
                is MfpResult.Failure -> return@start Outcome.Failed(read.error.toAction())
                is MfpResult.Success -> read.value
            }
            val (allergens, notForDiets) = when {
                avoids.none -> emptyList<String>() to emptyList()
                else -> allergensRead(c) ?: when (val read = readAllergens(s, c, asked)) {
                    is MfpResult.Failure -> return@start Outcome.Failed(read.error.toAction())
                    is MfpResult.Success -> read.value
                }
            }
            val now = (if (r.left) r.items().single() else latest()) ?: return@start Outcome.Nothing
            val conflict = avoids.conflictOf(now.name, allergens, notForDiets) ?: return@start send(r, listOf(now))
            Outcome.Asking(listOf(now), RestrictionWarning(avoids, listOf(conflict), 1))
        }
    }

    fun cancelRegister() {
        _asking.value = null
    }

    /** RF-ALI-DIARIO-009 C01: the heart of "Quanto?". */
    fun setFavorite(c: Chosen, favorite: Boolean) {
        val s = current() ?: return
        run({ diary.gateway.setFavoriteItem(s.context.familyId, s.memberId, c.kind, c.id, favorite) }) {
            changes.changed()
            refreshQuick()
        }
    }

    /**
     * "Registrar N itens": one warning with every item that has something the member avoids, before anything is logged
     * (RN-ALI-DIARIO-012). When the restrictions or an item cannot be read, nothing is logged and the error shows. An item
     * chosen or taken out with its button while it waits counts as it is at the end; changing the meal gives up, and going to
     * another screen leaves it to end by itself.
     */
    fun registerChosen() {
        val s = current() ?: return
        start(Registration(s, single = false) { current()?.chosen.orEmpty() }) { r ->
            val avoids = when (val read = avoidsFor(s)) {
                is MfpResult.Failure -> return@start Outcome.Failed(read.error.toAction())
                is MfpResult.Success -> read.value
            }
            when (val read = diary.conflicts(s.context, avoids, { r.items() }) { ItemSource(it.kind, it.id, it.name) }) {
                is MfpResult.Failure -> Outcome.Failed(read.error.toAction())
                is MfpResult.Success -> {
                    val (items, conflicts) = read.value
                    when {
                        items.isEmpty() -> Outcome.Nothing
                        conflicts.isNotEmpty() -> Outcome.Asking(items, RestrictionWarning(avoids, conflicts, items.size))
                        else -> send(r, items)
                    }
                }
            }
        }
    }

    /** "Cancelar": nothing is logged and the chosen items stay as they were (RF-ALI-DIARIO-017 C04). */
    fun cancelChosen() {
        _askingList.value = null
    }

    /** "Adicionar N itens": the chosen ones go to the meal of the menu. */
    fun useChosen() = offer(current()?.chosen.orEmpty()) { it }

    /** "Adicionar ao almoço" of "Quanto?": [c] goes with the ones already chosen, with the quantity typed by the end of the wait. */
    fun useWithChosen(c: Chosen, latest: () -> Chosen? = { c }) {
        val s = current() ?: return
        offer(s.with(c)) { latest()?.let(s::with).orEmpty() }
    }

    /** One question with every item that may not suit someone, or whose restrictions could not be read; without any, they just go. */
    private fun offer(items: List<Chosen>, atTheEnd: (List<Chosen>) -> List<Chosen>) {
        val s = current() ?: return
        if (items.isEmpty()) return
        runReading({ diary.menuWarning(s.context, s.meal, readEveryone(), items.map { ItemSource(it.kind, it.id, it.name) }) }) { warning ->
            val now = atTheEnd(items)
            when {
                now.isEmpty() -> Unit
                warning.needed -> _askingMenu.value = now to warning
                else -> use(now)
            }
        }
    }

    fun cancelUse() {
        _askingMenu.value = null
    }

    /** The items wait for the screen of the menu that opened this one, which comes back. */
    fun use(items: List<Chosen>) {
        val s = current() ?: return
        _askingMenu.value = null
        val foods = items.map { PickedFood(it.kind == ItemKind.Food, it.id, it.measureId.takeIf { _ -> it.kind == ItemKind.Food }, it.quantity, it.name) }
        pickedFoods.give(PickedFoods.Picked(s.date.toString(), s.meal.wire, foods, s.menu?.swap))
        emit(FoodsEffect.Back)
    }

    /** CMD-LogFood with the items, after the warning; the snackbar says what was logged. */
    fun log(items: List<Chosen>) {
        val s = current() ?: return
        _asking.value = null
        _askingList.value = null
        start(Registration(s, single = items.size == 1) { items }) { send(it, items) }
    }

    /** RF-ALI-DIARIO-007: quick calories (description optional). */
    fun logQuick(item: LogItem.Quick, defaultName: String) {
        val s = current() ?: return
        run({ diary.log(s.context, s.memberId, s.date, s.meal, listOf(item)) }) { done(s, 1, item.name ?: defaultName) }
    }

    /**
     * The person stays here to add more (prototype AdicionarAlimento `registrado`, as the web): the logged items leave the
     * chosen ones, the day's summary counts them and the snackbar's "Ver diário" opens the diary of that day, also when the
     * person came from a recipe.
     */
    private fun done(s: State, count: Int, name: String?, logged: List<Chosen> = emptyList()) {
        _logs.value++
        // Logged on its own meanwhile: it does not come back with the others.
        behind.forEach { r -> r.takenOut = r.takenOut.filterNot { c -> logged.any { it.key == c.key } } }
        update { it.copy(chosen = it.chosen.filterNot { c -> logged.any { l -> l.key == c.key } }, tab = Tab.Recent, text = "", search = null) }
        counted(s)
        say(FoodsNotice.Logged(count, name, s.meal), s)
    }

    /** What was logged in the day of [s] shows here and in the other screens. */
    private fun counted(s: State) {
        changes.changed()
        viewModelScope.launch { (diary.day(s.context, s.memberId, s.date) as? MfpResult.Success)?.value?.let { d -> update { it.copy(diary = d) } } }
        refreshQuick()
    }

    /** The user's own day is the section's root route, so the diary already open keeps its place. */
    private fun diaryOf(s: State) = MfpRoute.Diary(s.memberId.takeIf { it != s.context.memberId }, s.date.takeIf { it != diary.today() }?.toString())
}
