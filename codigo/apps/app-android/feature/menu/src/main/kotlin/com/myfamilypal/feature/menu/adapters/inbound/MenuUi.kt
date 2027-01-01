package com.myfamilypal.feature.menu.adapters.inbound

import androidx.compose.foundation.ScrollState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.InlineTextContent
import androidx.compose.foundation.text.appendInlineContent
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.material3.Text
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.layout
import androidx.compose.ui.layout.onPlaced
import androidx.compose.ui.layout.positionInParent
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.Placeholder
import androidx.compose.ui.text.PlaceholderVerticalAlign
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.zIndex
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpBadge
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpFirstLoad
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.LocalMfpOnline
import com.myfamilypal.core.designsystem.components.MfpLoadError
import com.myfamilypal.core.designsystem.components.MfpMacro
import com.myfamilypal.core.designsystem.components.MfpMealCard
import com.myfamilypal.core.designsystem.components.MfpMealServing
import com.myfamilypal.core.designsystem.components.MfpProgressBar
import com.myfamilypal.core.designsystem.components.MfpSectionNav
import com.myfamilypal.core.designsystem.components.MfpSkeleton
import com.myfamilypal.core.designsystem.components.MfpSkeletonCard
import com.myfamilypal.core.designsystem.components.MfpSkeletonDetail
import com.myfamilypal.core.designsystem.components.MfpSkeletonList
import com.myfamilypal.core.designsystem.components.MfpSkeletonShape
import com.myfamilypal.core.designsystem.components.MfpSnackbarHost
import com.myfamilypal.core.designsystem.components.MfpSnackbarVisuals
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.MfpTopBar
import com.myfamilypal.core.designsystem.components.mfpCompactWindow
import com.myfamilypal.core.designsystem.components.mfpStrokeIcon
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalDestinationSections
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.core.navigation.rememberDestinationScrollState
import com.myfamilypal.feature.menu.R
import com.myfamilypal.feature.menu.domain.Coverage
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuMeal
import com.myfamilypal.feature.menu.domain.MenuRules
import java.time.LocalDate
import kotlin.math.roundToInt
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.launch

// Pieces shared by the menu screens: frame, icons, the family meal card, the coverage panel, effects and error texts.

/** Line icons of the Cardapio prototype (24x24, stroke 2). */
internal object MenuIcons {
    val More: ImageVector by lazy { mfpStrokeIcon("MenuMore", "M5 12h.01M12 12h.01M19 12h.01", 2.5f) }
    val Copy: ImageVector by lazy { mfpStrokeIcon("MenuCopy", "M8 8h11v12H8zM5 16V4h11") }
    val Calendar: ImageVector by lazy { mfpStrokeIcon("MenuCalendar", "M5 5h14v15H5zM5 10h14M9 3v4M15 3v4") }
    val Search: ImageVector by lazy { mfpStrokeIcon("MenuSearch", "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4") }
    /** Warning triangle of the menu banners (prototype Cardapio, `avisos` and `refeicao`). */
    val Warning: ImageVector by lazy { mfpStrokeIcon("MenuWarning", "M12 9v4M12 16.5v.5M10.3 4.2 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z") }
    /** Clock of the past week banner (prototype Cardapio, `semanaPassada`). */
    val Clock: ImageVector by lazy { mfpStrokeIcon("MenuClock", "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2") }
    /** Shopping list (prototype ListaDeCompras, and its icon in Cardapio's top bar). */
    val Cart: ImageVector by lazy { mfpStrokeIcon("MenuCart", "M3 4h2.2l2.3 11h10.2l2-8H6.2M9 20h.01M17 20h.01") }
    val Grip: ImageVector by lazy { mfpStrokeIcon("MenuGrip", "M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01") }
    val Remove: ImageVector by lazy { mfpStrokeIcon("MenuRemove", "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5") }
    val Check: ImageVector by lazy { mfpStrokeIcon("MenuCheck", "M5 12.5l4.5 4.5L19 7.5", 3f) }
    val Close: ImageVector by lazy { mfpStrokeIcon("MenuClose", "M6 6l12 12M18 6 6 18") }
    val Plus: ImageVector by lazy { mfpStrokeIcon("MenuPlus", "M12 5v14M5 12h14") }
    val MoveUp: ImageVector by lazy { mfpStrokeIcon("MenuMoveUp", "M12 19V5M6 11l6-6 6 6") }
    val MoveDown: ImageVector by lazy { mfpStrokeIcon("MenuMoveDown", "M12 5v14M6 13l6 6 6-6") }
}

