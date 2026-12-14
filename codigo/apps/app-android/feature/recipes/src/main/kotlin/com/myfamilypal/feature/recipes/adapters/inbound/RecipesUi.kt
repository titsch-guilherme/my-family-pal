package com.myfamilypal.feature.recipes.adapters.inbound

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.components.MfpBadge
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpMacro
import com.myfamilypal.core.designsystem.components.MfpMacroSplit
import com.myfamilypal.core.designsystem.components.MfpMacroSplitRow
import com.myfamilypal.core.designsystem.components.MfpNutritionLevel
import com.myfamilypal.core.designsystem.components.MfpNutritionRow
import com.myfamilypal.core.designsystem.components.MfpSectionNav
import com.myfamilypal.core.designsystem.components.MfpSnackbarHost
import com.myfamilypal.core.designsystem.components.MfpSpinner
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.MfpTopBar
import com.myfamilypal.core.designsystem.components.mfpCompactWindow
import com.myfamilypal.core.designsystem.components.mfpStrokeIcon
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalDestinationSections
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.feature.recipes.R
import com.myfamilypal.feature.recipes.domain.Macros
import com.myfamilypal.feature.recipes.domain.RecipeDetail
import com.myfamilypal.feature.recipes.domain.RecipeRules
import kotlinx.coroutines.flow.Flow

// Pieces shared by the recipe screens: frame, icons, panels, effects and error texts.

/** Line icons of the Receitas prototype (24x24, stroke 2). */
internal object RecipeIcons {
    val More: ImageVector by lazy { mfpStrokeIcon("RecipeMore", "M5 12h.01M12 12h.01M19 12h.01", 2.5f) }
    val Search: ImageVector by lazy { mfpStrokeIcon("RecipeSearch", "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4") }
    val Edit: ImageVector by lazy { mfpStrokeIcon("RecipeEdit", "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4") }
    val Leaf: ImageVector by lazy { mfpStrokeIcon("RecipeLeaf", "M5 19c8 0 14-6 14-14-8 0-14 6-14 14zM5 19l7-7") }
    val Trash: ImageVector by lazy { mfpStrokeIcon("RecipeTrash", "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3") }
    val Heart: ImageVector by lazy { mfpStrokeIcon("RecipeHeart", "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z") }
    val Plus: ImageVector by lazy { mfpStrokeIcon("RecipePlus", "M12 5v14M5 12h14") }
    val Diary: ImageVector by lazy { mfpStrokeIcon("RecipeDiary", "M6 4h11a1 1 0 0 1 1 1v15H7a1 1 0 0 1-1-1zM9 8h6M9 12h6") }
}

internal const val RECIPES_SPINNER_TAG = "recipes-spinner"

/**
 * Frame of a recipe screen: large TopBar with the overline "Alimentação", scrollable body (16 dp margins on the phone,
 * 24 dp from 600 dp) in a 720 dp reading column, optional dock and floating action.
 */
