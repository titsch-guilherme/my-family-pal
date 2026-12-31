package com.myfamilypal.core.designsystem.components

import androidx.compose.runtime.remember
import androidx.compose.foundation.layout.widthIn
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.layout.positionInParent
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.foundation.ScrollState
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.layout
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.collapse
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.expand
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.progressBarRangeInfo
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.designsystem.theme.cssLineBox
import kotlin.math.hypot

// Components of the nutrition screens (module 02): FoodItem, FoodBadge, MacroSplit, NutritionFacts, Fab, EnergySummary,
// EnergySummaryCompact, MealLog, MealCard, Chip and SegmentedControl (filter variant). Measures from
// mfp-components.css (05-design/design-system/componentes/3-aprovado/<Name>; specs in
// 11-especificacoes/00-design-system/<Name>/app-android.md). Texts always come from the caller (catalog).

@Composable
private fun sans(size: Float, line: Float, weight: FontWeight = FontWeight.Normal, tabular: Boolean = false): TextStyle =
    MaterialTheme.typography.bodyMedium.copy(fontSize = size.sp, lineHeight = (size * line).sp, fontWeight = weight, fontFeatureSettings = if (tabular) "tnum" else null)

@Composable
private fun display(size: Float, line: Float): TextStyle =
    MaterialTheme.typography.headlineMedium.copy(fontSize = size.sp, lineHeight = (size * line).sp, fontFeatureSettings = "tnum")

@Composable
internal fun macroColor(kind: MfpMacro.Kind): Color = when (kind) {
    MfpMacro.Kind.Proteina -> MfpTheme.colors.macroProteina
    MfpMacro.Kind.Carboidrato -> MfpTheme.colors.macroCarboidrato
    MfpMacro.Kind.Gordura -> MfpTheme.colors.macroGordura
}

private val Verified = mfpStrokeIcon("Verified", "M12 3l2.4 1.8 3-.2.8 2.9 2.4 1.8-1 2.8 1 2.8-2.4 1.8-.8 2.9-3-.2L12 21l-2.4-1.8-3 .2-.8-2.9-2.4-1.8 1-2.8-1-2.8 2.4-1.8.8-2.9 3 .2zM8.5 12l2.5 2.5 4.5-5")
private val Favorite = mfpStrokeIcon("Favorite", "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z")

// ------------------------------------------------------------------------------------------------ FoodBadge

enum class MfpFoodBadgeKind { Verified, Favorite, Recipe }

