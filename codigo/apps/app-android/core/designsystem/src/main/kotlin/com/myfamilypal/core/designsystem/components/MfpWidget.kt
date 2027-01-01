package com.myfamilypal.core.designsystem.components

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.addPathNodes
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.ParentDataModifier
import androidx.compose.ui.layout.layoutId
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.constrainHeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.designsystem.theme.cssLineBox
import com.myfamilypal.core.designsystem.theme.darkTokens
import kotlin.math.roundToInt

// Widget (05-design/design-system/componentes/3-aprovado/Widget): block of the Home panel with three fixed formats
// (rectangle, square, circle) and three states (empty, in progress, done). Texts always come from the caller (catalog).

/** Brand primitives of the widgets, the same in both themes, as in mfp-components.css. */
private object WidgetPalette {
    val salvia200 = Color(0xFFC8D0B0)
    val salvia400 = Color(0xFF8B966C)
    val salvia500 = Color(0xFF7A8460)
    val rose200 = Color(0xFFE9C3BC)
    val rose300 = Color(0xFFD9A39B)
    val rose400 = Color(0xFFC58680)
    val abeto200 = Color(0xFFA9C5B3)
    val abeto300 = Color(0xFF7FA78F)
    val abeto500 = Color(0xFF437158)
    val nogueira200 = Color(0xFFD6BEA6)
    val nogueira300 = Color(0xFFC0A084)
    val nogueira500 = Color(0xFF8D6D52)
}

enum class MfpWidgetFormat(internal val span: Int) { Rect(2), Square(1), Circle(1) }

/** The streak has its own ring; [Off] leaves the flame grey (today is not complete yet). */
enum class MfpWidgetStreak { On, Off }

/** Colour of a member's ring and dots by the place in the Family screen (0 is the first), as the avatar's tone. */
fun mfpWidgetMemberColor(place: Int): Color = when (Math.floorMod(place, 4)) {
    0 -> WidgetPalette.salvia500
    1 -> WidgetPalette.rose400
    2 -> WidgetPalette.abeto500
    else -> WidgetPalette.nogueira500
}

/** What the pieces inside a widget need to know of it (the CSS descendants of `.mfp-widget--*`). */
private data class WidgetLook(
    val circle: Boolean = false,
    val empty: Boolean = false,
    val module: MfpModule? = null,
    val streak: MfpWidgetStreak? = null,
    val large: Boolean = false,
    val done: Boolean = false,
)

private val LocalWidgetLook = compositionLocalOf { WidgetLook() }

/** The first accessibility size of Android's font setting (1.5, 1.8 and 2); the ordinary ones end at 1.3. */
internal const val ACCESSIBILITY_FONT = 1.5f

/**
 * With an accessibility font every widget takes the whole row: the circle becomes a card with its ring beside the text,
 * the meals go one below the other and the empty widget has no art (Widget README, DEC-2388). The ordinary font changes nothing.
 */
internal val Density.accessibilityFont: Boolean get() = fontScale >= ACCESSIBILITY_FONT

@Composable
private fun widgetSans(size: Float, line: Float, weight: FontWeight = FontWeight.Normal): TextStyle =
    MaterialTheme.typography.bodyMedium.copy(fontSize = size.sp, lineHeight = (size * line).sp, fontWeight = weight)

@Composable
private fun widgetDisplay(size: Float, line: Float): TextStyle =
    MaterialTheme.typography.headlineMedium.copy(fontSize = size.sp, lineHeight = (size * line).sp)

private val WidgetTick = mfpStrokeIcon("WidgetTick", "M5 12l5 5 9-10", 3f)

/** Flame of the streak (filled, 24 grid). */
val MfpWidgetFlame: ImageVector by lazy {
    ImageVector.Builder("WidgetFlame", 24.dp, 24.dp, 24f, 24f).apply {
        addPath(addPathNodes("M12 2c2 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-5 1-8z"), fill = SolidColor(Color.Black))
    }.build()
}

// ------------------------------------------------------------------------------------------------- Grid