/** What a menu screen draws while it loads for the first time: the shape of its own content. */
internal enum class MenuShape { Week, Day, Meal, List }

/** Pull to refresh of a menu screen. */
internal class MenuRefresh(val refreshing: Boolean, val onRefresh: () -> Unit)

/** Large TopBar with the overline "Alimentação", scrollable body (16 dp margins on the phone, 24 dp from 600 dp) in a 720 dp column. */
@Composable
internal fun MenuFrame(
    title: String,
    snackbar: SnackbarHostState,
    modifier: Modifier = Modifier,
    back: Boolean = true,
    actions: (@Composable () -> Unit)? = null,
    dock: (@Composable () -> Unit)? = null,
    gap: Dp = 16.dp,
    /** How far the snackbar is from the bottom, in every window: 24 on the prototypes with `proto-snackbar--no-tabbar`. */
    snackbarBottom: Dp? = null,
    refresh: MenuRefresh? = null,
    overline: String = stringResource(R.string.nav_nutrition),
    /** What "Voltar" does when it is not leaving the screen. */
    onBack: (() -> Unit)? = null,
    /** For what stays in sight while the page scrolls ([stayInSight]). */
    scroll: ScrollState = rememberDestinationScrollState(),
    content: @Composable ColumnScope.() -> Unit,
) {
    val navigator = LocalMfpNavigator.current
    Box(modifier.fillMaxSize()) {
        Scaffold(
            containerColor = MfpTheme.colors.bgApp,
            topBar = {
                // The bar lines up with the 720 dp reading column, as the prototype's top bar does on wide windows.
                val barMargin = if (mfpCompactWindow()) 16.dp else 24.dp
                Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.TopCenter) {
                    MfpTopBar(
                        title = title,
                        overline = overline,
                        large = true,
                        onBack = if (back) onBack ?: navigator::back else null,
                        backLabel = stringResource(R.string.common_back),
                        actions = actions,
                        modifier = Modifier.widthIn(max = 720.dp + barMargin * 2),
                    )
                }
            },
            bottomBar = { dock?.invoke() },
            // With a dock the Snackbar sits above it; without one it floats over the content, as proto.css
            // `.proto-snackbar` (84 dp from the bottom, 16 dp above the tab bar on the phone's root screens).
            snackbarHost = { if (dock != null) MfpSnackbarHost(snackbar, wideBottom = 84.dp) },
        ) { padding ->
            RefreshBox(refresh, Modifier.fillMaxSize().padding(padding)) {
                val margin = if (mfpCompactWindow()) 16.dp else 24.dp
                Column(
                    Modifier.fillMaxSize().verticalScroll(scroll).padding(start = margin, end = margin, top = CONTENT_TOP, bottom = 24.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Column(Modifier.widthIn(max = 720.dp).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(gap), content = content)
                }
            }
        }
        if (dock == null) {
            val bottom = snackbarBottom ?: if (!back && mfpCompactWindow()) 16.dp else 84.dp
            MfpSnackbarHost(snackbar, Modifier.align(Alignment.BottomCenter).padding(bottom = bottom), wideBottom = if (snackbarBottom == null) 84.dp else null)
        }
    }
}

private val CONTENT_TOP = 8.dp