/** Seal inside the FoodItem meta line or a detail header: "Verificado", "Favorito", "Receita" (11 sp 600, pill). */
@Composable
fun MfpFoodBadge(kind: MfpFoodBadgeKind, text: String, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    val (bg, fg) = when (kind) {
        MfpFoodBadgeKind.Verified -> c.infoBg to c.infoFg
        MfpFoodBadgeKind.Favorite -> c.accentBg to c.accentFg
        MfpFoodBadgeKind.Recipe -> c.moduleAlimentacaoBg to c.moduleAlimentacaoFg
    }
    Row(
        modifier.background(bg, CircleShape).padding(horizontal = 6.dp, vertical = 1.dp),
        horizontalArrangement = Arrangement.spacedBy(3.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (kind != MfpFoodBadgeKind.Recipe) Icon(if (kind == MfpFoodBadgeKind.Verified) Verified else Favorite, contentDescription = null, tint = fg, modifier = Modifier.size(12.dp))
        Text(text, color = fg, style = sans(11f, 1.4f, FontWeight.SemiBold))
    }
}

// ------------------------------------------------------------------------------------------------- FoodItem

/** One nutrient of the FoodItem macro line: colored dot for the three macros, neutral for others ("Fibras 2 g"). */
data class MfpFoodMacro(val text: String, val kind: MfpMacro.Kind? = null)

/**
 * A food or recipe in a search, recents or favorites list: name, meta ("1 unidade · 40 g · 120 kcal") with badges and
 * the macro line. The whole card is one target ([onClick]); [action] is the optional trailing button ("+").
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun MfpFoodItem(
    name: String,
    meta: String,
    macros: List<MfpFoodMacro>,
    modifier: Modifier = Modifier,
    badges: List<Pair<MfpFoodBadgeKind, String>> = emptyList(),
    onClick: (() -> Unit)? = null,
    action: (@Composable () -> Unit)? = null,
    selected: Boolean = false,
) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(16.dp)
    Row(
        modifier
            .fillMaxWidth()
            .background(c.bgSurface, shape)
            .border(if (selected) 2.dp else 1.dp, if (selected) c.actionPrimaryBg else c.borderDefault, shape)
            .clip(shape)
            .then(if (onClick != null) Modifier.clickable(role = Role.Button, onClick = onClick) else Modifier)
            .padding(horizontal = 17.dp, vertical = 13.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(Modifier.weight(1f).semantics(mergeDescendants = true) {}, verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(name, style = sans(15f, 1.3f, FontWeight.Bold), color = c.textPrimary)
            FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(4.dp), itemVerticalAlignment = Alignment.CenterVertically) {
                Text(meta, style = sans(13f, 1.35f, tabular = true), color = c.textSecondary)
                badges.forEach { (kind, text) -> MfpFoodBadge(kind, text) }
            }
            FlowRow(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                macros.forEach { m ->
                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp), verticalAlignment = Alignment.CenterVertically) {
                        Box(Modifier.size(8.dp).background(if (m.kind != null) macroColor(m.kind) else c.borderStrong, CircleShape))
                        Text(m.text, style = sans(12f, 1.3f, FontWeight.Medium, tabular = true), color = c.textPrimary)
                    }
                }
            }
        }
        action?.invoke()
    }
}

// ----------------------------------------------------------------------------------------------- MacroSplit

/** One row of the MacroSplit legend: the macro, its whole percent of the calories and the written texts. */
data class MfpMacroSplitRow(val kind: MfpMacro.Kind, val label: String, val percent: Int, val percentText: String, val amount: String)

/**
 * Donut of the calorie split per macro (96 dp) with its legend. Hide it when the three are 0 (RF-ALI-ALIMENTO-014 C02).
 * [center] is for a split that does not add up to 100%: the text goes in the hole and the ring keeps the proportions.
 */
@Composable
fun MfpMacroSplit(rows: List<MfpMacroSplitRow>, label: String, modifier: Modifier = Modifier, center: String? = null) {
    val c = MfpTheme.colors
    val order = listOf(MfpMacro.Kind.Carboidrato, MfpMacro.Kind.Proteina, MfpMacro.Kind.Gordura)
    val colors = order.associateWith { macroColor(it) }
    BoxWithConstraints(modifier.fillMaxWidth()) {
        // The 300 dp column of the wide screens has no room for the name of the macro at the usual gaps.
        val tight = maxWidth < 290.dp
        val density = LocalDensity.current
        // The layout rounds each measure to whole pixels: the sum below has to use the same rounded values.
        fun Dp.snapped() = with(density) { roundToPx().toDp() }
        val gap = (if (tight) 8.dp else 16.dp).snapped()
        val columnGap = (if (tight) 4.dp else 12.dp).snapped()
        val dot = (if (tight) 8.dp else 10.dp).snapped()
        val dotGap = (if (tight) 4.dp else 8.dp).snapped()
        val measurer = rememberTextMeasurer()
        val textStyle = sans(14f, 1.3f, FontWeight.Medium)
        val numberStyle = sans(14f, 1.3f, FontWeight.Medium, tabular = true)
        fun widest(style: TextStyle, text: (MfpMacroSplitRow) -> String) =
            with(density) { (rows.maxOfOrNull { measurer.measure(text(it), style, maxLines = 1).size.width } ?: 0).toDp() }
        val names = widest(textStyle) { it.label }
        val others = widest(numberStyle) { it.percentText } + widest(numberStyle) { it.amount } + dot + dotGap + columnGap * 2
        val (placement, nameScale) = macroSplitPlacement(maxWidth, names, others, gap, MACRO_SPLIT_DONUT.snapped())
        // Scaled in pixels: from Android 14 on, a large font does not grow in proportion to the sp.
        val nameSize = if (nameScale == 1f) textStyle.fontSize else with(density) { (textStyle.fontSize.toPx() * nameScale).toSp() }

        val donut: @Composable () -> Unit = {
            val turn = 360f / if (center == null) 100 else rows.sumOf { it.percent }.coerceAtLeast(1)
            val centerStyle = sans(16f, 1.3f, FontWeight.Bold, tabular = true).copy(color = c.textPrimary)
            Canvas(Modifier.size(MACRO_SPLIT_DONUT).semantics { contentDescription = label; role = Role.Image }) {
                // mask radial-gradient(circle, transparent 54%, #000 55%): the hole is 54% of the distance to the corner.
                val outer = size.minDimension / 2
                val thickness = outer * (1f - 0.545f * 1.4142f)
                var start = -90f
                order.forEach { kind ->
                    val sweep = (rows.firstOrNull { it.kind == kind }?.percent ?: 0) * turn
                    if (sweep > 0f) {
                        drawArc(colors.getValue(kind), start, sweep, useCenter = false, topLeft = Offset(thickness / 2, thickness / 2), size = Size(size.width - thickness, size.height - thickness), style = Stroke(thickness))
                    }
                    start += sweep
                }
                if (center != null) {
                    val text = measurer.measure(center, centerStyle)
                    drawText(text, topLeft = Offset((size.width - text.size.width) / 2, (size.height - text.size.height) / 2))
                }
            }
        }
        val name: @Composable (MfpMacroSplitRow) -> Unit = { r ->
            Row(horizontalArrangement = Arrangement.spacedBy(dotGap), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(dot).background(macroColor(r.kind), CircleShape))
                Text(r.label, style = textStyle.copy(fontSize = nameSize), color = c.textPrimary)
            }
        }
        val percent: @Composable (MfpMacroSplitRow) -> Unit = { r -> Text(r.percentText, style = numberStyle, color = c.textPrimary) }
        val amount: @Composable (MfpMacroSplitRow) -> Unit = { r -> Text(r.amount, style = numberStyle, color = c.textSecondary) }
        val grid: @Composable (Modifier) -> Unit = { m ->
            MacroSplitLegend(columnGap, m.clearAndSetSemantics {}) {
                rows.forEach { r ->
                    name(r)
                    percent(r)
                    amount(r)
                }
            }
        }

        when (placement) {
            MacroSplitPlacement.Beside -> Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(gap), verticalAlignment = Alignment.CenterVertically) {
                donut()
                grid(Modifier.weight(1f))
            }
            MacroSplitPlacement.Below -> Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(gap)) {
                donut()
                grid(Modifier)
            }
            MacroSplitPlacement.BelowInTwoLines -> Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(gap)) {
                donut()
                Column(Modifier.clearAndSetSemantics {}, verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    rows.forEach { r ->
                        Column {
                            name(r)
                            Row(Modifier.padding(start = dot + dotGap), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                percent(r)
                                amount(r)
                            }
                        }
                    }
                }
            }
        }
    }
}

private val MACRO_SPLIT_DONUT = 96.dp

/** Where the legend of the [MfpMacroSplit] goes. */
internal enum class MacroSplitPlacement { Beside, Below, BelowInTwoLines }

/** The names shrink at most to this in the narrow column of the wide screens, to stay whole beside the donut as in the prototype. */
private const val MIN_NAME_SCALE = 0.85f

/**
 * Placement of the legend and scale of the names, so that no name breaks in the middle of the word. When a small shrink is not
 * enough, as with a large font, the rows become columns (adaptatividade.md, section 6, rule 3): the legend goes below the donut and,
 * if it still does not fit there, the numbers go below the name. [names] is the widest name and [others] the rest of the row.
 */
internal fun macroSplitPlacement(available: Dp, names: Dp, others: Dp, gap: Dp, donut: Dp = MACRO_SPLIT_DONUT): Pair<MacroSplitPlacement, Float> {
    val roomBeside = available - donut - gap - others
    return when {
        names <= roomBeside -> MacroSplitPlacement.Beside to 1f
        // One dp less than the room: the text is measured in whole pixels.
        names * MIN_NAME_SCALE <= roomBeside - 1.dp -> MacroSplitPlacement.Beside to (roomBeside - 1.dp) / names
        names + others <= available -> MacroSplitPlacement.Below to 1f
        else -> MacroSplitPlacement.BelowInTwoLines to 1f
    }
}

/**
 * Grid of the legend (.mfp-macro-split__legend: minmax(0, 1fr) auto auto, gap 6 x [columnGap]): three cells per row, the percents
 * and the amounts as wide as the widest of their column and aligned to its end.
 */
