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
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.layout
import androidx.compose.ui.platform.LocalContext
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
import com.myfamilypal.core.designsystem.components.MfpFirstLoad
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpLoadError
import com.myfamilypal.core.designsystem.components.MfpMacro
import com.myfamilypal.core.designsystem.components.MfpMacroSplit
import com.myfamilypal.core.designsystem.components.MfpMacroSplitRow
import com.myfamilypal.core.designsystem.components.MfpNutritionLevel
import com.myfamilypal.core.designsystem.components.MfpNutritionRow
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpSectionNav
import com.myfamilypal.core.designsystem.components.MfpSkeleton
import com.myfamilypal.core.designsystem.components.MfpSkeletonCard
import com.myfamilypal.core.designsystem.components.MfpSkeletonDetail
import com.myfamilypal.core.designsystem.components.MfpSkeletonList
import com.myfamilypal.core.designsystem.components.MfpSnackbarHost
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.MfpTopBar
import com.myfamilypal.core.designsystem.components.mfpCompactWindow
import com.myfamilypal.core.designsystem.components.mfpStrokeIcon
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.designsystem.theme.cssLineBox
import com.myfamilypal.core.navigation.LocalDestinationSections
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.rememberDestinationScrollState
import com.myfamilypal.feature.recipes.R
import com.myfamilypal.feature.recipes.domain.Macros
import com.myfamilypal.feature.recipes.domain.RecipeDetail
import com.myfamilypal.feature.recipes.domain.RecipeRules
import kotlinx.coroutines.flow.Flow

// Pieces shared by the recipe screens: frame, icons, panels, effects and error texts.

/** Line icons of the Receitas prototype (24x24, stroke 2). */
internal object RecipeIcons {
    /** Shopping cart, as the menu draws it (prototype Cardapio). */
    val Cart: ImageVector by lazy { mfpStrokeIcon("RecipeCart", "M3 4h2.2l2.3 11h10.2l2-8H6.2M9 20h.01M17 20h.01") }
    val More: ImageVector by lazy { mfpStrokeIcon("RecipeMore", "M5 12h.01M12 12h.01M19 12h.01", 2.5f) }
    val Search: ImageVector by lazy { mfpStrokeIcon("RecipeSearch", "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4") }
    val Barcode: ImageVector by lazy { mfpStrokeIcon("RecipeBarcode", "M3 7V4h3M18 4h3v3M21 17v3h-3M6 20H3v-3M7 8v8M10 8v8M13 8v8M16 8v8") }
    val Edit: ImageVector by lazy { mfpStrokeIcon("RecipeEdit", "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4") }
    val Leaf: ImageVector by lazy { mfpStrokeIcon("RecipeLeaf", "M5 19c8 0 14-6 14-14-8 0-14 6-14 14zM5 19l7-7") }
    val Trash: ImageVector by lazy { mfpStrokeIcon("RecipeTrash", "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3") }
    val Heart: ImageVector by lazy { mfpStrokeIcon("RecipeHeart", "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z") }
    val Plus: ImageVector by lazy { mfpStrokeIcon("RecipePlus", "M12 5v14M5 12h14") }
    val Diary: ImageVector by lazy { mfpStrokeIcon("RecipeDiary", "M6 4h11a1 1 0 0 1 1 1v15H7a1 1 0 0 1-1-1zM9 8h6M9 12h6") }
    /** Warning triangle of the restriction banner (prototype Receitas, `detalhe`). */
    val Warning: ImageVector by lazy { mfpStrokeIcon("RecipeWarning", "M12 9v4M12 16.5v.5M10.3 4.2 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z") }
}