/** `position: sticky; top: 0` for a child of [MenuFrame]'s column: it moves with the page until the top, and stays there over the rest. */
internal fun Modifier.stayInSight(scroll: ScrollState): Modifier = composed {
    var top by remember { mutableFloatStateOf(Float.MAX_VALUE) }
    val before = with(LocalDensity.current) { CONTENT_TOP.toPx() }
    zIndex(1f)
        .onPlaced { top = it.positionInParent().y + before }
        .offset { IntOffset(0, (scroll.value - top).coerceAtLeast(0f).roundToInt()) }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun RefreshBox(refresh: MenuRefresh?, modifier: Modifier, content: @Composable () -> Unit) {
    if (refresh == null) Box(modifier) { content() } else PullToRefreshBox(refresh.refreshing, refresh.onRefresh, modifier) { content() }
}

/**
 * First load of a menu screen: nothing for 300 ms, then the skeleton of its own content (RF-APP-DADOS-001 C02 to C04,
 * RN-APP-DADOS-007). `Week`: the coverage panel and the day's meal cards, side by side from 840 dp as the page; `Day`:
 * the title and the cards; `Meal`: one meal; `List`: the rows of a sheet. [what] names it for screen readers.
 */
@Composable
internal fun MenuLoading(shape: MenuShape, what: String = stringResource(R.string.nav_menu_section), modifier: Modifier = Modifier) {
    val label = stringResource(R.string.shell_loading_module, what)
    MfpFirstLoad(loading = true) {
        when (shape) {
            MenuShape.List -> MfpSkeletonList(label, modifier, leading = false, chip = false)
            MenuShape.Meal -> MfpSkeletonDetail(label, modifier)
            MenuShape.Day -> MfpSkeleton(label, modifier) { still -> DayCards(still) }
            MenuShape.Week -> MfpSkeleton(label, modifier) { still ->
                val coverage: @Composable () -> Unit = { MfpSkeletonShape(MfpSkeletonShape.Block, still, Modifier.height(180.dp)) }
                if (LocalConfiguration.current.screenWidthDp >= 840) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                        Column(Modifier.weight(2f)) { coverage() }
                        Column(Modifier.weight(3f), verticalArrangement = Arrangement.spacedBy(12.dp)) { DayCards(still) }
                    }
                } else {
                    coverage()
                    DayCards(still)
                }
            }
        }
    }
}

/** The title of a day and its meal cards. */
@Composable
private fun DayCards(still: Boolean) {
    MfpSkeletonShape(MfpSkeletonShape.Title, still)
    repeat(3) { MfpSkeletonCard(still) }
}

@Composable
internal fun MenuLoadError(onRetry: (() -> Unit)?, onReconnect: (() -> Unit)? = onRetry) =
    MfpLoadError(stringResource(R.string.common_load_error), stringResource(R.string.data_offline_action), stringResource(R.string.common_retry), onRetry, onReconnect)

/** The same for a part of the screen, in a banner. */
@Composable
internal fun loadErrorText() = stringResource(if (LocalMfpOnline.current) R.string.common_load_error else R.string.data_offline_action)

/** Small note: 13 sp, secondary. */
@Composable
internal fun Note(text: String, modifier: Modifier = Modifier) {
    Text(text, modifier.fillMaxWidth(), color = MfpTheme.colors.textSecondary, fontSize = 13.sp, lineHeight = 18.sp)
}

/** Day group heading ("SÁBADO, 12 · HOJE", mfp-nutri-group): 12 sp 700 uppercase, 0.06 em tracking, secondary, 6 dp above. */
@Composable
internal fun GroupHeading(text: String) {
    Text(
        text.uppercase(),
        Modifier.fillMaxWidth().padding(top = 6.dp).semantics { heading() },
        color = MfpTheme.colors.textSecondary, fontSize = 12.sp, lineHeight = 15.6.sp, fontWeight = FontWeight.Bold, letterSpacing = 0.72.sp,
    )
}

/** Surface block (mfp-nutri-panel): 16 dp corners, 1 dp border, padding 16, gap 12; [label] names the region. */
@Composable
internal fun Panel(label: String? = null, modifier: Modifier = Modifier, gap: Dp = 12.dp, content: @Composable ColumnScope.() -> Unit) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(16.dp)
    Column(
        modifier.fillMaxWidth().background(c.bgSurface, shape).border(1.dp, c.borderDefault, shape).padding(16.dp)
            .then(if (label != null) Modifier.semantics { contentDescription = label } else Modifier),
        verticalArrangement = Arrangement.spacedBy(gap),
        content = content,
    )
}

@Composable
internal fun PanelHeading(text: String) {
    Text(text, Modifier.semantics { heading() }, color = MfpTheme.colors.textPrimary, fontSize = 16.sp, lineHeight = 20.8.sp, fontWeight = FontWeight.SemiBold)
}

/** Avatar tones in the family's order, as the prototype (G tone 1, M tone 2, L tone 4). */
private val TONES = listOf(1, 2, 4, 3)
internal fun toneOf(context: MenuContext, memberId: String) = TONES[maxOf(0, context.members.indexOfFirst { it.memberId == memberId }) % TONES.size]