@Composable
private fun MacroSplitLegend(columnGap: Dp, modifier: Modifier, cells: @Composable () -> Unit) = Layout(cells, modifier) { measurables, constraints ->
    val gapX = columnGap.roundToPx()
    val gapY = 6.dp.roundToPx()
    val free = constraints.copy(minWidth = 0, minHeight = 0)
    val rows = measurables.chunked(3)
    val percents = rows.map { it[1].measure(free) }
    val amounts = rows.map { it[2].measure(free) }
    val percentWidth = percents.maxOfOrNull { it.width } ?: 0
    val amountWidth = amounts.maxOfOrNull { it.width } ?: 0
    val labelWidth = (constraints.maxWidth - percentWidth - amountWidth - 2 * gapX).coerceAtLeast(0)
    val labels = rows.map { it[0].measure(free.copy(maxWidth = labelWidth)) }
    val heights = rows.indices.map { maxOf(labels[it].height, percents[it].height, amounts[it].height) }
    layout(constraints.maxWidth, heights.sum() + gapY * (rows.size - 1).coerceAtLeast(0)) {
        var y = 0
        rows.indices.forEach { i ->
            fun top(height: Int) = y + (heights[i] - height) / 2
            labels[i].placeRelative(0, top(labels[i].height))
            percents[i].placeRelative(labelWidth + gapX + percentWidth - percents[i].width, top(percents[i].height))
            amounts[i].placeRelative(constraints.maxWidth - amounts[i].width, top(amounts[i].height))
            y += heights[i] + gapY
        }
    }
}

// ------------------------------------------------------------------------------------------- NutritionFacts

enum class MfpNutritionLevel { Normal, Core, Child, Grandchild }

/** One line of the nutrient table; [partial] adds " *" (value missing in some ingredient or entry). */
data class MfpNutritionRow(val id: String, val label: String, val value: String, val level: MfpNutritionLevel = MfpNutritionLevel.Normal, val partial: Boolean = false)