@Composable
internal fun RecipesFrame(
    title: String,
    snackbar: SnackbarHostState,
    modifier: Modifier = Modifier,
    back: Boolean = true,
    onBack: (() -> Unit)? = null,
    actions: (@Composable () -> Unit)? = null,
    dock: (@Composable () -> Unit)? = null,
    fab: (@Composable () -> Unit)? = null,
    gap: Dp = 16.dp,
    content: @Composable ColumnScope.() -> Unit,
) {
    val navigator = LocalMfpNavigator.current
    Scaffold(
        modifier = modifier,
        containerColor = MfpTheme.colors.bgApp,
        topBar = {
            MfpTopBar(
                title = title,
                overline = stringResource(R.string.nav_nutrition),
                large = true,
                onBack = if (back) onBack ?: navigator::back else null,
                backLabel = stringResource(R.string.common_back),
                actions = actions,
            )
        },
        bottomBar = { dock?.invoke() },
        floatingActionButton = { fab?.invoke() },
        snackbarHost = { MfpSnackbarHost(snackbar) },
    ) { padding ->
        BoxWithConstraints(Modifier.fillMaxSize().padding(padding)) {
            val margin = if (mfpCompactWindow()) 16.dp else 24.dp
            Column(
                Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(start = margin, end = margin, top = 8.dp, bottom = if (fab != null) 96.dp else 24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Column(Modifier.widthIn(max = 720.dp).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(gap), content = content)
            }
        }
    }
}

@Composable
internal fun RecipesLoading() {
    Box(Modifier.fillMaxWidth().padding(vertical = 48.dp), contentAlignment = Alignment.Center) {
        val label = stringResource(R.string.common_loading)
        MfpSpinner(Modifier.size(32.dp).semantics { contentDescription = label }.testTag(RECIPES_SPINNER_TAG))
    }
}

@Composable
internal fun RecipesLoadError(onRetry: (() -> Unit)?) {
    MfpEmptyState(
        title = stringResource(R.string.common_load_error),
        tone = MfpTone.Danger,
        actions = onRetry?.let { retry -> { MfpButton(stringResource(R.string.common_retry), retry, style = MfpButtonStyle.Outline) } },
    )
}

/** Small note under a block: 13 sp, secondary. */
@Composable
internal fun Note(text: String, modifier: Modifier = Modifier) {
    Text(text, modifier.fillMaxWidth(), color = MfpTheme.colors.textSecondary, fontSize = 13.sp, lineHeight = 18.sp)
}

/** Group heading ("Ingredientes" in the form): 14 sp 600, secondary. */
@Composable
internal fun GroupHeading(text: String, modifier: Modifier = Modifier) {
    Text(text, modifier.fillMaxWidth().padding(top = 4.dp).semantics { heading() }, color = MfpTheme.colors.textSecondary, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
}

/** Surface block (mfp-nutri-panel): 16 dp corners, 1 dp border, padding 16, gap 12. */
@Composable
internal fun Panel(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(16.dp)
    Column(
        modifier.fillMaxWidth().background(c.bgSurface, shape).border(1.dp, c.borderDefault, shape).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        content = content,
    )
}

@Composable
internal fun PanelHeading(text: String) {
    Text(text, Modifier.semantics { heading() }, color = MfpTheme.colors.textPrimary, fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
}

/** "620 kcal por porção" big number, a note on the right and, optionally, the calorie split. */
@Composable
internal fun CaloriePanel(values: Macros, note: String, split: Boolean = true) {
    val caloriesLabel = stringResource(R.string.nutrition_calories)
    Panel(Modifier.semantics(mergeDescendants = false) { contentDescription = caloriesLabel }) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.Bottom) {
            Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(RecipesFormat.kcal(values.kcal), color = MfpTheme.colors.textPrimary, fontSize = 34.sp, fontWeight = FontWeight.Bold, lineHeight = 38.sp)
                Text(stringResource(R.string.recipes_per_serving_unit), Modifier.padding(bottom = 5.dp), color = MfpTheme.colors.textSecondary, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
            }
            Text(note, color = MfpTheme.colors.textSecondary, fontSize = 13.sp)
        }
        if (split) SplitOf(values)
    }
}

@Composable
internal fun SplitOf(values: Macros) {
    val s = RecipeRules.calorieSplit(values)
    if (!s.any) return
    MfpMacroSplit(
        label = stringResource(R.string.nutrition_split_label, s.carbs.toString(), s.protein.toString(), s.fat.toString()),
        rows = listOf(
            MfpMacroSplitRow(MfpMacro.Kind.Carboidrato, stringResource(R.string.nutrition_carbs), s.carbs, RecipesFormat.percent(s.carbs), "${RecipesFormat.grams(values.carbsG)} g"),
            MfpMacroSplitRow(MfpMacro.Kind.Proteina, stringResource(R.string.nutrition_protein), s.protein, RecipesFormat.percent(s.protein), "${RecipesFormat.grams(values.proteinG)} g"),
            MfpMacroSplitRow(MfpMacro.Kind.Gordura, stringResource(R.string.nutrition_fat), s.fat, RecipesFormat.percent(s.fat), "${RecipesFormat.grams(values.fatG)} g"),
        ),
    )
}

/** RF-ALI-RESTRICAO-005 C02: "Contém leite · Guilherme" when the user excludes it, "Contém ovo" otherwise. */
@Composable
internal fun AllergenBadges(allergens: List<String>, excluded: List<String>, member: String) {
    if (allergens.isEmpty()) return
    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        allergens.forEach { a ->
            val name = RecipesFormat.lower(RecipesFormat.allergenName(a))
            MfpBadge(if (a in excluded) stringResource(R.string.recipes_contains_for, name, member) else stringResource(R.string.nutrition_contains, name), tone = MfpTone.Warning)
        }
    }
}

private val CORE = listOf("carbohydrate", "protein", "fat")

