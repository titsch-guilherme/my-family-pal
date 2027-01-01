package com.myfamilypal.feature.foods.adapters.inbound

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.retain.retain
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.common.code
import com.myfamilypal.core.common.nutrition.NutritionNames
import com.myfamilypal.core.designsystem.components.MfpActionDock
import com.myfamilypal.core.designsystem.components.MfpBadge
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpFoodBadge
import com.myfamilypal.core.designsystem.components.MfpFoodBadgeKind
import com.myfamilypal.core.designsystem.components.MfpGlyphs
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpList
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpMacro
import com.myfamilypal.core.designsystem.components.MfpMacroSplit
import com.myfamilypal.core.designsystem.components.MfpMacroSplitRow
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpNutritionFacts
import com.myfamilypal.core.designsystem.components.MfpNutritionLevel
import com.myfamilypal.core.designsystem.components.MfpNutritionRow
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.mfpShowAtEach
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodRules
import com.myfamilypal.feature.foods.domain.FoodSource
import com.myfamilypal.feature.foods.domain.Measure

/**
 * Food detail (RF-ALI-ALIMENTO-003, -004, -007, -009, -013, -014; RF-ALI-RESTRICAO-006): a base item is read only and
 * can be added to the family; a family food has the actions sheet. Prototype Alimentos, states `detalheBase`,
 * `detalheFamilia`, `acoes` and `excluir`.
 */