/** What a recipe screen draws while it loads for the first time: the shape of its own content. */
internal enum class RecipesShape { Cards, Item, List }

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
    Box(modifier.fillMaxSize()) {
    Scaffold(
        modifier = Modifier.fillMaxSize(),
        containerColor = MfpTheme.colors.bgApp,
        topBar = {
            // The bar lines up with the 720 dp reading column, as the prototype's top bar does on wide windows.
            val barMargin = if (mfpCompactWindow()) 16.dp else 24.dp
            Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.TopCenter) {
                MfpTopBar(
                    title = title,
                    overline = stringResource(R.string.nav_nutrition),
                    large = true,
                    onBack = if (back) onBack ?: navigator::back else null,
                    backLabel = stringResource(R.string.common_back),
                    actions = actions,
                    modifier = Modifier.widthIn(max = 720.dp + barMargin * 2),
                )
            }
        },
        bottomBar = { dock?.invoke() },
        floatingActionButton = { fab?.invoke() },
        // With a dock the Snackbar sits above it; without one it floats over the content and the FAB, as proto.css
        // `.proto-snackbar` (84 dp from the bottom, 20 dp above the tab bar on the phone's root screens).
        snackbarHost = { if (dock != null) MfpSnackbarHost(snackbar, wideBottom = 84.dp) },
    ) { padding ->
        BoxWithConstraints(Modifier.fillMaxSize().padding(padding)) {
            val margin = if (mfpCompactWindow()) 16.dp else 24.dp
            Column(
                Modifier.fillMaxSize().verticalScroll(rememberDestinationScrollState()).padding(start = margin, end = margin, top = 8.dp, bottom = if (fab != null) 96.dp else 24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Column(Modifier.widthIn(max = 720.dp).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(gap), content = content)
            }
        }
    }
    if (dock == null) {
        val bottom = if (!back && mfpCompactWindow()) 20.dp else 84.dp
        MfpSnackbarHost(snackbar, Modifier.align(Alignment.BottomCenter).padding(bottom = bottom), wideBottom = 84.dp)
    }
    }
}

/**
 * First load of a recipe screen: nothing for 300 ms, then the skeleton of its own content (RF-APP-DADOS-001 C02 to C04,
 * RN-APP-DADOS-007). `Cards`: the recipes in the columns of the list; `Item`: the panel, the title and the ingredients;
 * `List`: rows of foods. [what] names it for screen readers.
 */
@Composable
internal fun RecipesLoading(shape: RecipesShape, what: String = stringResource(R.string.recipes_title)) {
    val label = stringResource(R.string.shell_loading_module, what)
    MfpFirstLoad(loading = true) {
        when (shape) {
            RecipesShape.Cards -> MfpSkeleton(label) { still -> RecipeGrid(List(6) { it }) { MfpSkeletonCard(still, Modifier.fillMaxHeight()) } }
            RecipesShape.Item -> MfpSkeletonDetail(label)
            RecipesShape.List -> MfpSkeletonList(label, leading = false, chip = false)
        }
    }
}

@Composable
internal fun RecipesLoadError(onRetry: (() -> Unit)?, onReconnect: (() -> Unit)? = onRetry) =
    MfpLoadError(stringResource(R.string.common_load_error), stringResource(R.string.data_offline_action), stringResource(R.string.common_retry), onRetry, onReconnect)

/** Small note under a block: 13 sp, secondary. */
@Composable
internal fun Note(text: String, modifier: Modifier = Modifier) {
    Text(text, modifier.fillMaxWidth(), color = MfpTheme.colors.textSecondary, fontSize = 13.sp, lineHeight = 18.2.sp)
}

/** Group heading ("INGREDIENTES" in the form, sx-group): 12 sp 700 uppercase, 0.06 em tracking, secondary, 6 dp above. */
@Composable
internal fun GroupHeading(text: String, modifier: Modifier = Modifier) {
    Text(
        text.uppercase(),
        modifier.fillMaxWidth().padding(top = 6.dp).semantics { heading() },
        color = MfpTheme.colors.textSecondary, fontSize = 12.sp, lineHeight = 15.6.sp, fontWeight = FontWeight.Bold, letterSpacing = 0.72.sp,
    )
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
    Text(text, Modifier.semantics { heading() }, color = MfpTheme.colors.textPrimary, fontSize = 16.sp, lineHeight = 20.8.sp, fontWeight = FontWeight.Bold)
}

