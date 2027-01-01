package com.myfamilypal.feature.foods.adapters.inbound

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Icon
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.retain.retain
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpActionDock
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpFilterChip
import com.myfamilypal.core.designsystem.components.MfpFoodBadge
import com.myfamilypal.core.designsystem.components.MfpFoodBadgeKind
import com.myfamilypal.core.designsystem.components.MfpFoodItem
import com.myfamilypal.core.designsystem.components.MfpFoodMacro
import com.myfamilypal.core.designsystem.components.MfpGlyphs
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpIconButtonStyle
import com.myfamilypal.core.designsystem.components.MfpList
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpMacro
import com.myfamilypal.core.designsystem.components.MfpMacroSplit
import com.myfamilypal.core.designsystem.components.MfpMacroSplitRow
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpNutritionFacts
import com.myfamilypal.core.designsystem.components.MfpShortFieldRow
import com.myfamilypal.core.designsystem.components.MfpScannerFrame
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.components.MfpTabs
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.mfpCompactWindow
import com.myfamilypal.core.designsystem.components.mfpShowAtEach
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.FoodUnits
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import com.myfamilypal.feature.foods.domain.conflictOf
import com.myfamilypal.feature.foods.domain.Dish
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodDiary
import com.myfamilypal.feature.foods.domain.FoodRules
import com.myfamilypal.feature.foods.domain.FoodSource
import com.myfamilypal.feature.foods.domain.ItemKind
import com.myfamilypal.feature.foods.domain.LogItem
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.QuickItem
import com.myfamilypal.feature.foods.domain.RecipeHit
import kotlinx.coroutines.launch

/** Adicionar alimento (RF-ALI-DIARIO-003, -005, -007, -009, -014 C05, -017): prototype AdicionarAlimento. */
@Composable
fun AddFoodRoute(memberId: String, date: String, meal: String, recipeId: String? = null, viewModel: AddFoodViewModel = hiltViewModel()) {
    LaunchedEffect(memberId, date, meal) { viewModel.load(memberId, date, meal) }
    LaunchedEffect(recipeId) { viewModel.openRecipe(recipeId) }
    AddFoodContentOf(viewModel)
}

/**
 * The same search for a meal of the menu (RF-ALI-CARDAPIO-021, prototype AdicionarAlimento `cardapio*`): what is picked goes
 * back to the screen of the menu that asked for it, and nothing is logged.
 */
@Composable
fun MenuFoodSearchRoute(date: String, meal: String, room: Int, swap: String? = null, viewModel: AddFoodViewModel = hiltViewModel()) {
    LaunchedEffect(date, meal, room, swap) { viewModel.loadForMenu(date, meal, room, swap) }
    AddFoodContentOf(viewModel)
}

@Composable
private fun AddFoodContentOf(viewModel: AddFoodViewModel) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()
    val detailFood by viewModel.detailFood.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(viewModel.effects, snackbar)
    LeavingScreen(viewModel)
    ShowNotice(viewModel::takeNotice, snackbar)
    AddFoodScreen(state, busy, error, detailFood, snackbar, viewModel)
}

/**
 * Tells [viewModel] when the person goes to another screen of the app: as the change starts, and not when this one is gone, at
 * the end of its animation, or an answer in between would speak on a screen that is going away. Turning the device, or leaving
 * the app, pauses the activity as well, and is not leaving.
 */
@Composable
private fun LeavingScreen(viewModel: AddFoodViewModel) {
    val activity = LocalContext.current.activity()
    LaunchedEffect(Unit) { viewModel.shown() }
    LifecycleResumeEffect(viewModel) {
        viewModel.inFront()
        onPauseOrDispose {
            if ((activity as? LifecycleOwner)?.lifecycle?.currentState?.isAtLeast(Lifecycle.State.RESUMED) != false) viewModel.leftScreen()
        }
    }
}

