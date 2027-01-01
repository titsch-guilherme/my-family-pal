package com.myfamilypal.feature.foods.adapters.inbound

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectableGroup
import com.myfamilypal.core.designsystem.components.MfpFilterChip
import com.myfamilypal.core.designsystem.components.MfpLoadError
import com.myfamilypal.core.designsystem.components.MfpMiniAvatar
import com.myfamilypal.feature.foods.domain.FoodsContext
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.size
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.layout
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.text
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpFirstLoad
import com.myfamilypal.core.designsystem.components.MfpPickerField
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpSectionNav
import com.myfamilypal.core.designsystem.components.MfpSkeleton
import com.myfamilypal.core.designsystem.components.MfpSkeletonCard
import com.myfamilypal.core.designsystem.components.MfpSkeletonDetail
import com.myfamilypal.core.designsystem.components.MfpSkeletonShape
import com.myfamilypal.core.designsystem.components.MfpSnackbarHost
import com.myfamilypal.core.designsystem.components.MfpSnackbarVisuals
import androidx.compose.material3.SnackbarResult
import kotlinx.coroutines.launch
import com.myfamilypal.core.designsystem.components.MfpSpinner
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
import com.myfamilypal.feature.foods.R
import kotlinx.coroutines.flow.Flow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.vector.addPathNodes
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.compose.LifecycleResumeEffect

// Pieces shared by the food screens: frame, icons, effects and error texts.

/** Line icons of the Alimentos prototype (24x24, stroke 2). */
internal object FoodIcons {
    /** Shopping cart, as the menu draws it (prototype Cardapio). */
    val Cart: ImageVector by lazy { mfpStrokeIcon("FoodCart", "M3 4h2.2l2.3 11h10.2l2-8H6.2M9 20h.01M17 20h.01") }
    val More: ImageVector by lazy { mfpStrokeIcon("FoodMore", "M5 12h.01M12 12h.01M19 12h.01", 2.5f) }
    val Search: ImageVector by lazy { mfpStrokeIcon("FoodSearch", "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4") }
    val Edit: ImageVector by lazy { mfpStrokeIcon("FoodEdit", "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4") }
    val Measure: ImageVector by lazy { mfpStrokeIcon("FoodMeasure", "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2") }
    val Calendar: ImageVector by lazy { mfpStrokeIcon("FoodCalendar", "M5 5h14v15H5zM5 9h14M9 3v4M15 3v4") }
    val Leaf: ImageVector by lazy { mfpStrokeIcon("FoodLeaf", "M5 19c8 0 14-6 14-14-8 0-14 6-14 14zM5 19l7-7") }
    val Target: ImageVector by lazy { mfpStrokeIcon("FoodTarget", "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01") }
    val Barcode: ImageVector by lazy { mfpStrokeIcon("FoodBarcode", "M3 7V4h3M18 4h3v3M21 17v3h-3M6 20H3v-3M7 8v8M10 8v8M13 8v8M16 8v8") }
    val Flash: ImageVector by lazy { mfpStrokeIcon("FoodFlash", "M13 3L5 14h6l-1 7 8-11h-6z") }
    val Keypad: ImageVector by lazy { mfpStrokeIcon("FoodKeypad", "M3 7h18v10H3zM7 11h.01M11 11h.01M15 11h.01M7 14h10") }
    val CopyDay: ImageVector by lazy { mfpStrokeIcon("FoodCopyDay", "M8 8h11v12H8zM5 16V4h11") }
    val Restore: ImageVector by lazy { mfpStrokeIcon("FoodRestore", "M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7") }
    val Swap: ImageVector by lazy { mfpStrokeIcon("FoodSwap", "M4 7h13l-3-3M20 17H7l3 3") }
    val Trash: ImageVector by lazy { mfpStrokeIcon("FoodTrash", "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3") }
    val Plus: ImageVector by lazy { mfpStrokeIcon("FoodPlus", "M12 5v14M5 12h14") }
    private const val HEART = "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"
    val Heart: ImageVector by lazy { mfpStrokeIcon("FoodHeart", HEART) }

    /** The heart of a favorite: the same path, filled with the current color. */
    val HeartFilled: ImageVector by lazy {
        ImageVector.Builder("FoodHeartFilled", 24.dp, 24.dp, 24f, 24f).apply {
            addPath(addPathNodes(HEART), fill = SolidColor(Color.Black), stroke = SolidColor(Color.Black), strokeLineWidth = 2f, strokeLineCap = StrokeCap.Round, strokeLineJoin = StrokeJoin.Round)
        }.build()
    }
}