/** "620 kcal por porção" big number, a note on the right and, optionally, the calorie split. */
@Composable
internal fun CaloriePanel(values: Macros, note: String, split: Boolean = true) {
    val caloriesLabel = stringResource(R.string.nutrition_calories)
    Panel(Modifier.semantics(mergeDescendants = false) { contentDescription = caloriesLabel }) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                // sx-big: Fraunces 600 34/1.1, the unit in DM Sans 500 14.
                Text(
                    RecipesFormat.kcal(values.kcal),
                    Modifier.cssLineBox(37.4.sp),
                    style = MaterialTheme.typography.displayLarge.copy(fontSize = 34.sp, lineHeight = 37.4.sp, fontFeatureSettings = "tnum"),
                    color = MfpTheme.colors.textPrimary,
                )
                Text(stringResource(R.string.recipes_per_serving_unit), Modifier.padding(bottom = 5.dp), color = MfpTheme.colors.textSecondary, fontSize = 14.sp, fontWeight = FontWeight.Medium)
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

/** RF-ALI-RESTRICAO-005 C02: "Contém leite · Guilherme" when the user excludes it, "Contém ovo" otherwise; "Na família" first ([inFamily]). */
@Composable
internal fun AllergenBadges(allergens: List<String>, excluded: List<String>, member: String, inFamily: Boolean = false) {
    if (allergens.isEmpty() && !inFamily) return
    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        if (inFamily) MfpBadge(stringResource(R.string.recipes_in_family), tone = MfpTone.Success)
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
    val saturated = stringResource(R.string.nutrition_saturated)
    val unsaturated = stringResource(R.string.nutrition_unsaturated)
    // A child row under its parent goes by its short name, as the prototype ("Saturada" under Gordura).
    fun name(id: String) = when (id) {
        "saturated-fat" -> saturated
        "unsaturated-fat" -> unsaturated
        else -> RecipesFormat.nutrientName(id)
    }
    fun label(id: String) = if (id in partial) "${name(id)} *" else name(id)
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
    // The danger action is red as a whole, title included (prototype Receitas, `acoes`).
    CompositionLocalProvider(LocalContentColor provides tint) {
        MfpListItem(title = title, leading = { Icon(icon, contentDescription = null, tint = tint, modifier = Modifier.size(22.dp)) }, onClick = onClick)
    }
}

/** The shopping list opens from every section of Alimentação; "Voltar" comes back to the section it was opened from (RF-ALI-COMPRAS-008). */
@Composable
internal fun ShoppingListButton() {
    val navigator = LocalMfpNavigator.current
    MfpIconButton(RecipeIcons.Cart, stringResource(R.string.shopping_title), { navigator.navigate(MfpRoute.ShoppingList) })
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
    RecipesNotice.AddedToFamily -> context.getString(R.string.recipes_added_to_family)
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
    "recipe-not-found", "base-recipe-not-found" -> stringResource(R.string.recipes_not_found)
    else -> stringResource(R.string.foods_error_generic)
}

/**
 * Lays the content out [amount] shorter at the top and at the bottom: the 48 dp touch targets around 40 dp chips take no
 * room in the prototype (`.mfp-chip::before { inset: -4px 0 }`), so the row keeps the 16 dp gaps of the stack around it.
 */
internal fun Modifier.trimVertical(amount: Dp): Modifier = trimVertical(amount, amount)

/** As [trimVertical], with a different trim at the [top] and at the [bottom]. */
internal fun Modifier.trimVertical(top: Dp, bottom: Dp): Modifier = layout { measurable, constraints ->
    val t = top.roundToPx()
    val placeable = measurable.measure(constraints)
    val height = (placeable.height - t - bottom.roundToPx()).coerceAtLeast(0)
    layout(placeable.width, height) { placeable.place(0, -t) }
}
