package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathOperation
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.theme.MfpTheme

/** What the time of the [MfpSessionBar] counts: the workout, the rest running, or nothing while it is paused. */
enum class MfpSessionBarStyle { Running, Rest, Paused }

/** Test tag of the [MfpSessionBar]. */
const val MFP_SESSION_BAR_TAG = "mfp-session-bar"

private val PausedGlyph: ImageVector by lazy { mfpStrokeIcon("SessionBarPaused", "M9 6v12M15 6v12") }

/**
 * SessionBar (mfp-session-bar): the workout in progress above the main navigation (RF-SAU-EXECUCAO-015). The whole card is
 * one button, read as [label]; [action] only looks like a button. With a larger system font the title may take two lines,
 * the line under it takes what it needs, and [action] gives it its place when the two do not fit side by side (SAU-P-55).
 */
@Composable
fun MfpSessionBar(
    title: String,
    time: String,
    meta: String,
    action: String,
    label: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    style: MfpSessionBarStyle = MfpSessionBarStyle.Running,
) {
    val c = MfpTheme.colors
    val paused = style == MfpSessionBarStyle.Paused
    val accent = if (paused) c.warningFg else c.moduleSaudeFg
    val shape = RoundedCornerShape(16.dp)
    val compact = mfpCompactWindow()
    val larger = LocalDensity.current.fontScale > 1f
    // Tabular figures: the text does not move as the seconds go by.
    val metaStyle = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 17.55.sp, fontWeight = FontWeight.Normal, fontFeatureSettings = "tnum")
    val actionStyle = MaterialTheme.typography.labelLarge.copy(fontSize = 14.sp, lineHeight = 14.sp, fontWeight = FontWeight.Bold)
    val line = buildAnnotatedString {
        withStyle(SpanStyle(fontWeight = FontWeight.Bold, color = if (style == MfpSessionBarStyle.Rest) c.moduleSaudeFg else c.textPrimary)) { append(time) }
        append(" · ")
        append(meta)
    }
    // From 600 dp the card is centred, at most 640 wide, 16 from the sides.
    BoxWithConstraints(modifier.fillMaxWidth(), contentAlignment = Alignment.TopCenter) {
        val showsAction = !larger || rememberTextMeasurer().let { m ->
            val card = if (compact) maxWidth - 24.dp else minOf(maxWidth - 32.dp, 640.dp)
            // What is not text: the paddings of the card (16 and 9), the glyph, the gaps and the padding of the button.
            val room = with(LocalDensity.current) { (card - 25.dp - 40.dp - 24.dp - 35.dp).toPx() }
            m.measure(line, metaStyle, maxLines = 1).size.width + m.measure(action, actionStyle, maxLines = 1).size.width <= room
        }
        Row(
            Modifier
                .padding(start = if (compact) 12.dp else 16.dp, end = if (compact) 12.dp else 16.dp, bottom = 8.dp)
                .then(if (compact) Modifier else Modifier.widthIn(max = 640.dp))
                .fillMaxWidth()
                .testTag(MFP_SESSION_BAR_TAG)
                .shadow(6.dp, shape, ambientColor = SHADOW, spotColor = SHADOW)
                .clip(shape)
                .background(c.bgSurface)
                .sideAccent(line = c.borderDefault, accent = accent)
                .clickable(role = Role.Button, onClick = onClick)
                .semantics { contentDescription = label }
                .heightIn(min = 64.dp)
                // The CSS padding (8 8 8 12) comes after the borders: 4 at the start, 1 on the other sides.
                .padding(start = 16.dp, end = 9.dp, top = 9.dp, bottom = 9.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(Modifier.size(40.dp).background(if (paused) c.warningBg else c.moduleSaudeBg, CircleShape), contentAlignment = Alignment.Center) {
                Icon(if (paused) PausedGlyph else MfpHealthGlyphs.Dumbbell, contentDescription = null, tint = accent, modifier = Modifier.size(22.dp))
            }
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(
                    title,
                    style = MaterialTheme.typography.titleMedium.copy(fontSize = 15.sp, lineHeight = 19.5.sp, fontWeight = FontWeight.Bold),
                    color = c.textPrimary,
                    maxLines = if (larger) 2 else 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Text(
                    line,
                    style = metaStyle,
                    color = c.textSecondary,
                    maxLines = if (larger) Int.MAX_VALUE else 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
            if (showsAction) Box(Modifier.heightIn(min = 40.dp).background(c.actionPrimaryBg, CircleShape).padding(horizontal = 17.5.dp), contentAlignment = Alignment.Center) {
                Text(action, style = actionStyle, color = c.actionPrimaryFg, maxLines = 1)
            }
        }
    }
}

/** shadow-raised, as in the snackbar. */
private val SHADOW = Color(0x1F201F18)

/** `border: 1px` with `border-left: 4px` of another color, on corners of 16: the inner corners are 12 × 15 on that side. */
private fun Modifier.sideAccent(line: Color, accent: Color): Modifier = drawWithCache {
    val thin = 1.dp.toPx()
    val thick = 4.dp.toPx()
    val radius = 16.dp.toPx()
    val outer = Path().apply { addRoundRect(RoundRect(Rect(0f, 0f, size.width, size.height), CornerRadius(radius))) }
    val start = CornerRadius(radius - thick, radius - thin)
    val end = CornerRadius(radius - thin)
    val inner = Path().apply {
        addRoundRect(RoundRect(Rect(thick, thin, size.width - thin, size.height - thin), topLeft = start, topRight = end, bottomRight = end, bottomLeft = start))
    }
    val ring = Path.combine(PathOperation.Difference, outer, inner)
    // CSS changes color on the line from the outer corner through the inner one (slope 1/4).
    val side = Path().apply {
        moveTo(0f, 0f)
        lineTo(thick * 3, thin * 3)
        lineTo(thick * 3, size.height - thin * 3)
        lineTo(0f, size.height)
        close()
    }
    onDrawWithContent {
        drawContent()
        drawPath(ring, line)
        clipPath(side) { drawPath(ring, accent) }
    }
}

/**
 * What the app keeps above the main navigation, on whatever main screen is open; null when there is nothing. A screen
 * with an ActionDock shows it above the dock ([MfpAboveDock]); on the others the app draws it at the end of the content.
 */
val LocalMfpAboveNavigation = compositionLocalOf<(@Composable () -> Unit)?> { null }

/** Puts what stays above the navigation on top of the screen's [dock], and tells the app that it is already shown and how high it goes. */
@Composable
fun MfpAboveDock(modifier: Modifier = Modifier, dock: @Composable () -> Unit) {
    val above = LocalMfpAboveNavigation.current
    val docks = LocalMfpDocks.current
    val self = remember { Any() }
    val carries = above != null
    if (docks != null && carries) {
        DisposableEffect(docks, self) {
            docks.carriers += self
            onDispose { docks.carriers -= self }
        }
    }
    Column(modifier.mfpCountsAsDock()) {
        // While one screen gives place to another there are two docks: only the one that came last carries it.
        if (above != null && (docks == null || docks.carriers.lastOrNull() === self)) above()
        dock()
    }
}

@Preview(showBackground = true, widthDp = 390)
@Composable
private fun MfpSessionBarPreview() {
    MfpTheme {
        Column(Modifier.padding(top = 8.dp)) {
            MfpSessionBar("Puxar 1", "12:04", "Exercício 3 de 7", "Continuar", "Treino em andamento", {})
            MfpSessionBar("Puxar 1", "Descanso 0:45", "Exercício 3 de 7", "Continuar", "Treino em andamento", {}, style = MfpSessionBarStyle.Rest)
            MfpSessionBar("Puxar 1", "Pausado", "12:04 · Exercício 3 de 7", "Continuar", "Treino pausado", {}, style = MfpSessionBarStyle.Paused)
        }
    }
}