@Composable
fun FoodDetailRoute(foodId: String, viewModel: FoodDetailViewModel = hiltViewModel()) {
    LaunchedEffect(foodId) { viewModel.load(foodId) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(viewModel.effects, snackbar)
    ShowNotice(viewModel::takeNotice, snackbar)
    val navigator = LocalMfpNavigator.current
    FoodDetailScreen(
        state = state,
        busy = busy,
        error = error,
        snackbar = snackbar,
        onChoose = viewModel::choose,
        onAdd = viewModel::addToFamily,
        onDelete = viewModel::delete,
        onClearError = viewModel::clearError,
        onRetry = { viewModel.refresh() },
        onNavigate = navigator::navigate,
    )
}

@Composable
internal fun FoodDetailScreen(
    state: Load<FoodDetailViewModel.Content>,
    busy: Boolean,
    error: ActionError?,
    snackbar: SnackbarHostState,
    onChoose: (String) -> Unit,
    onAdd: () -> Unit,
    onDelete: (onDone: () -> Unit) -> Unit,
    onClearError: () -> Unit,
    onRetry: () -> Unit,
    onNavigate: (MfpRoute) -> Unit,
    initialSheet: Boolean = false,
    initialDelete: Boolean = false,
) {
    var sheet by retain { mutableStateOf(initialSheet) }
    var confirmDelete by retain { mutableStateOf(initialDelete) }
    val c = (state as? Load.Ready)?.value
    val title = c?.food?.name ?: stringResource(R.string.foods_title)
    val moreLabel = stringResource(R.string.nutrition_more_actions)
    val mainLabel = stringResource(R.string.common_main_action)
    FoodsFrame(
        title = title,
        snackbar = snackbar,
        overline = stringResource(R.string.nav_nutrition),
        gap = 12.dp,
        actions = if (c != null && c.family && c.canEdit) ({ MfpIconButton(FoodIcons.More, moreLabel, { sheet = true }) }) else null,
        dock = if (c != null && !c.family && c.canEdit && !c.alreadyInFamily) ({
            MfpActionDock(nutri = true, modifier = Modifier.semantics { contentDescription = mainLabel }) {
                MfpButton(stringResource(R.string.foods_add_to_family), onAdd, large = true, busy = busy)
            }
        }) else null,
    ) {
        when (state) {
            Load.Loading -> FoodsLoading(FoodsShape.Item)
            is Load.Failed -> if (state.error.code == "food-not-found") {
                MfpEmptyState(title = stringResource(R.string.foods_not_found), module = MfpModule.Alimentacao)
            } else {
                FoodsLoadError(onRetry)
            }
            is Load.Ready -> DetailBody(state.value, error, onChoose, onMenuMeals = { onNavigate(MfpRoute.FoodMenuMeals(state.value.food.foodId)) })
        }
    }
    if (c == null) return
    if (sheet) {
        MfpSheet(onDismiss = { sheet = false }, title = c.food.name, closeLabel = stringResource(R.string.common_close)) {
          MfpList {
            SheetAction(FoodIcons.Edit, stringResource(R.string.nutrition_edit)) {
                sheet = false
                onNavigate(MfpRoute.FoodEdit(c.food.foodId))
            }
            SheetAction(FoodIcons.Measure, stringResource(R.string.foods_measures)) {
                sheet = false
                onNavigate(MfpRoute.FoodMeasures(c.food.foodId))
            }
            // The allergens and diets of a composite food come from its ingredients (RN-ALI-ALIMENTO-020).
            if (c.food.composition == null) SheetAction(FoodIcons.Leaf, stringResource(R.string.foods_allergens_and_diets)) {
                sheet = false
                onNavigate(MfpRoute.FoodAllergens(c.food.foodId))
            }
            SheetAction(FoodIcons.Trash, stringResource(R.string.nutrition_delete), danger = true) {
                sheet = false
                onClearError()
                confirmDelete = true
            }
          }
        }
    }
    if (confirmDelete) {
        MfpDialog(
            title = stringResource(R.string.nutrition_delete_named, c.food.name),
            body = stringResource(R.string.foods_delete_body),
            confirm = stringResource(R.string.nutrition_delete),
            dismiss = stringResource(R.string.common_cancel),
            danger = true,
            busy = busy,
            onConfirm = { onDelete { confirmDelete = false } },
            onDismiss = { confirmDelete = false },
            content = error?.let { e -> { Text(commandErrorText(e), color = MfpTheme.colors.dangerFg, fontSize = 14.sp) } },
        )
    }
}

@Composable
private fun SheetAction(icon: androidx.compose.ui.graphics.vector.ImageVector, title: String, danger: Boolean = false, onClick: () -> Unit) {
    val tint = if (danger) MfpTheme.colors.dangerFg else MfpTheme.colors.textPrimary
    MfpListItem(title = title, leading = { Icon(icon, contentDescription = null, tint = tint, modifier = Modifier.size(20.dp)) }, onClick = onClick, titleColor = if (danger) tint else androidx.compose.ui.graphics.Color.Unspecified)
}

@Composable
private fun ColumnScope.DetailBody(c: FoodDetailViewModel.Content, error: ActionError?, onChoose: (String) -> Unit, onMenuMeals: () -> Unit) {
    val f = c.food
    if (c.family) {
        val createdBy = f.createdBy?.let(c.context::authorName)?.let { stringResource(R.string.foods_created_by, it, FoodsFormat.shortDate(f.createdAt.orEmpty())) }
        val barcode = f.barcode?.let { stringResource(R.string.foods_barcode_line, it) }
        Note(listOfNotNull(f.category?.let { FoodsFormat.categoryName(it) }, f.brand.takeIf { f.branded }, createdBy, barcode).joinToString(" · "))
        RestrictionBadges(f)
        RestrictionNotes(c)
    } else {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            val note = stringResource(R.string.foods_detail_note_base, FoodsFormat.categoryName(f.category)) + (f.brand?.let { " · $it" } ?: "") + (f.barcode?.let { " · " + stringResource(R.string.foods_barcode_line, it) } ?: "")
            Text(note + if (f.verified) " ·" else "", color = MfpTheme.colors.textSecondary, fontSize = 13.sp, lineHeight = 18.2.sp)
            if (f.verified) MfpFoodBadge(MfpFoodBadgeKind.Verified, stringResource(R.string.foods_verified))
        }
        RestrictionNotes(c)
        if (c.alreadyInFamily) {
            MfpBanner(stringResource(R.string.foods_already_in_family), tone = MfpTone.Success)
        } else {
            MfpBanner(stringResource(R.string.foods_base_read_only), tone = MfpTone.Info)
        }
        if (error != null) MfpBanner(commandErrorText(error), Modifier.mfpShowAtEach(), tone = MfpTone.Danger)
    }
    CaloriePanel(f, c.shownMeasure)
    if (!c.family) {
        Panel {
            PanelHeading(stringResource(R.string.foods_measures))
            Column(Modifier.selectableGroup(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                val res = LocalContext.current.resources
                f.measures.forEach { m ->
                    MfpListItem(
                        title = stringResource(R.string.foods_measure_line, "1", FoodsFormat.measureName(res, m)),
                        meta = FoodsFormat.amount(res, m.baseAmount, f.liquid),
                        selected = c.canEdit && c.selectedId == m.measureId,
                        onClick = if (c.canEdit) ({ onChoose(m.measureId) }) else null,
                    )
                }
                MfpListItem(
                    title = FoodsFormat.basis(f.liquid),
                    meta = "${FoodsFormat.num(f.per100.kcal, 0)} kcal",
                    selected = c.canEdit && c.chosen == GRAMS_100,
                    onClick = if (c.canEdit) ({ onChoose(GRAMS_100) }) else null,
                )
            }
        }
    }
    // A base item the family already copied is changed in the family's copy (409 already-in-family).
    MenuMealsPanel(f, onOpen = if (c.canEdit && !c.alreadyInFamily) onMenuMeals else null)
    val note = sourceLine(f) ?: if (f.nutrientsPer100.isEmpty()) stringResource(R.string.foods_other_nutrients_missing) else null
    Panel {
        PanelHeading(stringResource(R.string.nutrition_facts_per, FoodsFormat.basis(f.liquid)))
        MfpNutritionFacts(factsRows(f), note = note)
    }
}

/**
 * The source line of the facts; null for what the family wrote. The license of Open Food Facts asks for it, on the
 * family's copy too (RF-ALI-ALIMENTO-020 C01 and C02).
 */
@Composable
internal fun sourceLine(food: FoodDetail): String? = when {
    food.branded -> stringResource(if (food.verified) R.string.foods_source_off_verified else R.string.foods_source_off)
    food.source == FoodSource.Family -> null
    food.verified -> stringResource(R.string.foods_source_base_verified)
    else -> stringResource(R.string.foods_source_base)
}

/** "No cardápio" (RF-ALI-ALIMENTO-019): the meals the generated menu can use the food in; a dependent only reads them. */
@Composable
private fun MenuMealsPanel(food: FoodDetail, onOpen: (() -> Unit)?) {
    val res = LocalContext.current.resources
    val meta = food.menuGroups.sortedBy { it.ordinal }.joinToString(" · ") { FoodsFormat.menuGroupName(res, it) }.ifEmpty { stringResource(R.string.foods_menu_meals_none) }
    Panel {
        PanelHeading(stringResource(R.string.diary_on_the_menu))
        MfpListItem(title = stringResource(R.string.foods_menu_meals), meta = meta, onClick = onOpen)
    }
}

/** Surface block of the detail (mfp-nutri-panel): 16 dp corners, 1 dp border around the 16 dp padding, gap 12. */
@Composable
internal fun Panel(modifier: Modifier = Modifier, gap: Dp = 12.dp, content: @Composable ColumnScope.() -> Unit) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(16.dp)
    Column(
        modifier.fillMaxWidth().background(c.bgSurface, shape).border(1.dp, c.borderDefault, shape).padding(17.dp),
        verticalArrangement = Arrangement.spacedBy(gap),
        content = content,
    )
}

