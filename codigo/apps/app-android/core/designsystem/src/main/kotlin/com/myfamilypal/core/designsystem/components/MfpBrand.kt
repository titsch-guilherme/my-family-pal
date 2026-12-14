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
import androidx.compose.ui.graphics.vector.rememberVectorPainter
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.text.LinkAnnotation
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextLinkStyles
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.material3.MaterialTheme
import com.myfamilypal.core.designsystem.theme.MfpTheme

// Brand pieces of the entry screens (Login, Termos, Criar sua família, Aceitar convite), as the approved prototypes
// draw them (proto-logo, proto-wordmark, proto-art and proto-entry in 05-design/telas/_compartilhado/proto.css):
// the K3 symbol on the brand tile with the name, the large wordmark and the block illustration of the cover.

private const val F_PATH =
    "M27.16 14.7Q27.66 14.7 27.98 14.57Q28.31 14.44 28.57 14.33Q28.83 14.21 29.1 14.21Q29.49 14.21 29.7 14.41Q29.9 14.61 30.03 15.11L31.14 19.13Q31.24 19.43 31.08 19.62Q30.92 19.82 30.63 19.87Q30.37 19.91 30.14 19.82Q29.91 19.72 29.76 19.4Q29.08 17.97 28.48 17.23Q27.89 16.5 27.25 16.23Q26.61 15.97 25.74 15.97H22.81V31.47Q22.81 31.75 22.97 31.95Q23.14 32.14 23.49 32.21L24.7 32.37Q25.03 32.43 25.16 32.58Q25.3 32.74 25.3 33.02Q25.3 33.28 25.11 33.44Q24.93 33.6 24.54 33.6H17.43Q17.03 33.6 16.85 33.44Q16.67 33.28 16.67 33.02Q16.67 32.55 17.2 32.37L17.99 32.21Q18.33 32.12 18.49 31.93Q18.65 31.75 18.65 31.47V16.83Q18.65 16.55 18.49 16.37Q18.33 16.19 17.99 16.09L17.2 15.93Q16.67 15.75 16.67 15.28Q16.67 15.01 16.85 14.86Q17.03 14.7 17.43 14.7ZM21.2 23.92H25.47Q26.35 23.92 26.72 23.58Q27.09 23.23 27.28 22.23Q27.36 21.95 27.51 21.82Q27.66 21.69 27.89 21.68Q28.41 21.64 28.55 22.19L29.56 26.28Q29.64 26.59 29.55 26.78Q29.45 26.97 29.21 27.05Q28.95 27.13 28.74 27.05Q28.52 26.96 28.33 26.7Q27.95 26.09 27.64 25.76Q27.32 25.43 26.93 25.3Q26.54 25.18 25.92 25.18H21.2Z"

/** K3 symbol ("F" in the rosé ball, 05-design/marca/logotipo/simbolo.svg), on a 48 grid; its colours are the brand's. */
private val BrandSymbolVector: ImageVector by lazy {
    ImageVector.Builder("MfpBrandSymbol", 48.dp, 48.dp, 48f, 48f).apply {
        addPath(addPathNodes("M42 24a18 18 0 1 1-36 0 18 18 0 1 1 36 0z"), fill = SolidColor(Color(0xFFD9A39B)))
        addPath(addPathNodes(F_PATH), fill = SolidColor(Color(0xFF384129)))
    }.build()
}

/** Symbol on the brand tile (44 dp, radius-md, `bg-brand`, symbol at 62 %). Decorative: the name beside it is the text. */
@Composable
fun MfpBrandTile(modifier: Modifier = Modifier, size: Dp = 44.dp) {
    Box(
        modifier.size(size).background(MfpTheme.colors.bgBrand, RoundedCornerShape(12.dp)).clearAndSetSemantics {},
        contentAlignment = Alignment.Center,
    ) {
        androidx.compose.foundation.Image(rememberVectorPainter(BrandSymbolVector), contentDescription = null, modifier = Modifier.size(size * 0.62f))
    }
}

/** The K3 symbol alone (the rosé ball with the F, on its 48 grid), without the tile: the head of "Sobre o app". */
@Composable
fun MfpBrandSymbol(modifier: Modifier = Modifier, size: Dp = 48.dp) {
    androidx.compose.foundation.Image(
        rememberVectorPainter(BrandSymbolVector),
        contentDescription = null,
        modifier = modifier.size(size).clearAndSetSemantics {},
    )
}

/** Logo lockup (proto-logo): the tile and the name in Fraunces 600 22/1, 12 dp apart. */
@Composable
fun MfpBrandLogo(modifier: Modifier = Modifier, name: String = "My Family Pal", showName: Boolean = true) {
    Row(modifier, horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
        MfpBrandTile()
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

/**
 * Caption with inline links (mfp-text-caption + mfp-link): `text` is shown as is and every `links` key found in it becomes
 * an underlined `text-link` link that runs its action. Centered, 12/1.5 `text-secondary`, as the legal notes of the
 * entry screens ("Ao continuar, você concorda com os Termos de Uso e a Política de Privacidade.").
 */
@Composable
fun MfpLinkedCaption(text: String, links: List<Pair<String, () -> Unit>>, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    val annotated = buildAnnotatedString {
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
    Text(
        annotated,
        modifier.fillMaxWidth(),
        style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.sp, lineHeight = 18.sp, fontWeight = FontWeight.Medium, textAlign = TextAlign.Center),
        color = c.textSecondary,
    )
}