/** RF-ALI-RECEITA-009 C02: the facts of one serving; a nutrient some ingredient lacks gets "*". */
@Composable
internal fun factsRows(recipe: RecipeDetail): List<MfpNutritionRow> {
    val informed = recipe.nutrientsPerServing
    val partial = recipe.partialNutrients.toSet()
    fun label(id: String) = if (id in partial) "${RecipesFormat.nutrientName(id)} *" else RecipesFormat.nutrientName(id)
    fun value(id: String, n: Double) = "${RecipesFormat.num(n)} ${RecipesFormat.nutrientUnit(id)}"
    val order = RecipesFormat.nutrientOrder
    val ids = informed.keys.sortedBy { order.indexOf(it) }
    fun children(parent: String) = ids.filter { RecipesFormat.nutrientParent(it) == parent }.map { MfpNutritionRow(it, label(it), value(it, informed.getValue(it)), MfpNutritionLevel.Child) }
    val core = mapOf("carbohydrate" to recipe.perServing.carbsG, "protein" to recipe.perServing.proteinG, "fat" to recipe.perServing.fatG)
    val rows = mutableListOf(MfpNutritionRow("energy", stringResource(R.string.nutrition_calories), "${RecipesFormat.kcal(recipe.perServing.kcal)} kcal", MfpNutritionLevel.Core))
    for (id in CORE) {
        rows += MfpNutritionRow(id, RecipesFormat.nutrientName(id), value(id, core.getValue(id)), MfpNutritionLevel.Core)
        rows += children(id)
    }
    ids.filter { RecipesFormat.nutrientParent(it) == null && it !in CORE && it != "energy" }.forEach { rows += MfpNutritionRow(it, label(it), value(it, informed.getValue(it))) }
    return rows
}

@Composable
internal fun SheetAction(icon: ImageVector, title: String, danger: Boolean = false, onClick: () -> Unit) {
    val tint = if (danger) MfpTheme.colors.dangerFg else MfpTheme.colors.textPrimary
    MfpListItem(title = title, leading = { Icon(icon, contentDescription = null, tint = tint) }, onClick = onClick)
}

/** Destination section selector (RN-APP-NAV-008), provided by the shell. */
@Composable
internal fun SectionNav() {
    val sections = LocalDestinationSections.current ?: return
    val navigator = LocalMfpNavigator.current
    MfpSectionNav(sections.label, sections.items.map { it.label to it.selected }, { navigator.navigate(sections.items[it].route) })
}

/** Receives the ViewModel effects: navigation and the Snackbar. */
@Composable
internal fun CollectEffects(effects: Flow<RecipesEffect>, snackbar: SnackbarHostState) {
    val navigator = LocalMfpNavigator.current
    val context = LocalContext.current
    LaunchedEffect(effects) {
        effects.collect { effect ->
            when (effect) {
                is RecipesEffect.Navigate -> navigator.navigate(effect.route)
                is RecipesEffect.Replace -> navigator.replace(effect.route)
                RecipesEffect.Back -> navigator.back()
                is RecipesEffect.Snackbar -> snackbar.showSnackbar(noticeText(context, effect.notice))
            }
        }
    }
}

/** Shows the message another screen left ("Receita salva." after saving). */
@Composable
internal fun ShowNotice(take: () -> RecipesNotice?, snackbar: SnackbarHostState) {
    val context = LocalContext.current
    LaunchedEffect(Unit) { take()?.let { snackbar.showSnackbar(noticeText(context, it)) } }
}

internal fun noticeText(context: android.content.Context, notice: RecipesNotice): String = when (notice) {
    RecipesNotice.Saved -> context.getString(R.string.recipes_saved)
    RecipesNotice.Deleted -> context.getString(R.string.recipes_deleted)
    RecipesNotice.Favorited -> context.getString(R.string.recipes_mark_favorite)
    RecipesNotice.Unfavorited -> context.getString(R.string.recipes_unmark_favorite)
}

/** Text of a refused command (problem+json `code`), as the web's recipes `error-text.ts`. */
@Composable
internal fun commandErrorText(code: String): String = when (code) {
    "network" -> stringResource(R.string.common_network)
    "adult-required", "user-required" -> stringResource(R.string.foods_error_adult_required)
    "ingredient-required" -> stringResource(R.string.recipes_add_one_ingredient)
    "meal-required" -> stringResource(R.string.recipes_pick_one_meal)
    "duplicate-ingredient" -> stringResource(R.string.recipes_duplicate_ingredient)
    "recipe-not-found" -> stringResource(R.string.recipes_not_found)
    else -> stringResource(R.string.foods_error_generic)
}