/** Nutrient table: calories and macros in bold, children indented with a dotted rule, optional note below. */
@Composable
fun MfpNutritionFacts(rows: List<MfpNutritionRow>, modifier: Modifier = Modifier, note: String? = null) {
    val c = MfpTheme.colors
    Column(modifier.fillMaxWidth()) {
        rows.forEach { r ->
            val core = r.level == MfpNutritionLevel.Core
            val child = r.level == MfpNutritionLevel.Child || r.level == MfpNutritionLevel.Grandchild
            val style = sans(if (core) 15f else 14f, 1.35f, if (core) FontWeight.Bold else FontWeight.Normal, tabular = true)
            val color = if (child) c.textSecondary else c.textPrimary
            val indent = when (r.level) { MfpNutritionLevel.Child -> 16.dp; MfpNutritionLevel.Grandchild -> 32.dp; else -> 0.dp }
            Column(Modifier.semantics(mergeDescendants = true) {}) {
                Canvas(Modifier.fillMaxWidth().height(1.dp)) {
                    drawLine(c.borderDefault, Offset(0f, 0f), Offset(size.width, 0f), strokeWidth = size.height, pathEffect = if (child) PathEffect.dashPathEffect(floatArrayOf(1.5f, 2.5f)) else null)
                }
                Row(Modifier.fillMaxWidth().padding(vertical = 7.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(r.label + if (r.partial) " *" else "", style = style, color = color, modifier = Modifier.weight(1f).padding(start = indent))
                    Text(r.value, style = style, color = color, textAlign = TextAlign.End)
                }
            }
        }
        if (note != null) Text(note, style = sans(12f, 1.4f), color = c.textSecondary, modifier = Modifier.padding(top = 8.dp))
    }
}

// ------------------------------------------------------------------------------------------------------ Fab

/** Main creation action of a screen (56 dp, radius-lg, raised). When creating is not possible, hide it. */
@Composable
fun MfpFab(label: String, onClick: () -> Unit, modifier: Modifier = Modifier, icon: ImageVector = MfpGlyphs.Add, iconOnly: Boolean = false) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(16.dp)
    androidx.compose.material3.Surface(
        onClick = onClick,
        modifier = modifier.heightIn(min = 56.dp).then(if (iconOnly) Modifier.width(56.dp).semantics { contentDescription = label } else Modifier),
        shape = shape,
        color = c.actionPrimaryBg,
        contentColor = c.actionPrimaryFg,
        shadowElevation = 6.dp,
    ) {
        Row(
            Modifier.heightIn(min = 56.dp).padding(start = if (iconOnly) 0.dp else 16.dp, end = if (iconOnly) 0.dp else 20.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(icon, contentDescription = null, modifier = Modifier.size(22.dp))
            if (!iconOnly) Text(label, style = sans(15f, 1.2f, FontWeight.Bold))
        }
    }
}

// ------------------------------------------------------------------------------------------- EnergySummary

/** One macro bar of the EnergySummary: label, written text ("172 / 248 g"), consumed share of the target (0–100+). */
data class MfpEnergyMacro(val kind: MfpMacro.Kind, val label: String, val text: String, val percent: Int, val description: String, val short: String = "")

@Composable
private fun EnergyRing(value: Float, track: Color, inner: Dp, ringSize: Dp, modifier: Modifier = Modifier) {
    val fill = MfpTheme.colors.actionPrimaryBg
    Canvas(modifier.size(ringSize)) {
        val stroke = inner.toPx()
        val tl = Offset(stroke / 2, stroke / 2)
        val sz = Size(size.width - stroke, size.height - stroke)
        drawArc(track, 0f, 360f, useCenter = false, topLeft = tl, size = sz, style = Stroke(stroke))
        if (value > 0f) drawArc(fill, -90f, 360f * value.coerceAtMost(1f), useCenter = false, topLeft = tl, size = sz, style = Stroke(stroke))
    }
}

private typealias Dp = androidx.compose.ui.unit.Dp

@Composable
private fun MacroBarTrack(percent: Int, color: Color, height: Dp, description: String) {
    val c = MfpTheme.colors
    val v = percent.coerceIn(0, 100)
    Box(
        Modifier
            .fillMaxWidth()
            .height(height)
            .clip(CircleShape)
            .background(c.progressTrack)
            .semantics { contentDescription = description; progressBarRangeInfo = ProgressBarRangeInfo(v / 100f, 0f..1f) },
    ) {
        if (v > 0) Box(Modifier.fillMaxWidth(v / 100f).fillMaxHeight().clip(CircleShape).background(color))
    }
}

/**
 * Day summary of the diary (EnergySummary, 3-aprovado): the calorie ring (148 dp, 112 in a box up to 360 dp) between
 * "Consumido" and "Meta", one bar per macro of the target, and the hint and action. Without a target there are no sides
 * and no bars, and the center shows "Consumido". Past the target the ring is full, with no error color (RN-ALI-DIARIO-003).
 */
@Composable
fun MfpEnergySummary(
    label: String,
    progress: Float,
    centerLabel: String,
    centerValue: String,
    centerUnit: String,
    modifier: Modifier = Modifier,
    ringLabel: String? = null,
    sides: Pair<Pair<String, String>, Pair<String, String>>? = null,
    over: Boolean = false,
    macros: List<MfpEnergyMacro> = emptyList(),
    hint: String? = null,
    action: (@Composable () -> Unit)? = null,
) {
    val c = MfpTheme.colors
    BoxWithConstraints(
        modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(20.dp))
            .background(c.moduleAlimentacaoBg)
            .semantics { contentDescription = label }
            .padding(horizontal = 16.dp, vertical = 20.dp),
    ) {
        val narrow = maxWidth + 32.dp <= 360.dp
        val value = if (sides == null) 0f else if (over) 1f else progress.coerceIn(0f, 1f)
        val centerStyles = Triple(sans(12f, 1.3f, FontWeight.SemiBold).copy(letterSpacing = 0.72.sp), display(if (narrow) 26f else 34f, 1.05f), sans(12f, 1.3f, FontWeight.Medium))
        // In a larger font the ring grows with its center, the sides go below it and the macros one below the other, only
        // when they no longer fit (adaptatividade, "Fonte em 200 %": nothing cut, nothing over another).
        val density = LocalDensity.current
        val larger = density.fontScale > 1f
        val measurer = rememberTextMeasurer()
        fun width(text: String, style: TextStyle) = with(density) { measurer.measure(text, style, maxLines = 1).size.width.toDp() }
        fun height(text: String, style: TextStyle) = with(density) { measurer.measure(text, style, maxLines = 1).size.height.toDp() }
        val ringSize = (if (narrow) 112.dp else 148.dp).let { usual ->
            if (!larger) usual else {
                val texts = listOf(centerLabel.uppercase() to centerStyles.first, centerValue to centerStyles.second, centerUnit to centerStyles.third)
                val wide = texts.maxOf { (text, style) -> width(text, style) }
                val tall = texts.fold(2.dp) { sum, (text, style) -> sum + height(text, style) }
                // The corners of the center touch the inside of the ring (12 dp thick), with 4 dp around it.
                hypot(wide.value, tall.value).dp.plus(32.dp).coerceIn(usual, maxOf(usual, maxWidth))
            }
        }
        val word = sideWord()
        val number = sideNumber(narrow)
        val sidesBelow = larger && sides != null && sides.toList().any { (name, amount) ->
            maxOf(width(name, word), width(amount, number)) > (maxWidth - ringSize - 24.dp) / 2
        }
        val macroGap = if (narrow) 6.dp else 8.dp
        val macroPadding = if (narrow) 8.dp else 10.dp
        val macroLabel = sans(13f, 1.3f, FontWeight.Medium)
        val macrosBelow = larger && macros.any { width(it.label, macroLabel) > (maxWidth - macroGap * (macros.size - 1)) / macros.size - macroPadding * 2 }
        Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = if (sidesBelow) Arrangement.Center else Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                if (!sidesBelow) Side(sides?.first, narrow, Modifier.weight(1f))
                Box(Modifier.size(ringSize).then(if (ringLabel != null) Modifier.semantics { contentDescription = ringLabel; role = Role.Image } else Modifier), contentAlignment = Alignment.Center) {
                    EnergyRing(value, c.progressTrack, 12.dp, ringSize)
                    // The center is read as one phrase ("Restam 953 kcal"): the uppercase label would be spelled out.
                    Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.clearAndSetSemantics { contentDescription = "$centerLabel $centerValue $centerUnit" }) {
                        Text(centerLabel.uppercase(), style = centerStyles.first, color = c.moduleAlimentacaoFg)
                        Text(centerValue, style = centerStyles.second, color = c.textPrimary)
                        Text(centerUnit, style = centerStyles.third, color = c.moduleAlimentacaoFg, modifier = Modifier.padding(top = 2.dp))
                    }
                }
                if (!sidesBelow) Side(sides?.second, narrow, Modifier.weight(1f))
            }
            if (sidesBelow) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Side(sides.first, narrow, Modifier.weight(1f))
                    Side(sides.second, narrow, Modifier.weight(1f))
                }
            }
            if (macrosBelow) {
                Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(macroGap)) {
                    macros.forEach { m ->
                        Column(Modifier.fillMaxWidth().background(c.bgSurface, RoundedCornerShape(12.dp)).padding(macroPadding)) {
                            FlowRow(Modifier.fillMaxWidth().padding(bottom = 8.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                                Text(m.label, style = macroLabel, color = c.textSecondary, modifier = Modifier.padding(end = 8.dp))
                                Text(m.text, style = sans(if (narrow) 13f else 14f, 1.25f, FontWeight.SemiBold, tabular = true), color = c.textPrimary)
                            }
                            MacroBarTrack(m.percent, macroColor(m.kind), 6.dp, m.description)
                        }
                    }
                }
            } else if (macros.isNotEmpty()) {
                Row(Modifier.fillMaxWidth().height(IntrinsicSize.Min), horizontalArrangement = Arrangement.spacedBy(macroGap)) {
                    macros.forEach { m ->
                        Column(
                            Modifier.weight(1f).fillMaxHeight().background(c.bgSurface, RoundedCornerShape(12.dp)).padding(macroPadding),
                        ) {
                            Text(m.label, style = macroLabel, color = c.textSecondary, softWrap = false, overflow = TextOverflow.Visible)
                            Text(m.text, style = sans(if (narrow) 13f else 14f, 1.25f, FontWeight.SemiBold, tabular = true), color = c.textPrimary, modifier = Modifier.padding(top = 2.dp, bottom = 8.dp))
                            Spacer(Modifier.weight(1f))
                            MacroBarTrack(m.percent, macroColor(m.kind), 6.dp, m.description)
                        }
                    }
                }
            }
            if (hint != null) Text(hint, style = sans(14f, 1.4f), color = c.moduleAlimentacaoFg, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
            if (action != null) Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) { action() }
        }
    }
}

@Composable
private fun sideWord() = sans(13f, 1.3f, FontWeight.Medium)
@Composable
private fun sideNumber(narrow: Boolean) = display(if (narrow) 18f else 22f, 1.2f)

@Composable
private fun Side(side: Pair<String, String>?, narrow: Boolean, modifier: Modifier) {
    val c = MfpTheme.colors
    Column(modifier.semantics(mergeDescendants = true) {}, horizontalAlignment = Alignment.CenterHorizontally) {
        if (side != null) {
            // As the web, the side words do not wrap: in a 300 dp column "Consumido" passes its share and stays whole.
            Text(side.first, style = sideWord(), color = c.moduleAlimentacaoFg, textAlign = TextAlign.Center, softWrap = false, overflow = TextOverflow.Visible)
            Text(side.second, style = sideNumber(narrow), color = c.textPrimary, softWrap = false, overflow = TextOverflow.Visible)
        }
    }
}