private data class WidgetSlot(val format: MfpWidgetFormat?) : ParentDataModifier {
    override fun Density.modifyParentData(parentData: Any?): Any = this@WidgetSlot
}

/** Place of a child of [MfpWidgetGrid]; without a [format] it takes the whole row. [MfpWidget] does it by itself. */
fun Modifier.mfpWidgetSlot(format: MfpWidgetFormat? = null): Modifier = then(WidgetSlot(format))

private val WidgetMinHeight = 168.dp
private val WidgetCircleMax = 220.dp

/**
 * Grid of the panel: 2, 4 or 6 columns by the width of its own area, dense (RN-INI-PAINEL-001). It has the height of its
 * content, so it goes inside a screen that already scrolls. Squares keep 1:1 and only grow with a larger font; with an
 * accessibility font there is one widget per row, as tall as its text.
 */
@Composable
fun MfpWidgetGrid(modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    Layout(content, modifier) { measurables, constraints ->
        val width = constraints.maxWidth
        val columns = widgetColumns(width.toDp().value)
        val gap = (if (columns == 2) 12.dp else 16.dp).roundToPx()
        val cell = (width - gap * (columns - 1)) / columns.toFloat()
        val large = accessibilityFont
        val formats = measurables.map { m -> (m.parentData as? WidgetSlot)?.format.takeUnless { large } }
        val cells = placeWidgets(formats.map { it?.span ?: columns }, columns)
        fun left(column: Int) = (column * (cell + gap)).roundToInt()
        fun widthOf(c: WidgetCell) = left(c.column + c.span) - gap - left(c.column)

        val rowHeights = IntArray((cells.maxOfOrNull { it.row } ?: -1) + 1)
        // A child that takes the row may measure by its constraints (EnergySummaryCompact), so it has no intrinsic height.
        val whole = measurables.mapIndexed { i, m -> if (formats[i] == null) m.measure(Constraints.fixedWidth(widthOf(cells[i]))) else null }
        measurables.forEachIndexed { i, m ->
            val w = widthOf(cells[i])
            val height = when (formats[i]) {
                null -> whole[i]!!.height
                MfpWidgetFormat.Rect -> maxOf(m.maxIntrinsicHeight(w), WidgetMinHeight.roundToPx())
                MfpWidgetFormat.Square -> maxOf(m.maxIntrinsicHeight(w), w)
                MfpWidgetFormat.Circle -> minOf(w, WidgetCircleMax.roundToPx())
            }
            rowHeights[cells[i].row] = maxOf(rowHeights[cells[i].row], height)
        }
        val tops = IntArray(rowHeights.size)
        for (r in 1 until tops.size) tops[r] = tops[r - 1] + rowHeights[r - 1] + gap
        val placeables = measurables.mapIndexed { i, m ->
            val w = widthOf(cells[i])
            whole[i] ?: when (formats[i]) {
                MfpWidgetFormat.Circle -> minOf(w, WidgetCircleMax.roundToPx()).let { m.measure(Constraints.fixed(it, it)) }
                MfpWidgetFormat.Square -> m.measure(Constraints.fixed(w, maxOf(m.maxIntrinsicHeight(w), w)))
                else -> m.measure(Constraints.fixed(w, rowHeights[cells[i].row]))
            }
        }
        val height = if (rowHeights.isEmpty()) 0 else tops.last() + rowHeights.last()
        layout(width, constraints.constrainHeight(height)) {
            placeables.forEachIndexed { i, p -> p.placeRelative(left(cells[i].column) + (widthOf(cells[i]) - p.width) / 2, tops[cells[i].row]) }
        }
    }
}

// ------------------------------------------------------------------------------------------------- Widget

/**
 * One widget. With [onClick] the whole widget is one target and [label] says its title and state in one sentence; without
 * it, the pieces inside have their own (the rings of the family diary). [progress] (0 to 1) fills the ring of a circle.
 * [foot] stays at the bottom.
 */