@Composable
internal fun AddFoodScreen(
    state: Load<AddFoodViewModel.State>,
    busy: Boolean,
    error: ActionError?,
    detailFood: FoodDetail?,
    snackbar: SnackbarHostState,
    vm: AddFoodViewModel,
) {
    val navigator = LocalMfpNavigator.current
    val res = LocalContext.current.resources
    val s = (state as? Load.Ready)?.value
    var detail by retain { mutableStateOf<Chosen?>(null) }
    val detailRecipe by vm.detailRecipe.collectAsStateWithLifecycle()
    val opening by vm.opening.collectAsStateWithLifecycle()
    LaunchedEffect(opening, s != null) { if (opening != null && s != null) detail = vm.takeOpening() }
    var createOpen by retain { mutableStateOf(false) }
    var quickOpen by retain { mutableStateOf(false) }
    var discardOpen by retain { mutableStateOf(false) }
    val logs by vm.logs.collectAsStateWithLifecycle()
    val scroll = com.myfamilypal.core.navigation.rememberDestinationScrollState()
    // Drawn again after a rotation, the same log does not close what was opened since.
    var seenLogs by retain { mutableIntStateOf(0) }
    LaunchedEffect(logs) {
        if (logs > seenLogs) {
            seenLogs = logs
            detail = null
            quickOpen = false
            discardOpen = false
            // Back to the top, where the day's summary already counts what was just logged (as the web).
            scroll.scrollTo(0)
        }
    }
    val chosenCount = s?.chosen?.size ?: 0
    val scan = s?.scan
    // The reader's states go back to the camera, and the camera back to the search (prototype `leitor`, `digitarCodigo`).
    val scanBack = { if (scan is Scan.Camera) vm.closeScanner() else vm.openScanner() }
    val back = { if (scan != null) scanBack() else if (chosenCount > 0) {
            // For the menu, the question is about the items: it is taken back.
            if (s?.menu != null) vm.giveUp()
            discardOpen = true
        } else navigator.back() }
    BackHandler(enabled = chosenCount > 0 || scan != null) { back() }

    if (s != null && quickOpen && scan == null) {
        QuickCaloriesScreen(DiaryFormat.mealName(res, s.meal), busy, error, snackbar, onLog = { vm.logQuick(it, res.getString(R.string.add_food_quick_calories)) }, onClose = {
            quickOpen = false
            vm.clearError()
        })
        return
    }

    // "Quanto?" of one item is a screen of its own (prototype AdicionarAlimento: detalhe, liquido, receita).
    val asking by vm.asking.collectAsStateWithLifecycle()
    val askingList by vm.askingList.collectAsStateWithLifecycle()
    val askingMenu by vm.askingMenu.collectAsStateWithLifecycle()
    val menu = s?.menu
    val menuDialog = @Composable {
        askingMenu?.let { (items, warning) -> if (s != null) MenuRestrictionDialog(warning, s.meal, onConfirm = { vm.use(items) }, onDismiss = vm::cancelUse) }
    }
    val open = detail
    if (s != null && open != null && scan == null) {
        val item = s.current(open)
        val closeDetail = {
            detail = null
            vm.closeDetail()
        }
        BackHandler { closeDetail() }
        HowMuchScreen(
            item = item,
            diary = s.diary,
            recipe = detailRecipe?.takeIf { item.kind == ItemKind.Recipe && it.recipeId == item.id },
            food = detailFood?.takeIf { item.kind == ItemKind.Food && it.foodId == item.id },
            mealName = DiaryFormat.mealName(res, s.meal),
            memberName = s.memberName,
            foundCode = s.found?.takeIf { it.first == item.id && item.kind == ItemKind.Food }?.second,
            avoids = s.avoids,
            favorite = s.isFavorite(item.key),
            busy = busy,
            error = error,
            snackbar = snackbar,
            onFavorite = { vm.setFavorite(item, it) },
            onChoose = {
                vm.choose(it)
                closeDetail()
            },
            asking = asking?.takeIf { it.key == item.key },
            onRegister = { c, latest -> if (menu == null) vm.register(c, latest) else vm.useWithChosen(c, latest) },
            onLog = { vm.log(listOf(it)) },
            onCancel = vm::cancelRegister,
            onClose = closeDetail,
            menu = menu?.let { m ->
                MenuPortion(DiaryFormat.menuDay(res, s.date), full = s.full && !s.isChosen(item.key), everyone = s.context.members.mapNotNull { p -> m.everyone[p.memberId]?.let { p.displayName to it } })
            },
        )
        menuDialog()
        return
    }

    FoodsFrame(
        title = when (scan) {
            null -> if (s != null && menu != null) stringResource(R.string.add_food_add_to, DiaryFormat.mealInText(res, s.meal)) else stringResource(R.string.add_food_title)
            is Scan.Typing -> stringResource(R.string.add_food_type_code)
            else -> stringResource(R.string.add_food_scan_title)
        },
        // "Diário · Lanche da tarde" (prototype AdicionarAlimento; web mfp-top-bar__overline).
        // Reading a code, the meal alone (prototype `leitor`: "Lanche da tarde").
        overline = when {
            s == null -> null
            scan == null && menu != null -> stringResource(R.string.add_food_menu_overline, DiaryFormat.menuDay(res, s.date))
            scan == null -> stringResource(R.string.add_food_overline, DiaryFormat.mealName(res, s.meal))
            else -> DiaryFormat.mealName(res, s.meal)
        },
        snackbar = snackbar,
        onBack = back,
        scroll = scroll,
        dock = when {
            scan is Scan.Typing -> ({ MfpActionDock(nutri = true) { MfpButton(stringResource(R.string.add_food_search), vm::searchTyped, Modifier.fillMaxWidth(), large = true, busy = busy) } })
            scan == null && chosenCount > 0 && menu != null -> ({
                MfpActionDock(nutri = true) { MfpButton(if (chosenCount == 1) stringResource(R.string.add_food_add_count_one) else stringResource(R.string.add_food_add_count, chosenCount.toString()), vm::useChosen, Modifier.fillMaxWidth(), large = true, busy = busy) }
            })
            scan == null && chosenCount > 0 -> ({
                MfpActionDock(nutri = true) { MfpButton(if (chosenCount == 1) stringResource(R.string.add_food_log_count_one) else stringResource(R.string.add_food_log_count, chosenCount.toString()), vm::registerChosen, Modifier.fillMaxWidth(), large = true, busy = busy) }
            })
            else -> null
        },
    ) {
        when (state) {
            Load.Loading -> FoodsLoading()
            is Load.Failed -> FoodsLoadError(vm::retry)
            is Load.Ready -> if (scan != null) {
                ScanContent(scan, busy, error.takeIf { detail == null }, vm, onCreateWithCode = { navigator.navigate(MfpRoute.FoodCreateWithCode(it)) })
            } else AddFoodContent(state.value, busy, error.takeIf { detail == null && !quickOpen }, vm, onDetail = {
                vm.openDetail(it)
                detail = it
            }, onQuick = {
                vm.leave()
                quickOpen = true
            }, onCreate = {
                if (menu != null) vm.giveUp()
                createOpen = true
            })
        }
    }
    if (s == null) return

    if (createOpen) {
        MfpSheet(onDismiss = { createOpen = false }, title = stringResource(R.string.add_food_create_what), closeLabel = stringResource(R.string.common_close)) {
            MfpList {
                MfpListItem(title = stringResource(R.string.add_food_new_food), leading = { CreatePlus() }, meta = stringResource(R.string.add_food_new_food_hint), onClick = {
                    createOpen = false
                    navigator.navigate(MfpRoute.FoodCreate)
                })
                MfpListItem(title = stringResource(R.string.add_food_new_recipe), leading = { CreatePlus() }, meta = stringResource(R.string.add_food_new_recipe_hint), onClick = {
                    createOpen = false
                    navigator.navigate(MfpRoute.RecipeCreate)
                })
            }
        }
    }
    // The question waits for a sheet or a dialog already open.
    askingList?.takeUnless { createOpen || discardOpen }?.let { (items, warning) -> RestrictionDialog(warning, s.memberName, onConfirm = { vm.log(items) }, onDismiss = vm::cancelChosen) }
    menuDialog()
    if (discardOpen) {
        MfpDialog(
            title = if (chosenCount == 1) stringResource(R.string.add_food_discard_title_one) else stringResource(R.string.add_food_discard_title, chosenCount.toString()),
            // For the menu the prototype asks only the question (`cardapioDescartar`).
            body = if (menu != null) null else FoodsFormat.joinNames(s.chosen.map { it.name }).let { if (chosenCount == 1) stringResource(R.string.add_food_discard_body_one, it) else stringResource(R.string.add_food_discard_body, it) },
            confirm = stringResource(R.string.add_food_discard),
            dismiss = stringResource(R.string.add_food_keep_choosing),
            // As the web and the prototype `descartar`: nothing is logged yet, so leaving is not destructive.
            danger = false,
            onConfirm = {
                discardOpen = false
                // Discarding takes back a "Registrar" still reading, and its question if it came meanwhile.
                vm.giveUp()
                vm.cancelChosen()
                navigator.back()
            },
            onDismiss = { discardOpen = false },
        )
    }
}