/** One-line day summary at the top of "Adicionar alimento" (RF-ALI-DIARIO-014 C05): 44 dp ring, text and bars only. */
@Composable
fun MfpEnergySummaryCompact(
    label: String,
    progress: Float,
    main: AnnotatedString,
    modifier: Modifier = Modifier,
    ringLabel: String? = null,
    sub: String? = null,
    over: Boolean = false,
    macros: List<MfpEnergyMacro> = emptyList(),
    /** 28 dp on the Home panel, among the widgets. */
    corner: Dp = 16.dp,
    /** False inside a card of the screen, which has the surface, the border and the padding ("Ajustar refeição"). */
    surface: Boolean = true,
    /** 8 dp in the sheet that logs a dish. */
    verticalPadding: Dp = 10.dp,
) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(corner)
    BoxWithConstraints(
        modifier
            .fillMaxWidth()
            .then(if (surface) Modifier.background(c.bgSurface, shape).border(1.dp, c.borderDefault, shape) else Modifier)
            .semantics { contentDescription = label }
            // padding 10/12 + the 1 dp border, which a Compose border does not reserve.
            .then(if (surface) Modifier.padding(horizontal = 13.dp, vertical = verticalPadding + 1.dp) else Modifier),
    ) {
    val barsWidth = maxOf(88.dp, maxWidth * 0.34f)
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(if (ringLabel != null) Modifier.semantics { contentDescription = ringLabel; role = Role.Image } else Modifier) {
            EnergyRing(if (over) 1f else progress.coerceIn(0f, 1f), c.progressTrack, 6.dp, 44.dp)
        }
        Column(Modifier.weight(1f)) {
            Text(main, style = sans(14f, 1.3f, FontWeight.Medium), color = c.textPrimary)
            if (sub != null) Text(sub, style = sans(12f, 1.3f, tabular = true), color = c.textSecondary, modifier = Modifier.padding(top = 2.dp))
        }
        if (macros.isNotEmpty()) {
            Column(Modifier.width(barsWidth), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                macros.forEach { m ->
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                        Text(m.short, style = sans(10f, 1f, FontWeight.SemiBold), color = c.textSecondary, modifier = Modifier.width(10.dp).cssLineBox(10.sp).clearAndSetSemantics {})
                        MacroBarTrack(m.percent, macroColor(m.kind), 5.dp, m.description)
                    }
                }
            }
        }
    }
    }
}

/** Display style of the strong part of the compact summary main line ("Restam **953** kcal"): Fraunces 20 sp. */
@Composable
fun mfpEnergyCompactStrong(): androidx.compose.ui.text.SpanStyle = display(20f, 1.1f).toSpanStyle()

// ------------------------------------------------------------------------------------------------- MealLog

/** One item of a MealLog: name, meta ("2 fatias · 100 g"), calories; [onClick] opens the item actions. */
data class MfpMealLogItem(
    val id: String,
    val name: String,
    val kcal: String,
    val meta: String? = null,
    /** What the dish is made of, under it. */
    val ingredients: MfpMealLogIngredients? = null,
    val onClick: (() -> Unit)? = null,
)

data class MfpMealLogIngredient(val name: String, val amount: String, val kcal: String)

/** [shown] is how many show before "Mais N ingredientes" ([more]), and "Mostrar menos" ([less]) hides the others again. */
data class MfpMealLogIngredients(val label: String, val items: List<MfpMealLogIngredient>, val shown: Int, val more: String, val less: String)

/** Situation of a meal against its range: "Dentro da faixa" in the success pair, the others neutral. */
data class MfpMealStatus(val text: String, val within: Boolean)

/**
 * One meal of the diary (MealLog, 3-aprovado): name (heading), recommended range, total, situation, items, the planned
 * strip ("No cardápio: Omelete · 1 porção · 410 kcal" with "Comi o planejado") and the bottom actions.
 */
@Composable
fun MfpMealLog(
    name: String,
    total: String,
    unit: String,
    items: List<MfpMealLogItem>,
    modifier: Modifier = Modifier,
    range: String? = null,
    status: MfpMealStatus? = null,
    onHeadClick: (() -> Unit)? = null,
    planned: AnnotatedString? = null,
    plannedAction: (@Composable () -> Unit)? = null,
    actions: (@Composable () -> Unit)? = null,
) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(16.dp)
    Column(modifier.fillMaxWidth().background(c.bgSurface, shape).border(1.dp, c.borderDefault, shape).clip(shape).padding(top = 1.dp)) {
        Column(
            Modifier
                .fillMaxWidth()
                .then(if (onHeadClick != null) Modifier.clickable(role = Role.Button, onClick = onHeadClick) else Modifier)
                .padding(16.dp),
        ) {
            // Grid of the web (.mfp-meal-log__head): the total spans the name and the range only; the status comes below.
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                // Without a range the name stays in the first line of the grid, at the top.
                Column(Modifier.weight(1f).align(if (range == null) Alignment.Top else Alignment.CenterVertically), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Text(name, style = sans(17f, 1.3f, FontWeight.Bold), color = c.textPrimary, modifier = Modifier.semantics { heading() })
                    if (range != null) Text(range, style = sans(13f, 1.35f), color = c.textSecondary)
                }
                Column(horizontalAlignment = Alignment.End) {
                    Text(total, style = sans(17f, 1.2f, FontWeight.SemiBold, tabular = true), color = c.textPrimary, modifier = Modifier.cssLineBox(20.4.sp))
                    Text(unit, style = sans(12f, 1.3f), color = c.textSecondary, modifier = Modifier.cssLineBox(15.6.sp))
                }
            }
            if (status != null) MfpMealStatusPill(status, Modifier.padding(top = 6.dp))
        }
        if (items.isNotEmpty()) {
            Rule(c.borderDefault)
            // As the prototypes draw it: each item is the first child of its own list entry, so `:first-child` drops
            // every rule between items (.mfp-meal-log__item).
            MfpMealLogItems(items, divided = false)
        }
        if (planned != null) {
            Canvas(Modifier.fillMaxWidth().height(1.dp)) {
                drawLine(c.borderStrong, Offset(0f, 0f), Offset(size.width, 0f), strokeWidth = size.height, pathEffect = PathEffect.dashPathEffect(floatArrayOf(4f, 3f)))
            }
            MfpBesideOrBelow(
                // The small button draws 8 dp of touch target above and below the prototype's 40 px, inside its 10 px here; the text keeps the 10 px.
                Modifier.fillMaxWidth().background(c.bgSubtle).padding(horizontal = 16.dp, vertical = if (plannedAction != null) 2.dp else 10.dp),
                text = { Text(planned, style = sans(13f, 1.35f), color = c.textSecondary, modifier = Modifier.padding(vertical = if (plannedAction != null) 8.dp else 0.dp)) },
                action = plannedAction,
            )
        }
        if (actions != null) {
            Rule(c.borderDefault)
            // The prototype's 8 px around 40 px buttons: the small buttons keep a 48 dp touch target and draw taller than the 40 px, so none here.
            Row(Modifier.fillMaxWidth().padding(horizontal = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) { actions() }
        }
    }
}