@Composable
fun MfpWidget(
    format: MfpWidgetFormat,
    modifier: Modifier = Modifier,
    label: String? = null,
    onClick: (() -> Unit)? = null,
    module: MfpModule? = null,
    empty: Boolean = false,
    /** The brand art of the empty state, in the corner; off where the foot reaches it (the row of days of the week). */
    art: Boolean = empty,
    done: Boolean = false,
    progress: Float = 0f,
    streak: MfpWidgetStreak? = null,
    foot: (@Composable () -> Unit)? = null,
    content: @Composable () -> Unit,
) {
    val c = MfpTheme.colors
    val large = LocalDensity.current.accessibilityFont
    val ringed = format == MfpWidgetFormat.Circle
    val circle = ringed && !large
    val shape = if (circle) CircleShape else RoundedCornerShape(28.dp)
    val whole = if (onClick != null) Modifier.clickable(role = Role.Button, onClick = onClick) else Modifier
    val spoken = if (label != null) Modifier.semantics { contentDescription = label } else Modifier
    val ring = when {
        streak != null -> WidgetPalette.rose400
        module == MfpModule.Alimentacao -> WidgetPalette.salvia500
        module == MfpModule.Saude -> WidgetPalette.abeto500
        else -> c.actionPrimaryBg
    }
    val face = if (circle) {
        Modifier.background(c.progressTrack).drawBehind { conicRing(if (empty) 0f else progress, ring, if (empty) c.bgApp else c.bgSurface, 9.dp.toPx()) }
    } else {
        Modifier
            .background(if (empty) c.bgApp else c.bgSurface)
            .border(1.dp, if (done) c.successFg.copy(alpha = c.successFg.alpha * 0.55f) else c.borderDefault, shape)
    }
    val corner = if (art && !ringed && !large) {
        val alpha = if (c === darkTokens) 0.35f else 0.9f
        Modifier.drawBehind {
            val side = minOf(size.width * 0.34f, 112.dp.toPx())
            brandBlocks(Offset(size.width - side + 10.dp.toPx(), size.height - side + 10.dp.toPx()), side, WidgetPalette.salvia200, WidgetPalette.rose200, WidgetPalette.abeto200, WidgetPalette.nogueira200, alpha)
        }
    } else {
        Modifier
    }
    Box(modifier.mfpWidgetSlot(format).clip(shape).then(face).then(corner).then(whole).then(spoken)) {
        // The sentence of the whole widget replaces what its pieces would say one by one.
        val pieces = if (label != null) Modifier.clearAndSetSemantics {} else Modifier
        CompositionLocalProvider(LocalWidgetLook provides WidgetLook(circle, empty, module, streak, large, done)) {
            if (circle) {
                Column(pieces.fillMaxSize(), verticalArrangement = Arrangement.spacedBy(2.dp, Alignment.CenterVertically), horizontalAlignment = Alignment.CenterHorizontally) {
                    content()
                    foot?.invoke()
                }
                if (done) Box(pieces.fillMaxSize()) { CircleCheck() }
            } else if (ringed) {
                RingCard(pieces.padding(17.dp), { drawCircle(c.progressTrack); conicRing(if (empty) 0f else progress, ring, if (empty) c.bgApp else c.bgSurface, 9.dp.toPx()) }) {
                    content()
                    if (foot != null) Box(Modifier.padding(top = 8.dp)) { foot() }
                }
                if (done) WidgetCheck(Modifier.align(Alignment.TopEnd).padding(top = 13.dp, end = 13.dp))
            } else {
                Column(pieces.fillMaxSize().padding(17.dp)) {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) { content() }
                    if (foot != null) {
                        Spacer(Modifier.weight(1f))
                        Box(Modifier.fillMaxWidth().padding(top = 8.dp)) { foot() }
                    }
                }
                if (done) WidgetCheck(Modifier.align(Alignment.TopEnd).padding(top = 13.dp, end = 13.dp))
            }
        }
    }
}

private object WidgetHeadId

