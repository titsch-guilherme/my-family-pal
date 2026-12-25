package com.myfamilypal.core.designsystem.components

import android.provider.Settings
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.min
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import kotlin.math.hypot

// ScannerFrame (05-design/design-system/componentes/3-aprovado/ScannerFrame; `.mfp-scanner` of mfp-components.css).

private val ScannerBg = Color(0xFF101412)
private val ScannerGlow = Color(0xFF2B332F)
private val ScannerLine = Color(0xFFA9B38A) // --mfp-color-salvia-300

/**
 * The barcode reader: the camera behind ([camera], drawn by the feature with CameraX), the frame with corners, the
 * reading line (still when the system turns animations off), the [hint] (read when it opens and when it changes) and
 * the bar with the actions ("Lanterna", "Digitar o código"). The camera is the system's (ADR-0048); this is the frame
 * and the controls. Always dark, in both themes, like the prototype.
 */
@Composable
fun MfpScannerFrame(
    label: String,
    hint: String,
    modifier: Modifier = Modifier,
    camera: @Composable BoxScope.() -> Unit = {},
    actions: @Composable RowScope.() -> Unit,
) {
    Column(
        modifier
            .fillMaxWidth()
            .heightIn(min = 420.dp)
            .clip(RoundedCornerShape(20.dp))
            .background(ScannerBg)
            .semantics { contentDescription = label },
    ) {
        Box(
            Modifier
                .weight(1f)
                .fillMaxWidth()
                .heightIn(min = 340.dp)
                .drawBehind {
                    // radial-gradient(circle at 50% 45%): the CSS circle reaches the farthest corner.
                    val center = Offset(size.width / 2, size.height * 0.45f)
                    val radius = hypot(size.width / 2, size.height * 0.55f)
                    drawRect(Brush.radialGradient(0f to ScannerGlow, 0.7f to ScannerBg, center = center, radius = radius))
                },
            contentAlignment = Alignment.Center,
        ) {
            camera()
            BoxWithConstraints(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                ScannerCorners(Modifier.width(min(maxWidth * 0.72f, 300.dp)).aspectRatio(16f / 9f))
            }
            Text(
                hint,
                Modifier
                    .align(Alignment.BottomCenter)
                    .fillMaxWidth()
                    .padding(start = 16.dp, end = 16.dp, bottom = 18.dp)
                    .semantics { liveRegion = LiveRegionMode.Polite },
                color = Color.White,
                fontSize = 15.sp,
                lineHeight = 21.sp,
                fontWeight = FontWeight.Medium,
                textAlign = TextAlign.Center,
            )
        }
        // Buttons in white over the camera: the dark theme's outline (text and border light), as in the prototype.
        MfpTheme(darkTheme = true) {
            Row(
                Modifier.fillMaxWidth().background(Color.Black.copy(alpha = 0.45f)).padding(16.dp),
                horizontalArrangement = ScannerBar,
                verticalAlignment = Alignment.CenterVertically,
                content = actions,
            )
        }
    }
}

/** `.mfp-scanner__bar`: the buttons at the two ends, never closer than 12 dp. */
private object ScannerBar : Arrangement.Horizontal {
    override val spacing = 12.dp
    override fun Density.arrange(totalSize: Int, sizes: IntArray, layoutDirection: LayoutDirection, outPositions: IntArray) =
        with(Arrangement.SpaceBetween) { arrange(totalSize, sizes, layoutDirection, outPositions) }
}

/** The four corners (28 dp each, 3 dp white, radius 14) and the reading line. */
@Composable
private fun ScannerCorners(modifier: Modifier) {
    val context = LocalContext.current
    val animate = remember { Settings.Global.getFloat(context.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) > 0f }
    val position by if (animate) {
        // Starts in the middle, where the prototype draws the line, then sweeps down, up and back (2.4 s each way).
        rememberInfiniteTransition(label = "scan").animateFloat(
            0.5f,
            0.5f,
            infiniteRepeatable(
                androidx.compose.animation.core.keyframes {
                    durationMillis = 4800
                    0.85f at 1200 using LinearEasing
                    0.15f at 3600 using LinearEasing
                },
                RepeatMode.Restart,
            ),
            label = "line",
        )
    } else {
        remember { androidx.compose.runtime.mutableFloatStateOf(0.5f) }
    }
    Canvas(modifier.fillMaxSize()) {
        val stroke = 3.dp.toPx()
        val corner = 28.dp.toPx()
        val r = 14.dp.toPx()
        listOf(Offset(0f, 0f), Offset(size.width - corner, 0f), Offset(0f, size.height - corner), Offset(size.width - corner, size.height - corner)).forEach { o ->
            clipRect(o.x, o.y, o.x + corner, o.y + corner) {
                drawRoundRect(Color.White, Offset(stroke / 2, stroke / 2), Size(size.width - stroke, size.height - stroke), CornerRadius(r, r), style = Stroke(stroke))
            }
        }
        val inset = size.width * 0.08f
        val y = size.height * position
        drawRect(ScannerLine, Offset(inset, y - 1.dp.toPx()), Size(size.width - 2 * inset, 2.dp.toPx()))
    }
}
