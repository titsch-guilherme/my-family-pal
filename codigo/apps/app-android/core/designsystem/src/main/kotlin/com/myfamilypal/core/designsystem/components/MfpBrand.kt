package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.only
import androidx.compose.foundation.layout.WindowInsetsSides
import androidx.compose.foundation.layout.WindowInsets
import com.myfamilypal.core.designsystem.theme.cssLineBox
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.addPathNodes
import androidx.compose.ui.graphics.vector.group
import androidx.compose.ui.graphics.vector.rememberVectorPainter
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.LinkAnnotation
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextLinkStyles
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.withLink
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.material3.MaterialTheme
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.designsystem.theme.darkTokens

// Brand pieces of the entry screens (Login, Termos, Criar sua família, Aceitar convite), as the approved prototypes
// draw them (proto-logo, proto-wordmark, proto-art and proto-entry in 05-design/telas/_compartilhado/proto.css):
// the four-block symbol with the name, the large wordmark and the block illustration of the cover.

/** Colours of the four blocks: sálvia, rosé, abeto and nogueira. The brand art uses primitives, one set per theme. */
private class BrandBlocks(val salvia: Color, val rose: Color, val abeto: Color, val nogueira: Color)

private val lightBlocks = BrandBlocks(Color(0xFF4A5539), Color(0xFFC58680), Color(0xFF437158), Color(0xFF8D6D52))
private val darkBlocks = BrandBlocks(Color(0xFF8B966C), Color(0xFFD9A39B), Color(0xFF7FA78F), Color(0xFFC0A084))

private fun brandSymbolVector(c: BrandBlocks): ImageVector =
    ImageVector.Builder("MfpBrandSymbol", 48.dp, 48.dp, 48f, 48f).apply {
        // Alone and in the logo the drawing takes 110 % of the grid, centred (05-design/marca/README.md).
        group(scaleX = 1.1f, scaleY = 1.1f, pivotX = 24f, pivotY = 24f) {
            block(6f, 6f, 17f, 21f, c.salvia)
            addPath(addPathNodes("M42 14.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0z"), fill = SolidColor(c.rose))
            block(25f, 25f, 17f, 17f, c.abeto)
            block(6f, 29f, 17f, 13f, c.nogueira)
        }
    }.build()

/** One block of the symbol: a rectangle with 4.5 corners. */
private fun ImageVector.Builder.block(x: Float, y: Float, w: Float, h: Float, color: Color) {
    val r = 4.5f
    val d = "M${x + r} ${y}h${w - 2 * r}a$r $r 0 0 1 $r ${r}v${h - 2 * r}a$r $r 0 0 1-$r ${r}h${2 * r - w}a$r $r 0 0 1-$r-${r}v${2 * r - h}a$r $r 0 0 1 $r-${r}z"
    addPath(addPathNodes(d), fill = SolidColor(color))
}

private val lightSymbol by lazy { brandSymbolVector(lightBlocks) }
private val darkSymbol by lazy { brandSymbolVector(darkBlocks) }

/**
 * The "four blocks" symbol (05-design/marca/logotipo/simbolo.svg, ADR-0080), on its 48 grid and without a tile behind.
 * Decorative: the name beside it is the text.
 */
@Composable
fun MfpBrandSymbol(modifier: Modifier = Modifier, size: Dp = 48.dp) {
    androidx.compose.foundation.Image(
        rememberVectorPainter(if (MfpTheme.colors === darkTokens) darkSymbol else lightSymbol),
        contentDescription = null,
        modifier = modifier.size(size).clearAndSetSemantics {},
    )
}

/** Logo lockup (proto-logo): the symbol and the name in Fraunces 600 22/1, 12 dp apart. */
@Composable
fun MfpBrandLogo(modifier: Modifier = Modifier, name: String = "My Family Pal", showName: Boolean = true) {
    Row(modifier, horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
        MfpBrandSymbol(size = 44.dp)
        if (showName) Text(name, style = MaterialTheme.typography.headlineLarge.copy(fontSize = 22.sp, lineHeight = 22.sp), color = MfpTheme.colors.textPrimary)
    }
}