/** The circle with an accessibility font: the head on top and, below it, a ring of a fixed size beside the other texts. */
@Composable
private fun RingCard(modifier: Modifier, ring: DrawScope.() -> Unit, content: @Composable () -> Unit) {
    Layout({ Canvas(Modifier.size(72.dp), ring); content() }, modifier.fillMaxWidth()) { measurables, constraints ->
        val gap = 8.dp.roundToPx()
        val line = 2.dp.roundToPx()
        val loose = constraints.copy(minWidth = 0, minHeight = 0)
        val disc = measurables.first().measure(Constraints())
        val start = disc.width + gap * 2
        val (heads, others) = measurables.drop(1).partition { it.layoutId == WidgetHeadId }
        val head = heads.map { it.measure(loose) }
        val texts = others.map { it.measure(loose.copy(maxWidth = (constraints.maxWidth - start).coerceAtLeast(0))) }
        val top = head.sumOf { it.height + gap }
        val textHeight = texts.sumOf { it.height } + line * (texts.size - 1).coerceAtLeast(0)
        val body = maxOf(disc.height, textHeight)
        layout(constraints.maxWidth, top + body) {
            var y = 0
            head.forEach { it.placeRelative(0, y); y += it.height + gap }
            disc.placeRelative(0, top + (body - disc.height) / 2)
            y = top + (body - textHeight) / 2
            texts.forEach { it.placeRelative(start, y); y += it.height + line }
        }
    }
}

/**
 * Space of a widget still loading, in the size of its [format]; without one, the day summary that takes the whole row
 * (72 dp). As approved in `InicioPainel?state=carregando`, a circle also waits as a square.
 */
@Composable
fun MfpWidgetSkeleton(format: MfpWidgetFormat?, still: Boolean, modifier: Modifier = Modifier) {
    val height = when {
        format == null -> Modifier.height(72.dp)
        LocalDensity.current.accessibilityFont -> Modifier.height(WidgetMinHeight)
        else -> Modifier
    }
    Box(modifier.mfpWidgetSlot(format).then(height).clip(RoundedCornerShape(28.dp)).skeletonShine(still))
}

/** Track, arc from the top and the disc that leaves only the ring, as the `conic-gradient` of the prototype. */
internal fun DrawScope.conicRing(value: Float, color: Color, disc: Color, stroke: Float) {
    val sweep = 360f * (value.coerceIn(0f, 1f) * 100).roundToInt() / 100f
    if (sweep > 0f) drawArc(color, -90f, sweep, useCenter = true)
    drawCircle(disc, radius = size.minDimension / 2 - stroke)
}

/** The four blocks of the brand in a square of [side], from [origin] (48 grid). */
private fun DrawScope.brandBlocks(origin: Offset, side: Float, salvia: Color, rose: Color, abeto: Color, nogueira: Color, alpha: Float = 1f) {
    val u = side / 48f
    val corner = CornerRadius(4.5f * u, 4.5f * u)
    fun block(x: Float, y: Float, w: Float, h: Float, color: Color) = drawRoundRect(color, origin + Offset(x * u, y * u), Size(w * u, h * u), corner, alpha = alpha)
    block(6f, 6f, 17f, 21f, salvia)
    drawCircle(rose, 8.5f * u, origin + Offset(33.5f * u, 14.5f * u), alpha = alpha)
    block(25f, 25f, 17f, 17f, abeto)
    block(6f, 29f, 17f, 13f, nogueira)
}

/** Tick in the corner of a done widget; the state is also in its text. */
@Composable
private fun WidgetCheck(modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    Box(modifier.size(24.dp).background(c.successFg, CircleShape), contentAlignment = Alignment.Center) {
        Icon(WidgetTick, contentDescription = null, tint = c.bgSurface, modifier = Modifier.size(14.dp))
    }
}

/** On a circle the tick sits 6 % in from the top and the right. */
@Composable
private fun CircleCheck() {
    Layout({ WidgetCheck() }) { measurables, constraints ->
        val tick = measurables.single().measure(Constraints())
        val inset = (constraints.maxWidth * 0.06f).roundToInt()
        layout(constraints.maxWidth, constraints.maxHeight) { tick.place(constraints.maxWidth - tick.width - inset, inset) }
    }
}