@Composable
private fun AddFoodContent(
    s: AddFoodViewModel.State,
    busy: Boolean,
    error: ActionError?,
    vm: AddFoodViewModel,
    onDetail: (Chosen) -> Unit,
    onQuick: () -> Unit,
    onCreate: () -> Unit,
) {
    val res = LocalContext.current.resources
    val title = if (s.menu == null) stringResource(R.string.add_food_title) else stringResource(R.string.add_food_add_to, DiaryFormat.mealInText(res, s.meal))
    s.diary?.let { DaySummaryCompact(it) }
    if (s.menu == null) PickerField(
        label = stringResource(R.string.nutrition_meal),
        value = s.meal.wire,
        options = Meal.entries.map { it.wire to DiaryFormat.mealName(res, it) },
        onPick = { Meal.of(it)?.let(vm::setMeal) },
    )
    val placeholder = stringResource(R.string.add_food_search_placeholder)
    MfpField(label = placeholder, value = s.text, onValueChange = vm::setText, placeholder = placeholder, kind = MfpFieldKind.Search, leadingIcon = FoodIcons.Search, hideLabel = true)
    FlowRow(Modifier.chipRows(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        // RF-ALI-DIARIO-004: the reader is the app's (the web only types the code, ADR-0048).
        MfpFilterChip(stringResource(R.string.add_food_barcode), selected = false, onClick = vm::openScanner, icon = FoodIcons.Barcode, action = true)
        if (s.menu == null) MfpFilterChip(stringResource(R.string.add_food_quick_calories), selected = false, onClick = onQuick, icon = FoodIcons.Flash, action = true)
        if (s.context.canEdit) MfpFilterChip(stringResource(R.string.add_food_create), selected = false, onClick = onCreate, icon = MfpGlyphs.Add, action = true)
    }
    if (s.full) MfpBanner(stringResource(R.string.menu_meal_full))
    if (error != null) MfpBanner(commandErrorText(error), tone = MfpTone.Danger)
    val tabs = listOf(
        stringResource(R.string.add_food_tab_recent),
        stringResource(R.string.add_food_tab_favorites),
        if (s.chosen.isEmpty()) stringResource(R.string.add_food_tab_chosen) else stringResource(R.string.add_food_tab_chosen_count, s.chosen.size.toString()),
    )
    MfpTabs(title, tabs, s.tab.ordinal, { vm.setTab(AddFoodViewModel.Tab.entries[it]) })

    val chooseButton: @Composable (Chosen) -> Unit = { c ->
        val on = s.isChosen(c.key)
        MfpIconButton(
            if (on) MfpGlyphs.Check else MfpGlyphs.Add,
            stringResource(if (on) R.string.add_food_unchoose else R.string.add_food_choose, c.name),
            { vm.toggle(c) },
            style = if (on) MfpIconButtonStyle.Filled else MfpIconButtonStyle.Tonal,
            checked = on,
            enabled = on || !s.full,
        )
    }
    when {
        s.searching -> when (val r = s.search) {
            null, Load.Loading -> FoodsLoading()
            is Load.Failed -> FoodsLoadError(null)
            is Load.Ready -> if (r.value.foods.isEmpty() && r.value.recipes.isEmpty()) {
                MfpEmptyState(
                    title = stringResource(R.string.add_food_nothing_found, s.text.trim()),
                    body = stringResource(R.string.add_food_nothing_found_body),
                    // As the web and the prototype `semResultado`: the module's search illustration and the two ways
                    // to create, the food first.
                    icon = FoodIcons.Search,
                    module = MfpModule.Alimentacao,
                    actions = if (s.context.canEdit) ({
                        val navigator = LocalMfpNavigator.current
                        MfpButton(stringResource(R.string.foods_create_food), { navigator.navigate(MfpRoute.FoodCreate) }, Modifier.fillMaxWidth())
                        MfpButton(stringResource(R.string.add_food_create_recipe), { navigator.navigate(MfpRoute.RecipeCreate) }, Modifier.fillMaxWidth(), style = MfpButtonStyle.Outline)
                    }) else null,
                )
            } else {
                // As the web (DEC-742): the family group (recipes and family foods) then the base catalog, each with the
                // member's favorites first and then the order of the search.
                val recipes = r.value.recipes.sortedBy { if (s.isFavorite(Chosen.of(it).key)) 0 else 1 }
                val foods = r.value.foods.sortedBy { if (s.isFavorite(Chosen.of(it).key)) 0 else 1 }
                val family = foods.filter { it.source == FoodSource.Family }
                val base = foods.filter { it.source == FoodSource.Base }
                val foodRow: @Composable (com.myfamilypal.feature.foods.domain.FoodSummary) -> Unit = { f ->
                    val c = s.current(Chosen.of(f))
                    MfpFoodItem(
                        name = f.name,
                        meta = foodMeta(f),
                        macros = foodMacros(f),
                        badges = listOfNotNull(
                            if (f.verified) MfpFoodBadgeKind.Verified to stringResource(R.string.foods_verified) else null,
                            if (s.isFavorite(c.key)) MfpFoodBadgeKind.Favorite to stringResource(R.string.nutrition_favorite) else null,
                        ),
                        selected = s.isChosen(c.key),
                        onClick = { onDetail(c) },
                        action = { chooseButton(c) },
                    )
                }
                if (recipes.isNotEmpty() || family.isNotEmpty()) {
                    NutriGroup(stringResource(R.string.foods_from_family))
                    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        recipes.forEach { RecipeRow(it, s, onDetail, chooseButton) }
                        family.forEach { foodRow(it) }
                    }
                }
                if (base.isNotEmpty()) {
                    NutriGroup(stringResource(R.string.foods_base_catalog))
                    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) { base.forEach { foodRow(it) } }
                }
            }
        }
        s.tab == AddFoodViewModel.Tab.Chosen -> {
            // Prototype `escolhidos` (as the web): the lines as in the other tabs, the summary under them.
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                s.chosen.forEach { c ->
                    MfpFoodItem(
                        name = c.name,
                        meta = listOfNotNull(
                            DiaryFormat.quantityText(res, c.quantity, c.measureName),
                            c.unitBase?.takeIf { !FoodUnits.plain(c.measureName) }?.let { FoodUnits.baseAmount(res, it * c.quantity, c.liquid) },
                            "${DiaryFormat.kcal(c.values.kcal)} kcal",
                        ).joinToString(" · "),
                        macros = macrosOf(c.values, c.unitFiber?.times(c.quantity)),
                        badges = listOfNotNull(
                            if (c.verified) MfpFoodBadgeKind.Verified to stringResource(R.string.foods_verified) else null,
                            if (c.kind == ItemKind.Recipe) MfpFoodBadgeKind.Recipe to stringResource(R.string.nutrition_recipe) else null,
                            if (s.isFavorite(c.key)) MfpFoodBadgeKind.Favorite to stringResource(R.string.nutrition_favorite) else null,
                        ),
                        selected = true,
                        onClick = { onDetail(c) },
                        action = { chooseButton(c) },
                    )
                }
            }
            val kcal = DiaryFormat.kcal(s.chosen.sumOf { it.values.kcal })
            val (one, many) = if (s.menu == null) R.string.add_food_chosen_summary_one to R.string.add_food_chosen_summary else R.string.add_food_starting_summary_one to R.string.add_food_starting_summary
            Note(if (s.chosen.size == 1) stringResource(one, kcal) else stringResource(many, s.chosen.size.toString(), kcal))
        }
        else -> {
            val recent = s.tab == AddFoodViewModel.Tab.Recent
            // Prototype: the group title only on Recentes; Favoritos goes straight to the list.
            if (recent) NutriGroup(stringResource(R.string.add_food_tab_recent))
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) { (if (recent) s.quick.recent else s.quick.favorites).forEach { QuickRow(it, s, onDetail, chooseButton) } }
        }
    }
}