/**
 * A text and, 12 dp apart, what goes at the end of its line (a button, a badge). In a larger font the [action] goes below
 * when the text would be left with less than half of the line, or a word of it would break (adaptatividade, "Fonte em
 * 200 %"): at the end of the line, or at its start with [atStart].
 */
@Composable
internal fun MfpBesideOrBelow(modifier: Modifier, text: @Composable () -> Unit, action: (@Composable () -> Unit)?, belowGap: Dp = 0.dp, atStart: Boolean = false) {
    val larger = LocalDensity.current.fontScale > 1f
    Layout(contents = listOf(text, action ?: {}), modifier = modifier) { (texts, actions), constraints ->
        val gap = 12.dp.roundToPx()
        val width = constraints.maxWidth
        val button = actions.firstOrNull()?.measure(constraints.copy(minWidth = 0, minHeight = 0))
        val beside = if (button == null) width else (width - button.width - gap).coerceAtLeast(0)
        val below = larger && button != null && beside < maxOf(width / 2, texts.first().minIntrinsicWidth(Constraints.Infinity))
        val label = texts.first().measure(Constraints.fixedWidth(if (below) width else beside))
        val under = label.height + belowGap.roundToPx()
        val height = if (below) under + button!!.height else maxOf(label.height, button?.height ?: 0)
        layout(width, height) {
            label.placeRelative(0, if (below) 0 else (height - label.height) / 2)
            button?.placeRelative(if (below && atStart) 0 else width - button.width, if (below) under else (height - button.height) / 2)
        }
    }
}

@Composable
private fun Rule(color: Color) = Box(Modifier.fillMaxWidth().height(1.dp).background(color))

/** Situation pill of a meal (.mfp-meal-log__status): 12 sp 600, success pair when within the range, else neutral. */
@Composable
fun MfpMealStatusPill(status: MfpMealStatus, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    Text(
        status.text,
        style = sans(12f, 1.3f, FontWeight.SemiBold),
        color = if (status.within) c.successFg else c.textSecondary,
        modifier = modifier.background(if (status.within) c.successBg else c.bgSubtle, CircleShape).padding(horizontal = 8.dp, vertical = 2.dp),
    )
}

/**
 * Item list of a MealLog (also used alone on the meal detail): 52 dp rows divided by a 1 dp rule; without [divided],
 * as the meal detail's panel (.mfp-nutri-items), no rules.
 */
@Composable
fun MfpMealLogItems(items: List<MfpMealLogItem>, modifier: Modifier = Modifier, divided: Boolean = true) {
    val c = MfpTheme.colors
    Column(modifier.fillMaxWidth()) {
        items.forEachIndexed { index, item ->
            if (index > 0 && divided) Rule(c.borderDefault)
            Row(
                Modifier
                    .fillMaxWidth()
                    .heightIn(min = 52.dp)
                    .then(if (item.onClick != null) Modifier.clickable(role = Role.Button, onClick = item.onClick) else Modifier)
                    .semantics(mergeDescendants = true) {}
                    .padding(horizontal = 16.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(Modifier.weight(1f)) {
                    Text(item.name, style = sans(15f, 1.3f, FontWeight.Medium), color = c.textPrimary)
                    if (item.meta != null) Text(item.meta, style = sans(13f, 1.3f), color = c.textSecondary)
                }
                Text(item.kcal, style = sans(14f, 1.2f, FontWeight.Medium, tabular = true), color = c.textPrimary)
            }
            item.ingredients?.let { key(item.id) { MealLogIngredients(item.name, it) } }
        }
    }
}

/** .mfp-meal-log__ingredients: indented by a 2 dp line, the name, the amount and the calories in a column of 68 dp. */
@Composable
private fun MealLogIngredients(of: String, dish: MfpMealLogIngredients) {
    val c = MfpTheme.colors
    val style = sans(13f, 1.35f, tabular = true)
    var open by rememberSaveable { mutableStateOf(false) }
    Column(
        Modifier
            .fillMaxWidth()
            .padding(start = 16.dp, end = 16.dp, bottom = 10.dp)
            .drawBehind { drawRect(c.borderDefault, size = Size(2.dp.toPx(), size.height)) }
            .padding(start = 14.dp)
            .semantics { contentDescription = dish.label },
    ) {
        (if (open) dish.items else dish.items.take(dish.shown)).forEach { i ->
            val line = Modifier.fillMaxWidth().semantics(mergeDescendants = true) {}.padding(vertical = 3.dp)
            // In a larger font the column of 68 dp grows with the calories, and what does not fit beside the name goes below it.
            if (LocalDensity.current.fontScale > 1f) {
                return@forEach MfpBesideOrBelow(line, { Text(i.name, style = style, color = c.textPrimary) }, {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(i.amount, style = style, color = c.textSecondary)
                        Text(i.kcal, style = style.copy(textAlign = TextAlign.End), color = c.textSecondary, softWrap = false, modifier = Modifier.widthIn(min = 68.dp))
                    }
                })
            }
            Row(line, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(i.name, style = style, color = c.textPrimary, modifier = Modifier.weight(1f).alignByBaseline())
                Text(i.amount, style = style, color = c.textSecondary, modifier = Modifier.alignByBaseline())
                Text(i.kcal, style = style.copy(textAlign = TextAlign.End), color = c.textSecondary, modifier = Modifier.width(68.dp).alignByBaseline())
            }
        }
        if (dish.items.size > dish.shown) {
            val text = if (open) dish.less else dish.more
            Box(
                Modifier
                    // margin-bottom -10px: the touch target goes over the space under the list.
                    .layout { measurable, constraints ->
                        val p = measurable.measure(constraints)
                        layout(p.width, p.height - 10.dp.roundToPx()) { p.place(0, 0) }
                    }
                    .heightIn(min = 44.dp)
                    .clickable(role = Role.Button) { open = !open }
                    .clearAndSetSemantics {
                        contentDescription = "$of: $text"
                        role = Role.Button
                        onClick { open = !open; true }
                        if (open) collapse { open = false; true } else expand { open = true; true }
                    },
                contentAlignment = Alignment.CenterStart,
            ) {
                Text(text, style = sans(13f, 1.3f, FontWeight.SemiBold).copy(textDecoration = TextDecoration.Underline), color = c.textLink)
            }
        }
    }
}