/** "620 kcal por porção", or "1 xícara por porção · 90 kcal" of a food alone (RF-ALI-ALIMENTO-019). */
@Composable
internal fun perServingText(meal: MenuMeal): String {
    val kcal = MenuFormat.kcal(meal.perServing.kcal)
    return meal.serving?.takeIf { meal.items.size <= 1 }?.let { stringResource(R.string.menu_food_per_serving, MenuFormat.foodPortion(LocalContext.current.resources, it), kcal) }
        ?: stringResource(R.string.nutrition_kcal_per_serving, kcal)
}

/** A meal of the family menu (MealCard): servings of each member; [onAdjust] shows the "Ajustar" button. */
@Composable
internal fun FamilyMealCard(meal: MenuMeal, context: MenuContext, onAdjust: (() -> Unit)? = null) {
    val res = LocalContext.current.resources
    val s = MenuFormat.macroShares(meal.perServing)
    val name = MenuFormat.mealTitle(res, meal)
    val units by UnitsInUse.state.collectAsStateWithLifecycle()
    MfpMealCard(
        time = MenuFormat.mealName(res, meal.meal),
        name = name,
        kcal = perServingText(meal),
        macros = listOf(
            MfpMacro(MfpMacro.Kind.Proteina, s.protein.toFloat(), "${stringResource(R.string.nutrition_protein)} ${s.protein}%"),
            MfpMacro(MfpMacro.Kind.Carboidrato, s.carbs.toFloat(), "${stringResource(R.string.nutrition_carbs)} ${s.carbs}%"),
            MfpMacro(MfpMacro.Kind.Gordura, s.fat.toFloat(), "${stringResource(R.string.nutrition_fat)} ${s.fat}%"),
        ),
        macrosLabel = stringResource(R.string.menu_macro_bar_label, s.protein.toString(), s.carbs.toString(), s.fat.toString()),
        servings = context.members.map { m ->
            val servings = MenuRules.servingOf(meal, m.memberId)
            val text = MenuFormat.servingText(servings)
            MfpMealServing(m.displayName, text, toneOf(context, m.memberId), stringResource(R.string.menu_serving_chip, m.displayName, text, MenuFormat.servingUnit(res, servings)))
        },
        action = onAdjust?.let { adjust -> { MfpIconButton(MenuIcons.More, stringResource(R.string.menu_adjust_named, name), adjust) } },
        note = MenuFormat.ownAmounts(res, meal, context.memberId, us = units.food == UnitChoice.Food.Us),
    )
}

/** "Cobertura das metas hoje": one row per member; members without target say so (RF-ALI-CARDAPIO-003). */
@Composable
internal fun CoveragePanel(context: MenuContext, coverage: List<Coverage>, date: LocalDate, title: String) {
    val res = LocalContext.current.resources
    val visible = if (context.canEdit) context.members else context.members.filter { it.memberId == context.memberId }
    Panel(title) {
        PanelHeading(title)
        visible.forEach { m ->
            val c = coverage.firstOrNull { it.memberId == m.memberId && it.date == date }
            val name = MenuFormat.memberName(res, context.members, m.memberId, context.memberId)
            if (c == null) {
                // The note follows the row as its own line of the panel (prototype Cardapio, `semana`).
                Column(Modifier.testTag("coverage-${m.memberId}").padding(top = 1.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                    CoverageRow(name, stringResource(R.string.menu_no_target))
                    Note(stringResource(R.string.menu_no_target_note, m.displayName))
                }
            } else {
                val pct = MenuFormat.pct(c.kcal)
                val macros = coveredMacros(c)
                val met = MenuRules.isTargetMet(c)
                Column(Modifier.testTag("coverage-${m.memberId}${if (met) "-met" else ""}").padding(top = 1.dp)) {
                    CoverageRow(name, if (c.hasKcalTarget) stringResource(R.string.menu_coverage_percent, pct) else "", met)
                    if (c.hasKcalTarget) MfpProgressBar(stringResource(R.string.menu_member_coverage, name, pct), Modifier.padding(top = 2.dp), value = (c.kcal / 100).toFloat().coerceIn(0f, 1f), showLabel = false)
                    if (macros.isNotEmpty()) MacroCoverage(macros, Modifier.fillMaxWidth().padding(top = 4.dp))
                }
            }
        }
    }
}

/** "Prot. 101%", with whether the macro is met. */
@Composable
internal fun coveredMacros(c: Coverage): List<Pair<String, Boolean>> = listOfNotNull(
    c.protein?.let { stringResource(R.string.menu_protein_coverage, MenuFormat.pct(it)) to MenuRules.isMet(it) },
    c.carbs?.let { stringResource(R.string.menu_carbs_coverage, MenuFormat.pct(it)) to MenuRules.isMet(it) },
    c.fat?.let { stringResource(R.string.menu_fat_coverage, MenuFormat.pct(it)) to MenuRules.isMet(it) },
)

@Composable
private fun CoverageRow(name: String, value: String, met: Boolean = false) {
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
        Text(name, color = MfpTheme.colors.textPrimary, fontSize = 15.sp, lineHeight = 21.sp)
        if (met) {
            // The seal and the percentage wrap in a narrow panel (prototype Cardapio, `sx-seal`).
            FlowRow(
                Modifier.padding(start = 12.dp, bottom = 4.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.End),
                verticalArrangement = Arrangement.spacedBy(4.dp),
                itemVerticalAlignment = Alignment.CenterVertically,
            ) {
                MfpBadge(stringResource(R.string.menu_target_met), tone = MfpTone.Success)
                if (value.isNotEmpty()) CoverageValue(value)
            }
        } else {
            CoverageValue(value)
        }
    }
}