@Composable
private fun macrosOf(m: Macros, fiber: Double? = null) = listOfNotNull(
    MfpFoodMacro(stringResource(R.string.foods_carbs_short, FoodsFormat.num(m.carbsG, 0)), MfpMacro.Kind.Carboidrato),
    MfpFoodMacro(stringResource(R.string.foods_protein_short, FoodsFormat.num(m.proteinG, 0)), MfpMacro.Kind.Proteina),
    MfpFoodMacro(stringResource(R.string.foods_fat_short, FoodsFormat.num(m.fatG, 0)), MfpMacro.Kind.Gordura),
    // Fiber when the food has it, as the prototype and the food list draw it.
    fiber?.takeIf { it > 0 }?.let { MfpFoodMacro("${FoodsFormat.nutrientName("fiber")} ${FoodsFormat.num(it, 0)} ${FoodsFormat.nutrientUnit("fiber")}") },
)

@Composable
private fun QuickRow(item: QuickItem, s: AddFoodViewModel.State, onDetail: (Chosen) -> Unit, chooseButton: @Composable (Chosen) -> Unit) {
    val res = LocalContext.current.resources
    val c = s.current(Chosen.of(item))
    val q = item.lastQuantity ?: 1.0
    val meta = listOfNotNull(
        DiaryFormat.quantityText(res, q, item.measureName),
        item.baseAmount?.takeIf { !FoodUnits.plain(item.measureName) }?.let { FoodUnits.baseAmount(res, it, item.liquid) },
        "${DiaryFormat.kcal(item.values.kcal)} kcal",
    ).joinToString(" · ")
    val badges = listOfNotNull(
        if (item.verified) MfpFoodBadgeKind.Verified to stringResource(R.string.foods_verified) else null,
        if (item.itemKind == ItemKind.Recipe) MfpFoodBadgeKind.Recipe to stringResource(R.string.nutrition_recipe) else null,
        if (s.isFavorite(c.key)) MfpFoodBadgeKind.Favorite to stringResource(R.string.nutrition_favorite) else null,
    )
    MfpFoodItem(name = item.name, meta = meta, macros = macrosOf(item.values, item.nutrients["fiber"]), badges = badges, selected = s.isChosen(c.key), onClick = { onDetail(c) }, action = { chooseButton(c) })
}