// ------------------------------------------------------------------------------------------------ MealCard

/** Serving of one member on a MealCard chip: avatar initial and the written serving ("1,5"). */
data class MfpMealServing(val name: String, val servings: String, val tone: Int = 1, val label: String? = null)

/**
 * A meal of the weekly menu (MealCard, DS-COMP-MEALCARD): overline with the meal, recipe name, calories per serving, the
 * macro bar and the servings of each member. [action] is the swap/adjust button; absent when the menu is read-only.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun MfpMealCard(
    time: String,
    name: String,
    kcal: String,
    modifier: Modifier = Modifier,
    macros: List<MfpMacro> = emptyList(),
    macrosLabel: String? = null,
    servings: List<MfpMealServing> = emptyList(),
    action: (@Composable () -> Unit)? = null,
    onClick: (() -> Unit)? = null,
    /** Line under the servings, e.g. what the reader eats differently from the recipe ("Para você: 60 g de arroz"). */
    note: String? = null,
) {
    val c = MfpTheme.colors
    MfpCard(modifier = modifier.fillMaxWidth(), onClick = onClick) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Column(Modifier.weight(1f)) {
                Text(time.uppercase(), style = sans(12f, 1.3f, FontWeight.Bold).copy(letterSpacing = 0.72.sp), color = c.textSecondary)
                Text(name, style = sans(17f, 1.3f, FontWeight.Bold), color = c.textPrimary, modifier = Modifier.padding(top = 3.dp, bottom = 4.dp).semantics { heading() })
                Text(kcal, style = sans(13f, 1.4f, FontWeight.Medium), color = c.textSecondary)
            }
            action?.invoke()
        }
        if (macros.isNotEmpty()) {
            val total = macros.sumOf { it.fraction.toDouble().coerceAtLeast(0.0) }.toFloat().takeIf { it > 0f } ?: 1f
            Row(
                Modifier.padding(top = 7.dp).fillMaxWidth().height(12.dp).clip(CircleShape).semantics { if (macrosLabel != null) contentDescription = macrosLabel; role = Role.Image },
                horizontalArrangement = Arrangement.spacedBy(2.dp),
            ) {
                macros.filter { it.fraction > 0f }.forEach { Box(Modifier.weight(it.fraction / total).fillMaxHeight().background(macroColor(it.kind))) }
            }
        }
        if (servings.isNotEmpty()) {
            FlowRow(Modifier.padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                servings.forEach { s ->
                    Row(
                        Modifier
                            .background(c.bgSubtle, CircleShape)
                            .then(if (s.label != null) Modifier.clearAndSetSemantics { contentDescription = s.label } else Modifier)
                            .padding(start = 2.dp, end = 10.dp, top = 2.dp, bottom = 2.dp),
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        MfpAvatar(s.name, tone = s.tone, diameter = 24.dp)
                        Text(s.servings, style = sans(13f, 1.4f, FontWeight.Medium), color = c.textPrimary)
                    }
                }
            }
        }
        // The prototype draws the line 4 dp under the servings (Cardapio, hojeFlexivel).
        if (note != null) Text(note, style = sans(13f, 1.4f), color = c.textSecondary, modifier = Modifier.padding(top = 4.dp))
    }
}

// ---------------------------------------------------------------------------------------------------- Chip

/**
 * Filter or choice chip (mfp-chip): 40 dp pill (48 dp target), 1.5 dp border; selected in the secondary pair with a
 * check and bold text. Disabled is dashed on `bg-subtle`. [check] false marks the selection by the fill only (the
 * Alimentação filters, `.mfp-nutri-chips .mfp-chip__check { display: none }`); [avatar] is the 22 dp avatar of a member
 * chip, which shows no check either. Named apart from [MfpChip] (Saúde, MfpHealth.kt): as an overload it took over the
 * calls of the other modules, with other measures, without any change in them.
 */