@Composable
internal fun PanelHeading(text: String) {
    Text(text, Modifier.semantics { heading() }, color = MfpTheme.colors.textPrimary, fontSize = 16.sp, lineHeight = 20.8.sp, fontWeight = FontWeight.Bold)
}

/** "115 kcal" (sx-big): Fraunces 600 34/1.1, the unit in DM Sans 500 14. */
@Composable
internal fun BigCalories(kcal: Double, unit: String = "kcal") {
    Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
        BigNumber(FoodsFormat.num(kcal, 0))
        Text(unit, Modifier.padding(bottom = 5.dp), color = MfpTheme.colors.textSecondary, fontSize = 14.sp, fontWeight = FontWeight.Medium)
    }
}

/** Big calories of the default measure, its line, and the split (hidden when no macro has calories, RF-014 C02). */
@Composable
internal fun CaloriePanel(food: FoodDetail, measure: Measure?) {
    val res = LocalContext.current.resources
    val base = measure?.baseAmount ?: 100.0
    val values = FoodRules.scale(food.per100, base)
    // "100 g" is a choice of the detail, not a measure of the food: it has no id and is said only once.
    val line = if (measure != null && measure.measureId.isNotEmpty()) {
        stringResource(R.string.foods_measure_with_amount, stringResource(R.string.foods_measure_line, "1", FoodsFormat.measureName(res, measure)), FoodsFormat.amount(res, base, food.liquid))
    } else {
        FoodsFormat.basis(food.liquid)
    }
    val s = food.split
    val caloriesLabel = stringResource(R.string.nutrition_calories)
    Panel(Modifier.semantics { contentDescription = caloriesLabel }) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            BigCalories(values.kcal)
            Text(line, color = MfpTheme.colors.textSecondary, fontSize = 13.sp)
        }
        if (s.any) {
            MfpMacroSplit(
                label = stringResource(R.string.nutrition_split_label, s.carbs.toString(), s.protein.toString(), s.fat.toString()),
                rows = listOf(
                    MfpMacroSplitRow(MfpMacro.Kind.Carboidrato, stringResource(R.string.nutrition_carbs), s.carbs, FoodsFormat.percent(s.carbs), "${FoodsFormat.grams(values.carbsG)} g"),
                    MfpMacroSplitRow(MfpMacro.Kind.Proteina, stringResource(R.string.nutrition_protein), s.protein, FoodsFormat.percent(s.protein), "${FoodsFormat.grams(values.proteinG)} g"),
                    MfpMacroSplitRow(MfpMacro.Kind.Gordura, stringResource(R.string.nutrition_fat), s.fat, FoodsFormat.percent(s.fat), "${FoodsFormat.grams(values.fatG)} g"),
                ),
            )
        }
    }
}