@Composable
private fun RecipeRow(item: RecipeHit, s: AddFoodViewModel.State, onDetail: (Chosen) -> Unit, chooseButton: @Composable (Chosen) -> Unit) {
    val c = s.current(Chosen.of(item))
    MfpFoodItem(
        name = item.name,
        meta = "${FoodsFormat.num(1.0)} ${stringResource(R.string.nutrition_serving)} · ${DiaryFormat.kcal(item.perServing.kcal)} kcal",
        macros = macrosOf(item.perServing),
        badges = listOf(MfpFoodBadgeKind.Recipe to stringResource(R.string.nutrition_recipe)),
        selected = s.isChosen(c.key),
        onClick = { onDetail(c) },
        action = { chooseButton(c) },
    )
}

/** "Quanto?" for a meal of the menu: the day, whether the meal has no room for the item, and what each person avoids. */
private class MenuPortion(val day: String, val full: Boolean, val everyone: List<Pair<String, DietaryRestrictions>>)

/**
 * "Quanto?" of one item, a screen of its own as the prototype AdicionarAlimento (detalhe, liquido, receita): the meal above
 * the name, the heart, quantity and measure, the calories with the split and, for a food, its nutrition facts.
 */
@Composable
private fun HowMuchScreen(
    item: Chosen,
    diary: FoodDiary?,
    recipe: RecipeHit?,
    food: FoodDetail?,
    mealName: String,
    memberName: String,
    avoids: DietaryRestrictions?,
    foundCode: String? = null,
    favorite: Boolean,
    busy: Boolean,
    error: ActionError?,
    snackbar: SnackbarHostState,
    onFavorite: (Boolean) -> Unit,
    onChoose: (Chosen) -> Unit,
    /** The item whose restriction waits for the person's answer. */
    asking: Chosen?,
    onRegister: (Chosen, latest: () -> Chosen?) -> Unit,
    onLog: (Chosen) -> Unit,
    onCancel: () -> Unit,
    onClose: () -> Unit,
    menu: MenuPortion? = null,
) {
    val res = LocalContext.current.resources
    val measures = food?.let(DiaryFormat::recordableMeasures).orEmpty()
    val initialMeasure = item.measureId
        ?: measures.firstOrNull { it.name == item.measureName || it.kind == item.measureName }?.measureId
        ?: food?.defaultMeasure?.measureId
        ?: measures.firstOrNull()?.measureId
        ?: ""
    // The units are a key: when the account's choice arrives with the screen open, the typed number would change its meaning.
    var measureId by retain(item.key, FoodUnits.us) { mutableStateOf("") }
    // Grams and milliliters are typed in oz and fl oz in US, and kept in g and mL (RN-ALI-ALIMENTO-011).
    val initialText = FoodsFormat.fieldQuantity(FoodUnits.typedQuantity(item.quantity, item.measureId ?: item.measureName))
    var quantity by retain(item.key, FoodUnits.us) { mutableStateOf(initialText) }
    val chosenMeasureId = measureId.ifEmpty { initialMeasure }
    val measure = measures.firstOrNull { it.measureId == chosenMeasureId }
    // Untouched, the kept quantity stays exact: 100 g shown as 3,5 oz does not come back as 99,22 g.
    val q = if (quantity == initialText && measureId.isEmpty()) item.quantity else DiaryFormat.parseQuantity(quantity, chosenMeasureId.ifEmpty { item.measureId ?: item.measureName })
    val unitValues = if (food != null && measure != null) Chosen.scale(food.per100, measure.baseAmount / 100) else recipe?.perServing ?: item.unitValues
    // The ingredients follow the quantity, with what the person changed (RN-ALI-DIARIO-022).
    // The menu keeps no changed ingredients: the app works the portions out of the whole dish.
    val start = remember(recipe, food) { if (menu != null) null else recipe?.let { Dish.of(it) } ?: Dish.of(food?.composition) }
    var changed by retain(item.key) { mutableStateOf<Dish?>(null) }
    fun portion(quantity: Double, measureId: String?) = quantity * (measures.firstOrNull { it.measureId == measureId }?.baseAmount ?: 1.0)
    val kept = changed ?: start?.let { if (item.ingredientAmounts.isEmpty()) it else it.at(portion(item.quantity, initialMeasure)).withAmounts(item.ingredientAmounts) }
    val dish = if (q == null) kept else kept?.at(portion(q, chosenMeasureId))
    val ingredientAmounts = when {
        dish != null && start != null -> dish.changesFrom(start)
        // Not read yet, or without connection: what was chosen before follows the quantity.
        else -> item.ingredientAmounts.map { it.copy(amount = FoodRules.round2(it.amount * (q ?: item.quantity) / item.quantity)) }
    }
    val adjusted = ingredientAmounts.isNotEmpty()
    val values = if (dish != null && q != null && adjusted) dish.values else Chosen.scale(unitValues, q ?: 0.0)
    val allergens = food?.allergens ?: recipe?.allergens ?: item.allergens
    val notForDiets = food?.notForDiets ?: recipe?.notForDiets ?: emptyList()
    val conflict = avoids?.conflictOf(item.name, allergens, notForDiets)
    val liquid = food?.liquid ?: false
    fun next(): Chosen {
        val saved = dish?.settled
        val amounts = if (saved != null && start != null) saved.changesFrom(start) else ingredientAmounts
        return item.copy(
            unitValues = if (amounts.isNotEmpty() && q != null) Chosen.scale(saved?.values ?: values, 1 / q) else unitValues,
            ingredientAmounts = amounts,
            quantity = q ?: item.quantity,
            measureId = measure?.measureId ?: item.measureId,
            measureName = measure?.let { it.name ?: it.kind } ?: item.measureName,
        )
    }
    // Kept when the device turns: a "Registrar" already waiting reads what the new screen has, and not what the old one had.
    var latest by retain { mutableStateOf({ null as Chosen? }) }
    latest = { if (q == null) null else next() }
    val register = { onRegister(next()) { latest() } }
    // Why each allergen is avoided: "Contém leite: atenção à intolerância à lactose de Guilherme" (as the food detail).
    val warnings = when {
        menu != null -> menu.everyone.flatMap { (name, own) -> own.conflictOf(item.name, allergens, notForDiets)?.let { RestrictionFormat.reasons(res, own, it, name) }.orEmpty() }
        avoids != null && conflict != null -> RestrictionFormat.reasons(res, avoids, conflict, memberName)
        else -> emptyList()
    }
    // A family recipe says it in its line (prototype `receita`); a food warns in a banner (`detalhe`).
    val recipeConflict = conflict?.allergens?.firstOrNull()?.takeIf { item.kind == ItemKind.Recipe && item.servings != null }
    val note = when {
        recipeConflict != null -> {
            val name = FoodsFormat.lower(FoodsFormat.allergenName(recipeConflict))
            val restriction = RestrictionFormat.restrictionOf(avoids, recipeConflict)
            if (item.servings == 1) stringResource(R.string.add_food_recipe_subtitle_one, name, restriction, memberName)
            else stringResource(R.string.add_food_recipe_subtitle, item.servings.toString(), name, restriction, memberName)
        }
        else -> food?.let { f -> listOfNotNull(f.category?.let { FoodsFormat.categoryName(it) }, f.brand.takeIf { f.branded }, f.barcode?.takeIf { f.branded }?.let { stringResource(R.string.foods_barcode_line, it) }, if (f.liquid) stringResource(R.string.foods_liquid_hint) else null).joinToString(" · ") }.orEmpty()
    }
    val line = if (measure != null && FoodUnits.plain(measure.measureId)) {
        // "100 g" or "3,5 oz", once: the measure is the amount itself, as the web.
        FoodsFormat.amount(res, q ?: 0.0, liquid)
    } else if (measure != null) {
        stringResource(
            R.string.foods_measure_with_amount,
            stringResource(R.string.foods_measure_line, FoodsFormat.num(q ?: 0.0, 2), DiaryFormat.measureLabel(res, measure.name ?: measure.kind, q ?: 0.0)),
            FoodsFormat.amount(res, measure.baseAmount * (q ?: 0.0), liquid),
        )
    } else {
        DiaryFormat.quantityText(res, q ?: item.quantity, item.measureName)
    }
    val split = food?.split?.takeIf { it.any && !adjusted } ?: FoodRules.calorieSplit(values)
    FoodsFrame(
        title = item.name,
        overline = if (menu == null) mealName else "$mealName · ${menu.day}",
        snackbar = snackbar,
        gap = 12.dp,
        onBack = onClose,
        dock = {
            MfpActionDock(nutri = true) {
                val canAdd = q != null && menu?.full != true
                val go = if (menu == null) stringResource(R.string.nutrition_log) else stringResource(R.string.add_food_add_to, FoodsFormat.lower(mealName))
                val choose = @Composable { MfpButton(stringResource(R.string.add_food_choose_one), { onChoose(next()) }, style = MfpButtonStyle.Outline, large = true, enabled = canAdd) }
                if (mfpCompactWindow() && LocalDensity.current.fontScale > 1f) {
                    // In a larger font, Registrar goes below when its word would not fit beside Escolher.
                    FlowRow(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        choose()
                        MfpButton(go, register, Modifier.weight(1f), large = true, enabled = canAdd, busy = busy)
                    }
                } else if (mfpCompactWindow()) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                        choose()
                        MfpButton(go, register, Modifier.weight(1f), large = true, enabled = canAdd, busy = busy)
                    }
                } else {
                    // Wider, as the prototype at expanded: Escolher at its own width, Registrar 280 dp on the right.
                    choose()
                    MfpButton(go, register, large = true, enabled = canAdd, busy = busy)
                }
            }
        },
    ) {
        if (dish != null && diary != null) DaySummaryCompact(diary.with(values))
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Column(Modifier.weight(1f)) {
                // The line wraps beside the heart (prototype `receita`); the badge follows the text (`detalhe`).
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(note + if (food?.verified == true && note.isNotEmpty()) " ·" else "", Modifier.weight(1f, fill = false), color = MfpTheme.colors.textSecondary, fontSize = 13.sp, lineHeight = 18.sp)
                    if (food?.verified == true) MfpFoodBadge(MfpFoodBadgeKind.Verified, stringResource(R.string.foods_verified))
                }
                if (food?.branded == true && food.allergens.isEmpty()) Note(stringResource(R.string.nutrition_allergens_missing))
            }
            MfpIconButton(
                if (favorite) FoodIcons.HeartFilled else FoodIcons.Heart,
                stringResource(if (favorite) R.string.nutrition_unmark_favorite else R.string.nutrition_mark_favorite),
                { onFavorite(!favorite) },
                checked = favorite,
            )
        }
        // RF-ALI-ALIMENTO-002 C01: "Produto encontrado · código …", announced when it opens (ScannerFrame README).
        if (foundCode != null) {
            val found = stringResource(R.string.add_food_product_found_at, item.name)
            Text(
                "${stringResource(R.string.add_food_product_found)} · ${stringResource(R.string.add_food_code_label, foundCode)}",
                Modifier.semantics {
                    liveRegion = LiveRegionMode.Polite
                    contentDescription = found
                },
                color = MfpTheme.colors.textSecondary,
                fontSize = 13.sp,
            )
        }
        if (recipeConflict == null) warnings.forEach { MfpBanner(it, tone = MfpTone.Warning) }
        val howMuch = stringResource(R.string.add_food_how_much)
        val measureLabel = stringResource(R.string.nutrition_measure)
        val (chosenOption, options) = if (measures.isNotEmpty()) {
            chosenMeasureId to measures.map { it.measureId to DiaryFormat.measureOption(res, it, liquid) }
        } else {
            "one" to listOf("one" to DiaryFormat.measureLabel(res, item.measureName, 1.0))
        }
        MfpShortFieldRow(howMuch to null, measureLabel to options.firstOrNull { it.first == chosenOption }?.second, narrow = { short ->
            MfpField(
                label = howMuch,
                value = quantity,
                onValueChange = { quantity = it },
                modifier = short,
                kind = MfpFieldKind.Decimal,
                error = if (q == null) stringResource(DiaryFormat.quantityError(quantity)) else null,
            )
        }, wide = { rest ->
            PickerField(measureLabel, chosenOption, options, onPick = { if (measures.isNotEmpty()) measureId = it }, rest)
        })
        if (menu != null) Note(stringResource(if (menu.full) R.string.menu_meal_full else R.string.add_food_starting_portion))
        else if (dish != null) DishIngredients(dish, { changed = it })
        val caloriesLabel = stringResource(R.string.nutrition_calories)
        Panel(Modifier.semantics { contentDescription = caloriesLabel }) {
            Row(Modifier.fillMaxWidth().semantics { liveRegion = LiveRegionMode.Polite }, horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    BigNumber(DiaryFormat.kcal(values.kcal))
                    Text("kcal", Modifier.padding(bottom = 5.dp), color = MfpTheme.colors.textSecondary, fontSize = 14.sp, fontWeight = FontWeight.Medium)
                }
                Text(line, color = MfpTheme.colors.textSecondary, fontSize = 13.sp)
            }
            if (split.any) {
                MfpMacroSplit(
                    label = stringResource(R.string.nutrition_split_label, split.carbs.toString(), split.protein.toString(), split.fat.toString()),
                    rows = listOf(
                        MfpMacroSplitRow(MfpMacro.Kind.Carboidrato, stringResource(R.string.nutrition_carbs), split.carbs, FoodsFormat.percent(split.carbs), "${FoodsFormat.grams(values.carbsG)} g"),
                        MfpMacroSplitRow(MfpMacro.Kind.Proteina, stringResource(R.string.nutrition_protein), split.protein, FoodsFormat.percent(split.protein), "${FoodsFormat.grams(values.proteinG)} g"),
                        MfpMacroSplitRow(MfpMacro.Kind.Gordura, stringResource(R.string.nutrition_fat), split.fat, FoodsFormat.percent(split.fat), "${FoodsFormat.grams(values.fatG)} g"),
                    ),
                )
            }
        }
        if (food != null) {
            Panel {
                PanelHeading(stringResource(R.string.nutrition_facts_per, FoodsFormat.basis(food.liquid)))
                MfpNutritionFacts(factsRows(food), note = sourceLine(food))
            }
        }
        if (error != null) MfpBanner(commandErrorText(error), Modifier.mfpShowAtEach(), tone = MfpTone.Danger)
    }
    if (asking != null && avoids != null && conflict != null) {
        RestrictionDialog(RestrictionWarning(avoids, listOf(conflict), total = 1), memberName, onConfirm = { onLog(asking) }, onDismiss = onCancel)
    }
}