@Composable
private fun CoverageValue(value: String) = Text(value, color = MfpTheme.colors.textSecondary, fontSize = 13.sp, lineHeight = 21.sp)

private val MetIcon by lazy { mfpStrokeIcon("MacroMet", "M5 12.5l4.5 4.5L19 7.5", strokeWidth = 3f) }

/** The macros of the coverage in one line; each met one (true) has the check, read as "Atendido", and the success colour. */
@Composable
internal fun MacroCoverage(macros: List<Pair<String, Boolean>>, modifier: Modifier = Modifier) {
    val success = MfpTheme.colors.successFg
    val metText = stringResource(R.string.menu_macro_met)
    val text = buildAnnotatedString {
        macros.forEachIndexed { i, (macro, met) ->
            if (i > 0) append(" · ")
            if (met) {
                withStyle(SpanStyle(color = success, fontWeight = FontWeight.Bold)) {
                    appendInlineContent(MET, "$metText ")
                    append(macro)
                }
            } else {
                append(macro)
            }
        }
    }
    val check = InlineTextContent(Placeholder(16.sp, 14.sp, PlaceholderVerticalAlign.TextCenter)) {
        Icon(MetIcon, contentDescription = null, tint = success, modifier = Modifier.padding(end = 2.dp).fillMaxSize())
    }
    Text(text, modifier, color = MfpTheme.colors.textSecondary, fontSize = 13.sp, lineHeight = 18.sp, inlineContent = mapOf(MET to check))
}

private const val MET = "met"