internal const val FOODS_SPINNER_TAG = "foods-spinner"

/** What a food screen draws while it loads for the first time: the shape of its own content. */
internal enum class FoodsShape { List, Item, Day }

/**
 * Frame of a food screen: fixed TopBar, scrollable body (16 dp margins on the phone, 24 dp from 600 dp) in a 720 dp
 * reading column, optional dock at the bottom and floating action. The bar lines up with the reading column
 * and carries the large title under "Alimentação", as every prototype of the module.
 */
@Composable
internal fun FoodsFrame(
    title: String,
    snackbar: SnackbarHostState,
    modifier: Modifier = Modifier,
    // The Alimentação prototypes put "Alimentação" above every title unless the state says otherwise.
    overline: String? = stringResource(R.string.nav_nutrition),
    back: Boolean = true,
    onBack: (() -> Unit)? = null,
    // Every Alimentação prototype draws mfp-top-bar--large: h1 28 sp, wrapping.
    large: Boolean = true,
    actions: (@Composable () -> Unit)? = null,
    dock: (@Composable () -> Unit)? = null,
    fab: (@Composable () -> Unit)? = null,
    gap: Dp = 16.dp,
    maxWidth: Dp = 720.dp,
    scroll: androidx.compose.foundation.ScrollState? = null,
    content: @Composable ColumnScope.() -> Unit,
) {
    val navigator = LocalMfpNavigator.current
    val scrollState = scroll ?: rememberDestinationScrollState()
    Scaffold(
        modifier = modifier,
        containerColor = MfpTheme.colors.bgApp,
        topBar = {
            // The bar lines up with the content column (prototypes at expanded and large: title over the 720 dp column).
            val barMargin = if (mfpCompactWindow()) 16.dp else 24.dp
            Box(Modifier.fillMaxWidth().background(MfpTheme.colors.bgApp), contentAlignment = Alignment.TopCenter) {
                MfpTopBar(
                    title = title,
                    modifier = Modifier.widthIn(max = maxWidth + barMargin * 2),
                    overline = overline,
                    large = large,
                    onBack = if (back) onBack ?: navigator::back else null,
                    backLabel = stringResource(R.string.common_back),
                    actions = actions,
                )
            }
        },
        bottomBar = { dock?.invoke() },
        floatingActionButton = { if (snackbar.currentSnackbarData == null) fab?.invoke() },
        // As the Alimentação prototypes (proto-snackbar, `bottom: 84px`): with nothing at the bottom of the screen, the
        // snackbar floats 84 dp up, where the FAB or the TabBar would be, instead of on the edge.
        // With a FAB, the prototypes (Alimentos `adicionado`) show the snackbar in its place, 16 dp above the bottom.
        snackbarHost = { MfpSnackbarHost(snackbar, Modifier.padding(bottom = if (dock == null && fab == null) 84.dp else if (fab != null && dock == null) 16.dp else 0.dp), wideBottom = 84.dp) },
    ) { padding ->
        BoxWithConstraints(Modifier.fillMaxSize().padding(padding)) {
            val margin = if (mfpCompactWindow()) 16.dp else 24.dp
            Column(
                Modifier.fillMaxSize().verticalScroll(scrollState).padding(start = margin, end = margin, top = 8.dp, bottom = if (fab != null) 96.dp else 24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Column(Modifier.widthIn(max = maxWidth).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(gap), content = content)
            }
        }
    }
}

/**
 * First load of a food screen: nothing for 300 ms, then the skeleton of its own content (RF-APP-DADOS-001 C02 to C04,
 * RN-APP-DADOS-007). `List`: cards; `Item`: the nutrition panel and lines (a food, an entry, a meal); `Day`: the summary
 * of the day and its four meals. [what] names it for screen readers.
 */
@Composable
internal fun FoodsLoading(shape: FoodsShape = FoodsShape.List, what: String = stringResource(R.string.foods_title)) {
    val label = stringResource(R.string.shell_loading_module, what)
    MfpFirstLoad(loading = true) {
        when (shape) {
            FoodsShape.List -> MfpSkeleton(label) { still -> repeat(5) { MfpSkeletonCard(still) } }
            FoodsShape.Item -> MfpSkeletonDetail(label)
            FoodsShape.Day -> MfpSkeleton(label) { still ->
                MfpSkeletonShape(MfpSkeletonShape.Block, still, Modifier.height(180.dp))
                repeat(4) { MfpSkeletonCard(still) }
            }
        }
    }
}

/** An action in progress inside a screen that is already open (looking up a scanned code). */
@Composable
internal fun FoodsWorking() {
    Box(Modifier.fillMaxWidth().padding(vertical = 48.dp), contentAlignment = Alignment.Center) {
        val label = stringResource(R.string.common_loading)
        MfpSpinner(Modifier.size(32.dp).semantics { contentDescription = label }.testTag(FOODS_SPINNER_TAG))
    }
}

@Composable
internal fun FoodsLoadError(onRetry: (() -> Unit)?, onReconnect: (() -> Unit)? = onRetry) =
    MfpLoadError(stringResource(R.string.common_load_error), stringResource(R.string.data_offline_action), stringResource(R.string.common_retry), onRetry, onReconnect)

/** Group heading of a list ("Da família (3)", "Catálogo base"): 14 sp 600, secondary. */
@Composable
internal fun GroupHeading(text: String, modifier: Modifier = Modifier) {
    Text(
        text,
        modifier.fillMaxWidth().padding(top = 4.dp).semantics { heading() },
        color = MfpTheme.colors.textSecondary,
        fontSize = 14.sp,
        fontWeight = FontWeight.SemiBold,
    )
}

/**
 * List group title (mfp-nutri-group: "RECENTES", "DA FAMÍLIA (3)"): 12 sp 700 uppercase, 0.06 em tracking, secondary.
 * Uppercase is only the look (CSS text-transform on the web): screen readers and tests get the catalog text.
 */
@Composable
internal fun NutriGroup(text: String, modifier: Modifier = Modifier, top: androidx.compose.ui.unit.Dp = 6.dp) {
    Text(
        text.uppercase(),
        modifier.fillMaxWidth().padding(top = top).clearAndSetSemantics { heading(); this.text = AnnotatedString(text) },
        color = MfpTheme.colors.textSecondary, fontSize = 12.sp, lineHeight = 15.6.sp, fontWeight = FontWeight.Bold, letterSpacing = 0.72.sp,
    )
}

/**
 * A row of chips as the prototype lays it out: 40 dp pills 8 dp apart. Each chip keeps its 48 dp touch target, which
 * overlaps the neighbour row by 4 dp instead of pushing the rows apart.
 */
internal fun Modifier.chipRows(): Modifier = layout { measurable, constraints ->
    val slack = 4.dp.roundToPx()
    val p = measurable.measure(constraints)
    layout(p.width, (p.height - 2 * slack).coerceAtLeast(0)) { p.place(0, -slack) }
}

/** A small button in a column: 40 dp in the layout, as `mfp-button--sm`, while its touch target overflows it. */
internal fun Modifier.smallInColumn(): Modifier = layout { measurable, constraints ->
    val p = measurable.measure(constraints.copy(minHeight = 0))
    val h = minOf(p.height, 40.dp.roundToPx())
    layout(p.width, h) { p.place(0, (h - p.height) / 2) }
}

/** The big number of a panel (prototypes' `sx-big`: 600 34/1.1 display, tabular figures). */
@Composable
internal fun BigNumber(text: String, modifier: Modifier = Modifier) {
    Text(
        text,
        modifier.cssLineBox(37.4.sp),
        color = MfpTheme.colors.textPrimary,
        style = androidx.compose.material3.MaterialTheme.typography.displayLarge.copy(fontSize = 34.sp, lineHeight = 37.4.sp, fontFeatureSettings = "tnum"),
    )
}

/** Small note under a block ("Fonte: catálogo base…"): 13 sp, secondary. */
@Composable
internal fun Note(text: String, modifier: Modifier = Modifier) {
    Text(text, modifier.fillMaxWidth(), color = MfpTheme.colors.textSecondary, fontSize = 13.sp, lineHeight = 18.sp)
}

/** The shopping list opens from every section of Alimentação; "Voltar" comes back to the section it was opened from (RF-ALI-COMPRAS-008). */
@Composable
internal fun ShoppingListButton() {
    val navigator = LocalMfpNavigator.current
    MfpIconButton(FoodIcons.Cart, stringResource(R.string.shopping_title), { navigator.navigate(MfpRoute.ShoppingList) })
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
internal fun CollectEffects(effects: Flow<FoodsEffect>, snackbar: SnackbarHostState) {
    val navigator = LocalMfpNavigator.current
    val context = LocalContext.current
    val undo = stringResource(R.string.nutrition_undo)
    val viewDiary = stringResource(R.string.add_food_view_diary)
    LaunchedEffect(effects) {
        effects.collect { effect ->
            when (effect) {
                is FoodsEffect.Navigate -> navigator.navigate(effect.route)
                FoodsEffect.Back -> navigator.back()
                is FoodsEffect.Snackbar -> snackbar.showSnackbar(noticeText(context, effect.notice))
                is FoodsEffect.Undoable -> launch {
                    val result = snackbar.showSnackbar(MfpSnackbarVisuals(noticeText(context, effect.notice), actionLabel = undo))
                    if (result == SnackbarResult.ActionPerformed) effect.undo()
                }
                is FoodsEffect.Logged -> launch {
                    val result = snackbar.showSnackbar(MfpSnackbarVisuals(noticeText(context, effect.notice), actionLabel = viewDiary))
                    if (result == SnackbarResult.ActionPerformed) {
                        effect.onView()
                        navigator.replace(effect.diary)
                    }
                }
            }
        }
    }
}

/**
 * Tells when the person goes to another screen of the app ([left]) and when this one is the open one again ([inFront]): as the
 * change starts, and not when this one is gone, at the end of its animation, or an answer in between would speak on a screen
 * that is going away. Turning the device, or leaving the app, pauses the activity as well, and is not leaving.
 */
@Composable
internal fun LeavingScreen(inFront: () -> Unit, left: () -> Unit) {
    val activity = LocalContext.current.activity()
    LifecycleResumeEffect(Unit) {
        inFront()
        onPauseOrDispose {
            if ((activity as? LifecycleOwner)?.lifecycle?.currentState?.isAtLeast(Lifecycle.State.RESUMED) != false) left()
        }
    }
}

/** Shows the message another screen left (e.g. "Alimento salvo." after going back). */
@Composable
internal fun ShowNotice(take: () -> FoodsNotice?, snackbar: SnackbarHostState) {
    val context = LocalContext.current
    LaunchedEffect(Unit) { take()?.let { snackbar.showSnackbar(noticeText(context, it)) } }
}

internal fun noticeText(context: android.content.Context, notice: FoodsNotice): String = noticeText(context.resources, notice)

internal fun noticeText(context: android.content.res.Resources, notice: FoodsNotice): String = when (notice) {
    is FoodsNotice.AddedToFamily -> context.getString(R.string.foods_added_to_family, notice.name)
    FoodsNotice.Saved, is FoodsNotice.CreatedWithCode -> context.getString(R.string.foods_saved)
    FoodsNotice.Deleted -> context.getString(R.string.foods_deleted)
    FoodsNotice.MeasureAdded -> context.getString(R.string.foods_measure_added)
    FoodsNotice.AllergensSaved -> context.getString(R.string.foods_allergens_saved)
    FoodsNotice.MenuMealsSaved -> context.getString(R.string.foods_menu_meals_saved)
    FoodsNotice.ItemRemoved -> context.getString(R.string.diary_item_removed)
    FoodsNotice.EntryRestored -> context.getString(R.string.diary_entry_restored)
    is FoodsNotice.PlannedLogged -> context.getString(
        R.string.diary_planned_logged,
        DiaryFormat.mealName(context, notice.meal),
        notice.name,
        notice.amount,
    )
    FoodsNotice.TargetsSaved -> context.getString(R.string.targets_saved)
    FoodsNotice.TargetsRemoved -> context.getString(R.string.targets_removed)
    FoodsNotice.RestrictionsSaved -> context.getString(R.string.restrictions_saved)
    is FoodsNotice.Logged -> FoodsFormat.lower(DiaryFormat.mealName(context, notice.meal)).let { meal ->
        if (notice.name != null) context.getString(R.string.add_food_logged_one, notice.name, meal) else context.getString(R.string.add_food_logged_count, notice.count.toString(), meal)
    }
    is FoodsNotice.Copied -> FoodsFormat.lower(DiaryFormat.mealName(context, notice.meal)).let { meal ->
        if (notice.count == 1) context.getString(R.string.diary_copied_count_one, meal) else context.getString(R.string.diary_copied_count, notice.count.toString(), meal)
    }
    FoodsNotice.Offline -> context.getString(R.string.data_offline_action)
    is FoodsNotice.NotLogged -> when {
        notice.restriction -> if (notice.name != null) context.getString(R.string.add_food_not_logged_restriction, notice.name) else context.getString(R.string.add_food_not_logged_restriction_count, notice.count.toString())
        notice.name != null -> context.getString(R.string.add_food_not_logged, notice.name)
        else -> context.getString(R.string.add_food_not_logged_count, notice.count.toString())
    }
}

/** Text of a refused command (problem+json `code`); anything unknown is a generic failure, as the web's `error-text.ts`. */
@Composable
internal fun commandErrorText(error: ActionError): String = when (error.code) {
    "network" -> stringResource(R.string.common_network)
    "adult-required", "user-required" -> stringResource(R.string.foods_error_adult_required)
    "macros-over-100" -> stringResource(R.string.foods_error_macros_over100)
    "too-many-measures" -> stringResource(R.string.foods_error_too_many_measures)
    "measure-exists" -> stringResource(R.string.foods_error_measure_exists)
    "base-food-inactive", "base-food-not-found" -> stringResource(R.string.foods_error_base_food_inactive)
    "food-not-found" -> stringResource(R.string.foods_not_found)
    "concurrent-update" -> stringResource(R.string.foods_error_concurrent)
    "barcode-in-family" -> stringResource(R.string.foods_error_barcode_taken)
    "food-in-recipe" -> stringResource(R.string.foods_error_in_recipes, FoodsFormat.joinNames(error.details.map { "“$it”" }))
    "food-in-composite" -> stringResource(R.string.foods_error_in_composites, FoodsFormat.joinNames(error.details.map { "“$it”" }))
    "composite-cycle" -> stringResource(R.string.foods_error_composite_cycle)
    "composite-food" -> stringResource(R.string.foods_error_composite_food)
    "serving-too-large" -> stringResource(R.string.foods_error_serving_too_large)
    "too-many-daily-foods" -> stringResource(R.string.targets_error_too_many_daily_foods)
    "targets-required" -> stringResource(R.string.targets_error_targets_required)
    "already-in-family" -> stringResource(R.string.foods_already_in_family)
    else -> stringResource(R.string.foods_error_generic)
}

/** A choice field (category, kind of measure), with the app's "Fechar". */
@Composable
internal fun PickerField(label: String, value: String, options: List<Pair<String, String>>, onPick: (String) -> Unit, modifier: Modifier = Modifier, onOpen: (() -> Unit)? = null) =
    MfpPickerField(label, value, options, onPick, stringResource(R.string.common_close), modifier, onOpen)

/**
 * Two columns of the Alimentação pages (.mfp-nutri-split / .sx-split): one column, or, from a 700 dp content column
 * (expanded and large windows), [left] at 2fr (at least 300 dp) and [right] at 3fr, 16 dp apart; [gap] between the
 * blocks of each column.
 */
@Composable
internal fun NutriSplit(
    gap: Dp = 16.dp,
    left: @Composable ColumnScope.() -> Unit,
    right: @Composable ColumnScope.() -> Unit,
) {
    androidx.compose.foundation.layout.BoxWithConstraints(Modifier.fillMaxWidth()) {
        if (maxWidth >= 700.dp) {
            val between = 16.dp
            val leftWidth = maxOf(300.dp, (maxWidth - between) * 2 / 5)
            androidx.compose.foundation.layout.Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(between), verticalAlignment = Alignment.Top) {
                Column(Modifier.width(leftWidth), verticalArrangement = Arrangement.spacedBy(gap), content = left)
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(gap), content = right)
            }
        } else {
            // In one column the two groups keep the split's own 16 dp between them.
            Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                Column(verticalArrangement = Arrangement.spacedBy(gap), content = left)
                Column(verticalArrangement = Arrangement.spacedBy(gap), content = right)
            }
        }
    }
}

/** Whose data (prototypes' `sx-members`): one chip per member, 40 dp with 2 dp above and 4 dp below. */
@Composable
internal fun MemberChips(context: FoodsContext, memberId: String, onPick: (String) -> Unit) {
    val members = context.members
    if (members.size < 2) return
    val whose = stringResource(R.string.nutrition_whose_data)
    Row(
        Modifier.fillMaxWidth().padding(top = 2.dp, bottom = 4.dp).chipRows().horizontalScroll(rememberScrollState()).selectableGroup().semantics { contentDescription = whose },
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        // Avatar tone by the member's place in the list, as in the health sections (prototype Diario).
        members.forEachIndexed { i, m ->
            MfpFilterChip(
                text = if (m.memberId == context.memberId) stringResource(R.string.nutrition_you) else m.displayName,
                selected = m.memberId == memberId,
                onClick = { onPick(m.memberId) },
                radio = true,
                avatar = { MfpMiniAvatar(m.displayName, tone = i % 4 + 1) },
            )
        }
    }
}