/** Large wordmark of the Login (proto-wordmark): Fraunces 600 44/0.95, 56 from expanded. */
@Composable
fun MfpBrandWordmark(text: String = "My Family Pal", modifier: Modifier = Modifier, large: Boolean = false) {
    val size = if (large) 56 else 44
    Text(
        text,
        modifier.cssLineBox((size * 0.95).sp),
        style = MaterialTheme.typography.displayLarge.copy(fontSize = size.sp, lineHeight = (size * 0.95).sp, fontWeight = FontWeight.SemiBold),
        color = MfpTheme.colors.textPrimary,
    )
}

/**
 * Block illustration of the cover (sálvia, rosé, abeto, nogueira), viewBox 480×288 scaled to cover its box
 * (`xMidYMid slice`), on `bg-app` with a 1 dp `border-default` and radius-2xl.
 */
@Composable
fun MfpBrandArt(modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(28.dp)
    Canvas(
        modifier
            .clip(shape)
            .background(c.bgApp)
            .border(1.dp, c.borderDefault, shape)
            .clearAndSetSemantics {},
    ) {
        val s = maxOf(size.width / 480f, size.height / 288f)
        val dx = (size.width - 480f * s) / 2f
        val dy = (size.height - 288f * s) / 2f
        translate(dx, dy) {
            scale(s, s, pivot = Offset.Zero) {
                fun block(color: Color, x: Float, y: Float, w: Float, h: Float, r: Float) =
                    drawRoundRect(color, Offset(x, y), Size(w, h), CornerRadius(r, r))
                block(Color(0xFF4A5539), 0f, -28f, 200f, 212f, 28f) // salvia-700
                block(Color(0xFFC58680), 208f, 16f, 128f, 128f, 64f) // rose-400
                block(Color(0xFF437158), 344f, 0f, 136f, 176f, 28f) // abeto-500
                block(Color(0xFF8D6D52), 0f, 192f, 200f, 108f, 28f) // nogueira-500
                block(c.bgSubtle, 208f, 152f, 272f, 148f, 28f)
                for (cy in listOf(184f, 216f, 248f)) for (cx in 240..432 step 32) drawCircle(Color(0xFFD9A39B), 12f, Offset(cx.toFloat(), cy)) // rose-300
            }
        }
    }
}

/**
 * Entry screens without app navigation (proto-entry): in compact one column, `top` on top and `bottom` anchored at the
 * bottom (padding 36/24/32, gap 16); from 600 dp a centered column (max 560, padding 48/32, gap 32) with the groups
 * centered; from 840 dp the cover illustration beside the form (1.1fr | 1fr, pane max 480; 1.4fr | 1fr and 520 from
 * 1200 dp). `inlineArt` shows the illustration above the content below 840 dp (Login: 220 dp, 260 from 600).
 * Groups are stacked with 16 dp; pass `middle` for a third group between them (Criar sua família, Aceitar convite).
 */
@Composable
fun MfpEntryScreen(
    modifier: Modifier = Modifier,
    inlineArt: Boolean = false,
    middle: (@Composable ColumnScope.() -> Unit)? = null,
    bottom: (@Composable ColumnScope.() -> Unit)? = null,
    overlay: (@Composable BoxScope.() -> Unit)? = null,
    top: @Composable ColumnScope.() -> Unit,
) {
    val c = MfpTheme.colors
    // The background runs edge to edge; the content stays above the navigation bar and the keyboard (the app frame
    // already clears the status bar), as the prototype's bottom group sits above the viewport's edge.
    BoxWithConstraints(modifier.fillMaxSize().background(c.bgApp).windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Bottom + WindowInsetsSides.Horizontal))) {
        val w = maxWidth
        val compact = w < 600.dp
        val side = w >= 840.dp
        val paneMax = when {
            w >= 1200.dp -> 520.dp
            side -> 480.dp
            else -> 560.dp
        }
        val pane: @Composable (Modifier) -> Unit = { paneModifier ->
            BoxWithConstraints(paneModifier.fillMaxHeight(), contentAlignment = Alignment.TopCenter) {
                val minHeight = maxHeight
                Column(
                    Modifier
                        .widthIn(max = if (compact) Dp.Unspecified else paneMax)
                        .fillMaxWidth()
                        .verticalScroll(rememberScrollState())
                        .heightIn(min = minHeight)
                        .padding(
                            start = if (compact) 24.dp else 32.dp,
                            end = if (compact) 24.dp else 32.dp,
                            top = if (compact) 36.dp else 48.dp,
                            bottom = if (compact) 32.dp else 48.dp,
                        ),
                    // compact: space-between with a 16 dp gap (the top padding of the later groups is that gap).
                    verticalArrangement = if (compact) Arrangement.SpaceBetween else Arrangement.spacedBy(32.dp, Alignment.CenterVertically),
                ) {
                    val gap = if (compact) Modifier.padding(top = 16.dp) else Modifier
                    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                        if (inlineArt && !side) MfpBrandArt(Modifier.fillMaxWidth().height(if (compact) 220.dp else 260.dp))
                        top()
                    }
                    if (middle != null) {
                        Column(gap, verticalArrangement = Arrangement.spacedBy(20.dp), content = middle)
                    }
                    if (bottom != null) {
                        Column(gap, verticalArrangement = Arrangement.spacedBy(if (middle != null) 12.dp else 16.dp), content = bottom)
                    }
                }
            }
        }
        if (side) {
            val artWeight = if (w >= 1200.dp) 1.4f else 1.1f
            Row(Modifier.fillMaxSize()) {
                Box(Modifier.weight(artWeight).fillMaxHeight().padding(24.dp)) { MfpBrandArt(Modifier.fillMaxSize()) }
                pane(Modifier.weight(1f))
            }
        } else {
            pane(Modifier.fillMaxWidth())
        }
        overlay?.invoke(this)
    }
}