private val CORE_ORDER = listOf("carbohydrate", "protein", "fat")

/**
 * Rows of "Informação nutricional (por 100 g)": calories and macros in bold, children right under their parent, and
 * only the nutrients the food informs (RF-ALI-ALIMENTO-013 C02: never a 0 for a missing one).
 */
@Composable
internal fun factsRows(food: FoodDetail): List<MfpNutritionRow> {
    val informed = food.nutrientsPer100
    fun value(id: String, n: Double) = "${FoodsFormat.num(n)} ${FoodsFormat.nutrientUnit(id)}"
    val childName = childNames()
    fun children(parent: String) = informed.keys.filter { FoodsFormat.nutrientParent(it) == parent }
        .map { MfpNutritionRow(it, childName(it), value(it, informed.getValue(it)), MfpNutritionLevel.Child) }
    val core = mapOf("carbohydrate" to food.per100.carbsG, "protein" to food.per100.proteinG, "fat" to food.per100.fatG)
    val rows = mutableListOf(MfpNutritionRow("energy", stringResource(R.string.nutrition_calories), "${FoodsFormat.num(food.per100.kcal, 0)} kcal", MfpNutritionLevel.Core))
    for (id in CORE_ORDER) {
        rows += MfpNutritionRow(id, FoodsFormat.nutrientName(id), value(id, core.getValue(id)), MfpNutritionLevel.Core)
        rows += children(id)
    }
    informed.keys.filter { FoodsFormat.nutrientParent(it) == null && it !in CORE_ORDER && it != "energy" }
        .forEach { rows += MfpNutritionRow(it, FoodsFormat.nutrientName(it), value(it, informed.getValue(it))) }
    return rows
}

/**
 * The warnings of the user's own restrictions (RF-ALI-RESTRICAO-005 C01): "Contém leite: atenção à intolerância à lactose
 * de Guilherme". A family food with nothing marked says "Alérgenos não informados" and warns nothing (C03, DEC-115).
 */
@Composable
private fun RestrictionNotes(c: FoodDetailViewModel.Content) {
    val f = c.food
    // The source of a branded product may know the diet and say nothing of the allergens (RF-ALI-ALIMENTO-020 C03).
    if (f.allergens.isEmpty() && (f.branded || (c.family && f.notForDiets.isEmpty()))) {
        Note(stringResource(R.string.nutrition_allergens_missing))
        return
    }
    val r = c.restrictions ?: return
    val member = c.context.memberNames[c.context.memberId].orEmpty()
    f.allergens.filter { it in r.excludedAllergens }.forEach { a ->
        val name = FoodsFormat.lower(FoodsFormat.allergenName(a))
        val restriction = r.restrictions.firstOrNull { id -> NutritionNames.restrictions.firstOrNull { it.id == id }?.allergens?.contains(a) == true }
        val what = restriction?.let { id -> FoodsFormat.lower(NutritionNames.restrictions.first { it.id == id }.name()) } ?: name
        MfpBanner(stringResource(R.string.nutrition_restriction_warning, name, what, member), tone = MfpTone.Warning, icon = MfpGlyphs.Warning)
    }
}

/** "Contém leite", "Contém ovo" and the most permissive diet the food serves ("Vegano", else "Vegetariano"). */
@Composable
internal fun RestrictionBadges(food: FoodDetail) {
    if (food.allergens.isEmpty() && food.notForDiets.isEmpty()) return
    // A diet that nothing excludes is not one the package confirms: Open Food Facts often does not say.
    val fits = if (food.branded) emptySet() else FamilyFoodViewModel.fitsDiets(food)
    val diet = when {
        "vegan" in fits -> stringResource(R.string.foods_diet_badge_vegan)
        "vegetarian" in fits -> stringResource(R.string.foods_diet_badge_vegetarian)
        else -> null
    }
    if (food.allergens.isEmpty() && diet == null) return
    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        food.allergens.forEach { MfpBadge(stringResource(R.string.nutrition_contains, FoodsFormat.lower(FoodsFormat.allergenName(it))), tone = MfpTone.Warning) }
        if (diet != null) MfpBadge(diet, tone = MfpTone.Success)
    }
}