// ------------------------------------------------------------------------------------------------- Texts

/** Icon in the colour of the module and title in small capitals. [face] replaces the icon with a member's avatar. */
@Composable
fun MfpWidgetHead(title: String, modifier: Modifier = Modifier, icon: ImageVector? = null, face: (@Composable () -> Unit)? = null, end: (@Composable () -> Unit)? = null) {
    val c = MfpTheme.colors
    val look = LocalWidgetLook.current
    val pieces: @Composable () -> Unit = {
        if (icon != null || face != null) {
            val (bg, fg) = look.module?.let { moduleColors(it) } ?: (c.bgSubtle to c.textSecondary)
            val tint = when (look.streak) {
                MfpWidgetStreak.On -> WidgetPalette.rose400
                MfpWidgetStreak.Off -> c.borderStrong
                null -> fg
            }
            Box(Modifier.size(if (look.circle) 24.dp else 28.dp).background(bg, CircleShape).clearAndSetSemantics {}, contentAlignment = Alignment.Center) {
                if (face != null) Box(Modifier.wrapContentSize(unbounded = true)) { face() } else if (icon != null) Icon(icon, contentDescription = null, tint = tint, modifier = Modifier.size(16.dp))
            }
        }
    }
    val text: @Composable (Modifier) -> Unit = { m ->
        Text(
            title.uppercase(LocalConfiguration.current.locales[0]),
            m.semantics { heading(); contentDescription = title },
            style = widgetSans(if (look.circle) 10f else 11f, 1.25f, FontWeight.Bold).copy(letterSpacing = 0.05.em),
            color = c.textSecondary,
            maxLines = if (look.large) Int.MAX_VALUE else 2,
            overflow = TextOverflow.Ellipsis,
            textAlign = if (look.circle) TextAlign.Center else null,
        )
    }
    if (look.circle) {
        Column(modifier, verticalArrangement = Arrangement.spacedBy(2.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            pieces()
            text(Modifier)
        }
    } else {
        // With an accessibility font the tick of a done widget would sit over a title that reaches the end.
        val tick = if (look.large && look.done) 24.dp else 0.dp
        Row(modifier.layoutId(WidgetHeadId).fillMaxWidth().padding(end = tick), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            pieces()
            if (look.large && end != null) {
                MfpBesideOrBelow(Modifier.weight(1f), { text(Modifier) }, { end() }, belowGap = 6.dp, atStart = true)
            } else {
                text(Modifier.weight(1f))
                end?.invoke()
            }
        }
    }
}

/** The number of the widget, in the display font. */
@Composable
fun MfpWidgetValue(text: String, modifier: Modifier = Modifier) {
    val style = if (LocalWidgetLook.current.circle) widgetDisplay(26f, 1f) else widgetDisplay(28f, 1.1f)
    Text(text, modifier.cssLineBox(style.lineHeight), style = style, color = MfpTheme.colors.textPrimary)
}

@Composable
fun MfpWidgetLabel(text: AnnotatedString, modifier: Modifier = Modifier) =
    Text(text, modifier.emptyWidth(), style = widgetSans(15f, 1.35f, FontWeight.Medium), color = MfpTheme.colors.textPrimary)

@Composable
fun MfpWidgetLabel(text: String, modifier: Modifier = Modifier) = MfpWidgetLabel(AnnotatedString(text), modifier)

/** Secondary line. In a circle it is 13 characters wide, so it stays inside the ring. */
@Composable
fun MfpWidgetMeta(text: String, modifier: Modifier = Modifier, strong: Boolean = false) {
    val circle = LocalWidgetLook.current.circle
    val style = (if (circle) widgetSans(11f, 1.25f) else widgetSans(13f, 1.4f)).let { if (strong) it.copy(fontWeight = FontWeight.Bold) else it }
    val measurer = rememberTextMeasurer()
    val width = if (circle) with(LocalDensity.current) { (measurer.measure("0", style).size.width * 13).toDp() } else null
    Text(
        text,
        if (width != null) modifier.widthIn(max = width) else modifier.emptyWidth(),
        style = style,
        color = MfpTheme.colors.textSecondary,
        textAlign = if (circle) TextAlign.Center else null,
    )
}

/** The text of an empty widget leaves 36 % of the width to the brand art, which an accessibility font does not have. */
@Composable
private fun Modifier.emptyWidth(): Modifier = LocalWidgetLook.current.let { if (it.empty && !it.large) fillMaxWidth(0.64f) else this }

/** Looks like a small button inside a widget that is one target as a whole. */
@Composable
fun MfpWidgetAction(text: String, modifier: Modifier = Modifier, primary: Boolean = false) {
    val c = MfpTheme.colors
    Box(modifier.heightIn(min = 40.dp).background(if (primary) c.actionPrimaryBg else c.actionSecondaryBg, CircleShape).padding(horizontal = 17.5.dp), contentAlignment = Alignment.Center) {
        Text(text, style = widgetSans(14f, 1.2f, FontWeight.Bold), color = if (primary) c.actionPrimaryFg else c.actionSecondaryFg, textAlign = TextAlign.Center)
    }
}

// ------------------------------------------------------------------------------------------------- Members

/** [label] is what a screen reader says of the ring: name and value in words. */
data class MfpWidgetMember(val id: String, val name: String, val tone: Int, val color: Color, val progress: Float, val meta: String, val label: String, val done: Boolean = false)

/** One ring per member around the avatar; each is its own target. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun MfpWidgetMembers(members: List<MfpWidgetMember>, onClick: (MfpWidgetMember) -> Unit, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    FlowRow(modifier.padding(top = 4.dp), horizontalArrangement = Arrangement.spacedBy(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        members.forEach { m ->
            Box(Modifier.clickable(role = Role.Button) { onClick(m) }.semantics { contentDescription = m.label }) {
                Column(Modifier.widthIn(min = 64.dp).clearAndSetSemantics {}, verticalArrangement = Arrangement.spacedBy(4.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    Box(Modifier.size(56.dp), contentAlignment = Alignment.Center) {
                        Canvas(Modifier.fillMaxSize()) {
                            drawCircle(c.progressTrack)
                            conicRing(m.progress, m.color, c.bgSurface, 5.dp.toPx())
                        }
                        MfpAvatar(m.name, tone = m.tone)
                        if (m.done) {
                            Box(
                                Modifier.align(Alignment.BottomEnd).offset(2.dp, 2.dp).size(20.dp).background(c.bgSurface, CircleShape).padding(2.dp).background(c.successFg, CircleShape),
                                contentAlignment = Alignment.Center,
                            ) { Icon(WidgetTick, contentDescription = null, tint = c.bgSurface, modifier = Modifier.size(12.dp)) }
                        }
                    }
                    Text(m.name, style = widgetSans(13f, 1.3f, FontWeight.Medium), color = c.textPrimary)
                    Text(m.meta, style = widgetSans(12f, 1.3f), color = c.textSecondary)
                }
            }
        }
    }
}

/** [state] is written, and [done] only adds the colour. */
data class MfpWidgetListItem(val id: String, val name: String, val tone: Int, val state: String, val done: Boolean = false)

/** Short list, one pill per member. With an accessibility font a state that does not fit beside the name goes below it. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun MfpWidgetList(items: List<MfpWidgetListItem>, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    val large = LocalWidgetLook.current.large
    FlowRow(modifier, horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        items.forEach { item ->
            val texts: @Composable () -> Unit = {
                Text(item.name, style = widgetSans(12f, 1.3f), color = c.textPrimary)
                Text(item.state, style = widgetSans(12f, 1.3f, if (item.done) FontWeight.Medium else FontWeight.Normal), color = if (item.done) c.successFg else c.textSecondary)
            }
            Row(
                Modifier.background(c.bgSubtle, if (large) RoundedCornerShape(18.dp) else CircleShape).padding(start = 2.dp, top = 2.dp, end = 8.dp, bottom = 2.dp),
                horizontalArrangement = Arrangement.spacedBy(4.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                MfpMiniAvatar(item.name, item.tone)
                if (large) FlowRow(horizontalArrangement = Arrangement.spacedBy(4.dp)) { texts() } else texts()
            }
        }
    }
}

// ------------------------------------------------------------------------------------------------- Meals and weeks

enum class MfpWidgetMealState { Past, Next, Later }

data class MfpWidgetMeal(val meal: String, val dish: String, val state: MfpWidgetMealState)

/** Meals of the day in their order: side by side or, with an accessibility font, one below the other with the whole dish. */
@Composable
fun MfpWidgetMeals(meals: List<MfpWidgetMeal>, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    val large = LocalWidgetLook.current.large
    val meal: @Composable (MfpWidgetMeal, Modifier) -> Unit = { m, place ->
        val next = m.state == MfpWidgetMealState.Next
        Column(
            place
                .alpha(if (m.state == MfpWidgetMealState.Past) 0.6f else 1f)
                .background(if (next) c.moduleAlimentacaoBg else c.bgSubtle, RoundedCornerShape(12.dp))
                .padding(8.dp),
            verticalArrangement = Arrangement.spacedBy(2.dp),
        ) {
            Text(m.meal, style = widgetSans(12f, 1.3f), color = if (next) c.moduleAlimentacaoFg else c.textSecondary)
            Text(m.dish, style = widgetSans(12f, 1.3f, FontWeight.Medium), color = c.textPrimary, maxLines = if (large) Int.MAX_VALUE else 1, overflow = TextOverflow.Ellipsis)
        }
    }
    if (large) {
        Column(modifier.fillMaxWidth().padding(top = 4.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) { meals.forEach { meal(it, Modifier.fillMaxWidth()) } }
    } else {
        Row(modifier.fillMaxWidth().padding(top = 4.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) { meals.forEach { meal(it, Modifier.weight(1f)) } }
    }
}

/** A day of the week of workouts: one dot per member who trained. */
data class MfpWidgetWeekDay(val initial: String, val dots: List<Color>, val today: Boolean = false)

/** Seven days with a dot per member. Decorative: the sentence of the widget says the total. */
@Composable
fun MfpWidgetWeek(days: List<MfpWidgetWeekDay>, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    Row(modifier.fillMaxWidth().clearAndSetSemantics {}, horizontalArrangement = Arrangement.spacedBy(4.dp), verticalAlignment = Alignment.Bottom) {
        days.forEach { day ->
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Column(Modifier.heightIn(min = 26.dp), verticalArrangement = Arrangement.spacedBy(2.dp, Alignment.Bottom)) {
                    day.dots.forEach { Box(Modifier.size(8.dp).background(it, CircleShape)) }
                    if (day.dots.isEmpty()) {
                        Canvas(Modifier.size(8.dp)) {
                            val stroke = 1.5.dp.toPx()
                            drawCircle(c.borderStrong, (size.minDimension - stroke) / 2, style = Stroke(stroke, pathEffect = PathEffect.dashPathEffect(floatArrayOf(stroke * 2, stroke))))
                        }
                    }
                }
                DayInitial(day.initial, FontWeight.Medium, if (day.today) c.textPrimary else c.textSecondary)
            }
        }
    }
}

/** A day of the week's menu: one dot per planned meal, filled when it was logged. */
data class MfpWidgetPlanDay(val initial: String, val logged: List<Boolean>, val today: Boolean = false)

/** Week's menu, one column per day. Decorative: the sentence of the widget says the count. */
@Composable
fun MfpWidgetPlan(days: List<MfpWidgetPlanDay>, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    val color = WidgetPalette.salvia500
    Row(modifier.fillMaxWidth().clearAndSetSemantics {}, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
        days.forEach { day ->
            Column(
                Modifier.weight(1f).background(if (day.today) c.bgSubtle else Color.Transparent, RoundedCornerShape(12.dp)).padding(vertical = 6.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                DayInitial(day.initial, if (day.today) FontWeight.Bold else FontWeight.Medium, if (day.today) c.textPrimary else c.textSecondary)
                Column(Modifier.size(width = 19.dp, height = (((day.logged.size + 1) / 2) * 11 - 3).coerceAtLeast(0).dp), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                    day.logged.chunked(2).forEach { pair ->
                        Row(horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                            pair.forEach { logged -> Box(Modifier.size(8.dp).then(if (logged) Modifier.background(color, CircleShape) else Modifier.border(1.5.dp, color, CircleShape))) }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun DayInitial(text: String, weight: FontWeight, color: Color) {
    val style = widgetSans(11f, 1f, weight)
    Text(text, Modifier.cssLineBox(style.lineHeight), style = style, color = color)
}

// ------------------------------------------------------------------------------------------------- Celebration

/**
 * The day is complete: takes the whole row and is announced once. It grows in, and the system's "remove animations"
 * makes it appear at once (Compose follows the animator duration scale).
 */
@Composable
fun MfpWidgetCelebrate(title: String, modifier: Modifier = Modifier, body: String? = null) {
    val c = MfpTheme.colors
    val enter = remember { Animatable(0f) }
    LaunchedEffect(Unit) { enter.animateTo(1f, tween(320)) }
    Row(
        modifier
            .mfpWidgetSlot()
            .fillMaxWidth()
            .graphicsLayer {
                alpha = enter.value
                scaleX = 0.96f + 0.04f * enter.value
                scaleY = scaleX
            }
            .background(c.bgBrand, RoundedCornerShape(28.dp))
            .padding(16.dp)
            .semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Polite },
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            val style = widgetDisplay(22f, 1.15f)
            Text(title, Modifier.cssLineBox(style.lineHeight), style = style, color = c.textOnBrand)
            if (body != null) Text(body, style = widgetSans(14f, 1.4f), color = c.textOnBrand)
        }
        Canvas(Modifier.size(56.dp)) { brandBlocks(Offset.Zero, size.width, WidgetPalette.salvia400, WidgetPalette.rose300, WidgetPalette.abeto300, WidgetPalette.nogueira300) }
    }
}

@Preview(widthDp = 390)
@Composable
private fun MfpWidgetPreview() {
    MfpTheme {
        MfpWidgetGrid(Modifier.background(MfpTheme.colors.bgApp).padding(16.dp)) {
            MfpWidget(MfpWidgetFormat.Rect, module = MfpModule.Alimentacao) {
                MfpWidgetHead("Diário da família", icon = MfpGlyphs.Clock)
                MfpWidgetMembers(
                    listOf(
                        MfpWidgetMember("g", "Guilherme", 1, mfpWidgetMemberColor(0), 0.59f, "59%", "Guilherme, 59%"),
                        MfpWidgetMember("m", "Marina", 2, mfpWidgetMemberColor(1), 1f, "meta atingida", "Marina, meta atingida", done = true),
                    ),
                    onClick = {},
                )
            }
            MfpWidget(MfpWidgetFormat.Rect, label = "Cardápio de hoje, sem cardápio esta semana", onClick = {}, module = MfpModule.Alimentacao, empty = true, foot = { MfpWidgetAction("Gerar cardápio") }) {
                MfpWidgetHead("Cardápio de hoje", icon = MfpGlyphs.Clock)
                MfpWidgetLabel("Sem cardápio esta semana")
            }
            MfpWidgetCelebrate("Dia completo!", body = "Sequência de 7 dias")
            MfpWidget(MfpWidgetFormat.Circle, label = "Dia completo, 3 de 5", onClick = {}, progress = 0.6f) {
                MfpWidgetHead("Dia completo", icon = MfpGlyphs.CheckCircle)
                MfpWidgetValue("3 de 5")
                MfpWidgetMeta("Falta o jantar e o treino")
            }
            MfpWidget(MfpWidgetFormat.Circle, label = "Sequência, 6 dias", onClick = {}, progress = 6 / 7f, streak = MfpWidgetStreak.Off) {
                MfpWidgetHead("Sequência", icon = MfpWidgetFlame)
                MfpWidgetValue("6 dias")
                MfpWidgetMeta("Recorde: 12 dias")
            }
        }
    }
}