/**
 * RF-ALI-DIARIO-007: quick calories, with the macros if known — a screen of its own (prototype AdicionarAlimento
 * `caloriasRapidas`, the web's QuickCaloriesPage): the meal above the title, the calories first and "Registrar" in the dock.
 */
@Composable
private fun QuickCaloriesScreen(mealName: String, busy: Boolean, error: ActionError?, snackbar: SnackbarHostState, onLog: (LogItem.Quick) -> Unit, onClose: () -> Unit) {
    val fields = retain { QuickFieldsState() }
    var tried by retain { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    // While it is sent, going back keeps the screen (RF-APP-TELA-002 C05).
    BackHandler { if (!busy) onClose() }
    FoodsFrame(
        title = stringResource(R.string.add_food_quick_calories),
        overline = mealName,
        snackbar = snackbar,
        onBack = { if (!busy) onClose() },
        gap = 12.dp,
        dock = {
            MfpActionDock(nutri = true) {
                MfpButton(stringResource(R.string.nutrition_log), {
                    tried = true
                    val texts = fields.texts
                    if (texts.valid) onLog(LogItem.Quick(texts.values, texts.name.trim().ifEmpty { null })) else scope.launch { fields.showWrong() }
                }, Modifier.fillMaxWidth(), large = true, busy = busy)
            }
        },
    ) {
        Note(stringResource(R.string.add_food_quick_hint))
        QuickFields(fields, showErrors = tried)
        if (error != null) MfpBanner(commandErrorText(error), Modifier.mfpShowAtEach(), tone = MfpTone.Danger)
    }
}

/** The barcode reader (RF-ALI-DIARIO-004, RF-ALI-ALIMENTO-002, -008): camera, typed code and code not found. */
/** The small plus that leads each way to create, as the web's ChipPlusIcon in the "Cadastrar o quê?" sheet. */
@Composable
private fun CreatePlus() = androidx.compose.material3.Icon(MfpGlyphs.Add, contentDescription = null, tint = MfpTheme.colors.textSecondary, modifier = Modifier.size(16.dp))

@Composable
internal fun ScanContent(scan: Scan, busy: Boolean, error: ActionError?, vm: BarcodeScanner, onCreateWithCode: (String) -> Unit) {
    when (scan) {
        Scan.Camera -> CameraReader(vm)
        is Scan.Typing -> MfpField(
            label = stringResource(R.string.add_food_barcode),
            value = scan.text,
            onValueChange = vm::setCode,
            kind = MfpFieldKind.Integer,
            help = stringResource(R.string.add_food_code_hint),
            error = if (scan.tried && scan.code == null) stringResource(R.string.foods_error_barcode) else null,
            maxLength = 20,
        )
        is Scan.NotFound -> MfpEmptyState(
            title = stringResource(R.string.add_food_code_not_found, scan.code),
            body = stringResource(if (scan.canCreate) R.string.add_food_code_not_found_body else R.string.add_food_only_adults_create),
            icon = FoodIcons.Barcode,
            module = MfpModule.Alimentacao,
            actions = {
                if (scan.canCreate) MfpButton(stringResource(R.string.add_food_create_with_code), { onCreateWithCode(scan.code) }, Modifier.fillMaxWidth())
                MfpButton(stringResource(R.string.add_food_search_by_name), vm::closeScanner, Modifier.fillMaxWidth(), style = MfpButtonStyle.Outline)
            },
        )
    }
    if (busy && scan !is Scan.Typing) FoodsWorking()
    if (error != null) MfpBanner(commandErrorText(error), tone = MfpTone.Danger)
}

/** The camera with the frame, or why it is not there: the explanation before the system asks, or access denied. */
@Composable
private fun CameraReader(vm: BarcodeScanner) {
    val reader = LocalBarcodeReader.current
    val permission = reader.permission()
    val typeCode = @Composable { style: MfpButtonStyle ->
        MfpButton(stringResource(R.string.add_food_type_code), vm::typeCode, Modifier.fillMaxWidth(), style = style, icon = FoodIcons.Keypad)
    }
    when (permission.access) {
        CameraAccess.Granted -> {
            var torch by remember { mutableStateOf(false) }
            var dark by remember { mutableStateOf(false) }
            // Once offered it stays, so the button does not come and go with the light.
            var offered by remember { mutableStateOf(false) }
            MfpScannerFrame(
                label = stringResource(R.string.add_food_scanner_label),
                hint = stringResource(if (dark && !torch) R.string.add_food_low_light else R.string.add_food_scan_hint),
                camera = { reader.Viewfinder(torch, vm::scanned, {
                    dark = it
                    if (it) offered = true
                }, Modifier) },
            ) {
                // The flashlight is offered when it is dark, never turned on by itself (RF-ALI-DIARIO-004 C02, ADR-0048 item 5).
                if (offered) {
                    MfpButton(stringResource(if (torch) R.string.add_food_flashlight_off else R.string.add_food_flashlight), { torch = !torch }, style = MfpButtonStyle.Outline, icon = FoodIcons.Flash)
                }
                MfpButton(stringResource(R.string.add_food_type_code), vm::typeCode, style = MfpButtonStyle.Outline, icon = FoodIcons.Keypad)
            }
        }
        CameraAccess.NotAsked -> MfpEmptyState(
            title = stringResource(R.string.add_food_camera_title),
            body = stringResource(R.string.add_food_camera_body),
            icon = FoodIcons.Barcode,
            module = MfpModule.Alimentacao,
            actions = {
                MfpButton(stringResource(R.string.add_food_camera_allow), permission.request, Modifier.fillMaxWidth())
                typeCode(MfpButtonStyle.Outline)
            },
        )
        // RF-ALI-ALIMENTO-002 C03: why, and the two ways without the camera.
        CameraAccess.Denied -> MfpEmptyState(
            title = stringResource(R.string.add_food_camera_denied),
            body = stringResource(R.string.add_food_camera_denied_body),
            icon = FoodIcons.Barcode,
            module = MfpModule.Alimentacao,
            actions = {
                typeCode(MfpButtonStyle.Primary)
                MfpButton(stringResource(R.string.add_food_search_by_name), vm::closeScanner, Modifier.fillMaxWidth(), style = MfpButtonStyle.Outline)
            },
        )
    }
}

/** The activity the screen is in, also inside a context with another language or theme. */
private tailrec fun android.content.Context.activity(): android.app.Activity? = when (this) {
    is android.app.Activity -> this
    is android.content.ContextWrapper -> baseContext.activity()
    else -> null
}
