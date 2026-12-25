package com.myfamilypal.core.designsystem.theme

import kotlin.math.roundToInt
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.layout.layout
import androidx.compose.ui.Modifier
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.style.LineHeightStyle
import androidx.compose.ui.text.style.TextMotion
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.R

// Bundled brand fonts (ADR-0029): Fraunces 600 (headings) and DM Sans 400/500/700 (text), the same instances
// the approved prototypes load. SIL OFL 1.1 license in assets/licenses.
private val Display = FontFamily(Font(R.font.fraunces_semibold, FontWeight.SemiBold))
private val Sans = FontFamily(
    Font(R.font.dm_sans_regular, FontWeight.Normal),
    Font(R.font.dm_sans_medium, FontWeight.Medium),
    Font(R.font.dm_sans_bold, FontWeight.Bold),
)

private fun style(family: FontFamily, size: Int, lineHeight: Double, weight: Int) = TextStyle(
    fontFamily = family,
    fontSize = size.sp,
    lineHeight = (size * lineHeight).sp,
    fontWeight = FontWeight(weight),
    lineHeightStyle = CssLineHeight,
    textMotion = TextMotion.Animated,
)

/**
 * CSS line boxes: half-leading on both sides of every line, the first and last included. Compose trims the first and
 * last lines by default, which makes multi-line text 1–3 dp shorter than the prototypes and shifts what follows.
 */
val CssLineHeight = LineHeightStyle(LineHeightStyle.Alignment.Center, LineHeightStyle.Trim.None)

// tokens.json > typography scale mapped to the M3 roles.
internal val MfpTypography = Typography(
    displayLarge = style(Display, 38, 1.1, 600),
    headlineLarge = style(Display, 28, 1.15, 600),
    headlineMedium = style(Display, 22, 1.2, 600),
    headlineSmall = style(Display, 20, 1.25, 600),
    titleLarge = style(Sans, 17, 1.3, 700),
    titleMedium = style(Sans, 17, 1.3, 700),
    titleSmall = style(Sans, 15, 1.4, 700),
    bodyLarge = style(Sans, 16, 1.5, 400),
    bodyMedium = style(Sans, 14, 1.45, 400),
    bodySmall = style(Sans, 12, 1.3, 500),
    labelLarge = style(Sans, 13, 1.3, 700),
    labelMedium = style(Sans, 12, 1.3, 700),
    labelSmall = style(Sans, 12, 1.3, 700),
)

// radius-sm 8, md 12, lg 16, xl 20, 2xl 28 (plataformas.md §2.2).
internal val MfpShapes = Shapes(
    extraSmall = RoundedCornerShape(8.dp),
    small = RoundedCornerShape(12.dp),
    medium = RoundedCornerShape(16.dp),
    large = RoundedCornerShape(20.dp),
    extraLarge = RoundedCornerShape(28.dp),
)

/** Buttons are pills (`radius-full`). */
val MfpButtonShape = CircleShape

/**
 * CSS line box for display text whose line height is below the font's own height (Fraunces at 0.95–1.15): Compose
 * keeps the font height on a single line (the 44 sp wordmark is 54 dp tall instead of 41.8), so the box is cut to
 * lines × [lineHeight] with the glyphs centered, as in the prototypes. Put it last, right on the Text.
 */
fun Modifier.cssLineBox(lineHeight: TextUnit): Modifier = layout { measurable, constraints ->
    val placeable = measurable.measure(constraints)
    val line = lineHeight.toPx()
    val lines = (placeable.height / line).roundToInt().coerceAtLeast(1)
    val target = (lines * line).roundToInt()
    if (target >= placeable.height) {
        layout(placeable.width, placeable.height) { placeable.place(0, 0) }
    } else {
        layout(placeable.width, target) { placeable.place(0, -(placeable.height - target) / 2) }
    }
}