@Composable
fun MfpFilterChip(
    text: String,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    icon: ImageVector? = null,
    radio: Boolean = false,
    check: Boolean = true,
    avatar: (@Composable () -> Unit)? = null,
    /** Not a choice: the chip opens or starts something, and the screen reader says it is a button. */
    action: Boolean = false,
) {
    val c = MfpTheme.colors
    val border = when {
        !enabled -> c.borderStrong
        selected -> c.actionPrimaryBg
        else -> c.borderStrong
    }
    val select = if (action) Modifier.clickable(enabled = enabled, role = Role.Button, onClick = onClick)
    else if (radio) Modifier.selectable(selected = selected, enabled = enabled, role = Role.RadioButton, onClick = onClick)
    else Modifier.toggleable(value = selected, enabled = enabled, role = Role.Checkbox, onValueChange = { onClick() })
    Box(modifier.heightIn(min = 48.dp), contentAlignment = Alignment.Center) {
        Row(
            Modifier
                .heightIn(min = 40.dp)
                .clip(CircleShape)
                .background(if (!enabled) c.bgSubtle else if (selected) c.actionSecondaryBg else c.bgSurface)
                .then(if (!enabled) Modifier.dashedPill(border) else Modifier.border(1.5.dp, border, CircleShape))
                .then(select)
                // The 1.5 dp border takes room besides the 16 dp padding, as in CSS: a row of chips breaks where the prototype does.
                .padding(horizontal = 17.5.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            val fg = if (!enabled) c.textDisabled else if (selected) c.actionSecondaryFg else c.textPrimary
            if (icon != null) Icon(icon, contentDescription = null, tint = fg, modifier = Modifier.size(18.dp))
            if (selected && check && avatar == null) Icon(MfpGlyphs.Check, contentDescription = null, tint = fg, modifier = Modifier.size(16.dp))
            avatar?.invoke()
            Text(text, style = sans(14f, 1.2f, if (selected) FontWeight.Bold else FontWeight.Medium), color = fg, maxLines = 1)
        }
    }
}

/** Tabs (mfp-tabs): text tabs over a 1 dp rule, 4 apart; the selected one in bold with a 3 dp `action-primary-bg` line. */
@Composable
fun MfpTabs(label: String, tabs: List<String>, selected: Int, onSelect: (Int) -> Unit, modifier: Modifier = Modifier) = Tabs(label, tabs, selected, onSelect, modifier, rememberScrollState())

@Composable
private fun Tabs(label: String, tabs: List<String>, selected: Int, onSelect: (Int) -> Unit, modifier: Modifier, scroll: ScrollState, onSelectedPlaced: (LayoutCoordinates) -> Unit = {}) {
    val c = MfpTheme.colors
    Row(
        modifier
            .fillMaxWidth()
            .drawBehind { drawRect(c.borderDefault, Offset(0f, size.height - 1.dp.toPx()), Size(size.width, 1.dp.toPx())) }
            .horizontalScroll(scroll)
            .selectableGroup()
            .semantics { contentDescription = label },
        horizontalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        tabs.forEachIndexed { i, text ->
            val on = i == selected
            Box(
                Modifier
                    .then(if (on) Modifier.onGloballyPositioned(onSelectedPlaced) else Modifier)
                    .heightIn(min = 48.dp)
                    .selectable(selected = on, role = Role.Tab, onClick = { onSelect(i) })
                    .drawBehind { if (on) drawRect(c.actionPrimaryBg, Offset(0f, size.height - 3.dp.toPx()), Size(size.width, 3.dp.toPx())) }
                    .padding(start = 16.dp, end = 16.dp, bottom = 3.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(text, style = sans(15f, 1.2f, if (on) FontWeight.Bold else FontWeight.Medium), color = if (on) c.textPrimary else c.textSecondary, maxLines = 1)
            }
        }
    }
}

/**
 * In a larger font, a SegmentedControl whose labels do not fit becomes Tabs that scroll, with the selected one in sight, and
 * no label is cut (SegmentedControl README, "Com fonte grande"). [padding] is what each option adds to its label; [equal]
 * is for options that share the width in equal parts.
 */
@Composable
internal fun MfpTabsWhenCut(label: String, options: List<String>, selected: Int, onSelect: (Int) -> Unit, modifier: Modifier, padding: Dp, equal: Boolean = false, segmented: @Composable (Modifier) -> Unit) {
    if (LocalDensity.current.fontScale <= 1f) return segmented(modifier)
    val measurer = rememberTextMeasurer()
    val style = sans(14f, 1.2f, FontWeight.Bold)
    BoxWithConstraints(modifier) {
        val widths = options.map { with(LocalDensity.current) { measurer.measure(it, style, maxLines = 1).size.width.toDp() } + padding }
        val room = maxWidth - 8.dp - 4.dp * (options.size - 1)
        if (if (equal) widths.all { it <= room / options.size } else widths.fold(0.dp, Dp::plus) <= room) return@BoxWithConstraints segmented(Modifier)
        val scroll = rememberScrollState()
        var place by remember { mutableStateOf<IntRange?>(null) }
        val peek = with(LocalDensity.current) { 40.dp.roundToPx() }
        LaunchedEffect(place, scroll.viewportSize) {
            val p = place ?: return@LaunchedEffect
            if (scroll.viewportSize == 0) return@LaunchedEffect
            // A piece of the next tab stays in sight, so that the row shows there is more (DIV-2674).
            val first = p.first - peek
            val last = p.last + peek
            if (last > scroll.value + scroll.viewportSize) scroll.scrollTo(last - scroll.viewportSize)
            if (first < scroll.value) scroll.scrollTo(first)
        }
        Tabs(label, options, selected, onSelect, Modifier, scroll) { at -> at.positionInParent().x.toInt().let { place = it..it + at.size.width } }
    }
}

/** 22 dp avatar inside a member chip (`.mfp-nutri-members .mfp-avatar`), in the tone of [MfpAvatar]; 20 dp under the Composer. */
@Composable
fun MfpMiniAvatar(name: String, tone: Int, size: Dp = 22.dp, initialSize: Float = 11f) {
    val c = MfpTheme.colors
    val (bg, fg) = when (tone) {
        2 -> c.avatar2Bg to c.avatar2Fg
        3 -> c.avatar3Bg to c.avatar3Fg
        4 -> c.avatar4Bg to c.avatar4Fg
        else -> c.avatar1Bg to c.avatar1Fg
    }
    Box(Modifier.size(size).background(bg, CircleShape).clearAndSetSemantics {}, contentAlignment = Alignment.Center) {
        val letter = mfpInitialSize(initialSize, size)
        Text(avatarInitial(name), color = fg, modifier = Modifier.wrapContentSize(unbounded = true), style = sans(initialSize, 1f, FontWeight.Bold).copy(fontSize = letter, lineHeight = letter))
    }
}

// -------------------------------------------------------------------------------------- SegmentedControl

/**
 * SegmentedControl, filter variant (mfp-segmented): mutually exclusive options on a `bg-subtle` pill; [inline] keeps the
 * natural width instead of filling the row; [wrap] breaks a label that does not fit into two lines instead of cutting it
 * (DEC-1675). The navigation variant is [MfpSectionNav].
 */
@Composable
fun MfpSegmentedControl(label: String, options: List<String>, selected: Int, onSelect: (Int) -> Unit, modifier: Modifier = Modifier, inline: Boolean = false, wrap: Boolean = false) =
    if (wrap) Segments(label, options, selected, onSelect, modifier, inline, true)
    else MfpTabsWhenCut(label, options, selected, onSelect, modifier, padding = 32.dp, equal = !inline) { Segments(label, options, selected, onSelect, it, inline, false) }

@Composable
private fun Segments(label: String, options: List<String>, selected: Int, onSelect: (Int) -> Unit, modifier: Modifier, inline: Boolean, wrap: Boolean) {
    val c = MfpTheme.colors
    Row(
        modifier
            .then(if (inline) Modifier else Modifier.fillMaxWidth())
            .background(c.bgSubtle, CircleShape)
            .padding(4.dp)
            .semantics { contentDescription = label }
            .selectableGroup(),
        horizontalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        options.forEachIndexed { index, text ->
            val on = index == selected
            Box(
                (if (inline) Modifier else Modifier.weight(1f))
                    .heightIn(min = 40.dp)
                    .clip(CircleShape)
                    .background(if (on) c.actionSecondaryBg else Color.Transparent)
                    .selectable(selected = on, onClick = { onSelect(index) }, role = Role.RadioButton)
                    .padding(horizontal = if (wrap) 8.dp else 16.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(text, style = sans(14f, 1.2f, if (on) FontWeight.Bold else FontWeight.Medium), color = if (on) c.actionSecondaryFg else c.textSecondary, maxLines = if (wrap) 2 else 1, textAlign = TextAlign.Center)
            }
        }
    }
}