@Composable
internal fun SheetAction(icon: ImageVector?, title: String, enabled: Boolean = true, meta: String? = null, danger: Boolean = false, onClick: () -> Unit) {
    val tint = if (!enabled) MfpTheme.colors.textDisabled else if (danger) MfpTheme.colors.dangerFg else MfpTheme.colors.textPrimary
    MfpListItem(title = title, meta = meta, titleColor = if (danger) MfpTheme.colors.dangerFg else Color.Unspecified, leading = icon?.let { i -> { Icon(i, contentDescription = null, tint = tint) } }, enabled = enabled, onClick = onClick)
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
internal fun CollectEffects(effects: Flow<MenuEffect>, snackbar: SnackbarHostState) {
    val navigator = LocalMfpNavigator.current
    val context = LocalContext.current
    val viewList by rememberUpdatedState(stringResource(R.string.shopping_view_list))
    LaunchedEffect(effects) {
        effects.collect { effect ->
            when (effect) {
                is MenuEffect.Navigate -> {
                    navigator.navigate(effect.route)
                    effect.then?.let(navigator::navigate)
                }
                MenuEffect.Back -> navigator.back()
                // On its own, so that a message on screen does not hold the next navigation.
                is MenuEffect.Snackbar -> launch {
                    val text = noticeText(context.resources, effect.notice)
                    if (effect.notice is MenuNotice.Approved) {
                        // RF-ALI-COMPRAS-002 C01: approving fills the shopping list.
                        val result = snackbar.showSnackbar(MfpSnackbarVisuals(text, actionLabel = viewList))
                        if (result == SnackbarResult.ActionPerformed) navigator.navigate(MfpRoute.ShoppingList)
                    } else {
                        snackbar.showSnackbar(text)
                    }
                }
            }
        }
    }
}

/** The line of a dish with what to know before choosing it (`mfp-menu-notice`). */
@Composable
internal fun DishNotice(text: String) {
    Row(Modifier.padding(top = 2.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        Icon(MenuIcons.Warning, contentDescription = null, tint = MfpTheme.colors.warningFg, modifier = Modifier.size(16.dp))
        Text(text, color = MfpTheme.colors.warningFg, fontSize = 13.sp, lineHeight = 17.55.sp, fontWeight = FontWeight.Medium)
    }
}

/** Shows the message another screen left ("Refeição salva." after saving). */
@Composable
internal fun ShowNotice(take: () -> MenuNotice?, snackbar: SnackbarHostState) {
    val context = LocalContext.current
    LaunchedEffect(Unit) { take()?.let { snackbar.showSnackbar(noticeText(context.resources, it)) } }
}

internal fun noticeText(res: android.content.res.Resources, notice: MenuNotice): String = when (notice) {
    is MenuNotice.Generated -> res.getString(R.string.menu_generated, MenuFormat.weekRangeShort(res, notice.weekStart))
    is MenuNotice.Approved -> res.getString(R.string.menu_approved, MenuFormat.weekRangeShort(res, notice.weekStart))
    is MenuNotice.WeekRepeated -> res.getString(R.string.menu_week_repeated, MenuFormat.weekRangeShort(res, notice.weekStart))
    is MenuNotice.Planned -> res.getString(R.string.menu_plan_created, MenuFormat.weekRangeShort(res, notice.weekStart))
    is MenuNotice.DayCleared -> res.getString(R.string.menu_day_cleared, MenuFormat.dayLong(res, notice.date))
    is MenuNotice.Discarded -> res.getString(R.string.menu_discarded, MenuFormat.weekRangeShort(res, notice.weekStart))
    MenuNotice.MealSaved -> res.getString(R.string.menu_meal_saved)
    MenuNotice.MealCleared -> res.getString(R.string.menu_meal_cleared)
    is MenuNotice.MealRepeated -> res.getString(if (notice.days == 1) R.string.menu_meal_repeated else R.string.menu_meal_repeated_plural, notice.days.toString())
}

/** Text of a refused command (problem+json `code`), as the web's menu `error-text.ts`. */
internal fun commandErrorText(res: android.content.res.Resources, code: String): String = res.getString(
    when (code) {
        "network" -> R.string.common_network
        "adult-required", "user-required" -> R.string.foods_error_adult_required
        "past-week" -> R.string.menu_error_past_week
        "menu-exists" -> R.string.menu_error_menu_exists
        "no-recipes" -> R.string.menu_no_recipes_body
        "meal-not-found", "menu-not-found" -> R.string.menu_meal_not_found
        "meal-full" -> R.string.menu_meal_full
        "week-full" -> R.string.menu_week_full
        "menu-too-large" -> R.string.menu_menu_too_large
        "shopping-item-not-found" -> R.string.shopping_gone
        ShoppingViewModel.LIST_FULL -> R.string.shopping_full
        else -> R.string.menu_error_generic
    },
)

@Composable
internal fun commandErrorText(code: String): String = commandErrorText(LocalContext.current.resources, code)

/** Lays the content out [by] higher and shorter at both ends: chips keep a 48 dp touch target around a 40 dp pill, and
 * the prototype spaces the pills, not the targets. */
internal fun Modifier.trimVertical(by: Dp): Modifier = layout { measurable, constraints ->
    val px = by.roundToPx()
    val p = measurable.measure(constraints)
    layout(p.width, maxOf(0, p.height - 2 * px)) { p.place(0, -px) }
}