/** Dashed note of pending content on the entry screens (Termos: texts to be defined). */
@Composable
fun MfpEntryNote(text: String, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    Text(
        text,
        modifier
            .fillMaxWidth()
            .drawBehind {
                val stroke = 1.5.dp.toPx()
                val r = 16.dp.toPx()
                drawRoundRect(
                    c.borderControl,
                    topLeft = Offset(stroke / 2, stroke / 2),
                    size = Size(size.width - stroke, size.height - stroke),
                    cornerRadius = CornerRadius(r, r),
                    style = Stroke(stroke, pathEffect = PathEffect.dashPathEffect(floatArrayOf(4.5.dp.toPx(), 3.dp.toPx()))),
                )
            }
            .padding(horizontal = 17.5.dp, vertical = 15.5.dp), // 1.5 border + padding 14/16
        style = TextStyle(fontFamily = MaterialTheme.typography.bodyMedium.fontFamily, fontSize = 14.sp, lineHeight = 21.sp, lineHeightStyle = com.myfamilypal.core.designsystem.theme.CssLineHeight),
        color = c.textSecondary,
    )
}

/** Link on its own line (mfp-link): the body text, in underlined `text-link`. */
@Composable
fun MfpLink(text: String, onClick: () -> Unit, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    Text(
        buildAnnotatedString {
            withLink(LinkAnnotation.Clickable(text, TextLinkStyles(SpanStyle(color = c.textLink, textDecoration = TextDecoration.Underline))) { onClick() }) { append(text) }
        },
        modifier,
        style = MaterialTheme.typography.bodyLarge,
    )
}

/**
 * Caption with inline links (mfp-text-caption + mfp-link): `text` is shown as is and every `links` key found in it becomes
 * an underlined `text-link` link that runs its action. Centered, 12/1.5 `text-secondary`, as the legal notes of the
 * entry screens ("Ao continuar, você concorda com os Termos de Uso e a Política de Privacidade.").
 */
@Composable
fun MfpLinkedCaption(text: String, links: List<Pair<String, () -> Unit>>, modifier: Modifier = Modifier) {
    Text(
        mfpLinkedText(text, links),
        modifier.fillMaxWidth(),
        style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.sp, lineHeight = 18.sp, fontWeight = FontWeight.Medium, textAlign = TextAlign.Center),
        color = MfpTheme.colors.textSecondary,
    )
}

/** `text` with every `links` key found in it as an underlined `text-link` link that runs its action. */
@Composable
fun mfpLinkedText(text: String, links: List<Pair<String, () -> Unit>>): AnnotatedString {
    val c = MfpTheme.colors
    return buildAnnotatedString {
        append(text)
        links.forEach { (label, action) ->
            val start = text.indexOf(label)
            if (start >= 0) {
                addLink(
                    LinkAnnotation.Clickable(label, TextLinkStyles(SpanStyle(color = c.textLink, textDecoration = TextDecoration.Underline))) { action() },
                    start,
                    start + label.length,
                )
            }
        }
    }
}
