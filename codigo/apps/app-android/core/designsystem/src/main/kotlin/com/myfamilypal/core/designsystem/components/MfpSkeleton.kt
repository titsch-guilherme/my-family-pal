package com.myfamilypal.core.designsystem.components

import android.provider.Settings
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalInspectionMode
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import kotlinx.coroutines.delay

// Skeleton (05-design/design-system/componentes/3-aprovado/Skeleton): the shape of a screen's own content while its data
// arrives for the first time (RF-APP-DADOS-001 C02 to C04, RN-APP-DADOS-007). Refreshing a screen that already has data
// keeps the progress bar at the top: the skeleton never covers data on screen.

/** Data that arrives within this time shows directly, without the skeleton (RN-APP-DADOS-007: no flash). */
const val SKELETON_DELAY_MS: Long = 300

/** Test tags of the container, by the motion it is drawn with ("still" with reduced motion, "shine" otherwise). */
const val SKELETON_STILL_TAG = "mfp-skeleton-still"
const val SKELETON_SHINE_TAG = "mfp-skeleton-shine"

/** "Remover animações" of Android (animator scale 0): the skeleton stands still. Previews and tests can force it. */
@Composable
fun rememberReducedMotion(): Boolean {
    val context = LocalContext.current
    val inspection = LocalInspectionMode.current
    return remember(context) {
        !inspection && Settings.Global.getFloat(context.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) == 0f
    }
}

/** True once [active] has stayed true for [delayMs]: the screen draws the skeleton only when the first load takes longer. */
@Composable
fun rememberDelayedFlag(active: Boolean, delayMs: Long = SKELETON_DELAY_MS): Boolean {
    var shown by remember { mutableStateOf(false) }
    LaunchedEffect(active, delayMs) {
        shown = false
        if (active) {
            delay(delayMs)
            shown = true
        }
    }
    return active && shown
}

/** `Box`: the checkbox of a row (24 dp, corners 7). */
enum class MfpSkeletonShape { Text, TextSmall, Title, Circle, Block, Chip, Box }

internal fun Modifier.skeletonShine(still: Boolean): Modifier = composed {
    val c = MfpTheme.colors
    if (still) return@composed background(c.bgSubtle)
    val shift by rememberInfiniteTransition(label = "skeleton").animateFloat(
        initialValue = 1.5f,
        targetValue = -0.5f,
        animationSpec = infiniteRepeatable(tween(1400, easing = LinearEasing), RepeatMode.Restart),
        label = "skeleton-shine",
    )
    val shine = c.bgSurface.copy(alpha = 0.7f)
    background(
        Brush.linearGradient(
            0f to c.bgSubtle, 0.4f to c.bgSubtle, 0.5f to shine, 0.6f to c.bgSubtle, 1f to c.bgSubtle,
            start = Offset(shift * 600f - 600f, 0f),
            end = Offset(shift * 600f + 600f, 0f),
        ),
    )
}

/** One shape of the skeleton, with the sizes of `mfp-components.css`. */
@Composable
fun MfpSkeletonShape(
    shape: MfpSkeletonShape,
    still: Boolean,
    modifier: Modifier = Modifier,
    /** Share of the available width, when the real content is not as wide as the shape's default. */
    fraction: Float? = null,
) {
    val spec: Triple<Float?, Dp, Shape> = when (shape) {
        MfpSkeletonShape.Text -> Triple(0.7f, 12.dp, RoundedCornerShape(4.dp))
        MfpSkeletonShape.TextSmall -> Triple(0.45f, 10.dp, RoundedCornerShape(4.dp))
        MfpSkeletonShape.Title -> Triple(0.55f, 18.dp, RoundedCornerShape(4.dp))
        MfpSkeletonShape.Circle -> Triple(null, 40.dp, CircleShape)
        MfpSkeletonShape.Block -> Triple(1f, 96.dp, RoundedCornerShape(12.dp))
        MfpSkeletonShape.Chip -> Triple(null, 24.dp, CircleShape)
        MfpSkeletonShape.Box -> Triple(null, 24.dp, RoundedCornerShape(7.dp))
    }
    val (w, h, s) = spec
    val sized = when (shape) {
        MfpSkeletonShape.Circle -> modifier.size(40.dp)
        MfpSkeletonShape.Chip -> modifier.width(64.dp).height(h)
        MfpSkeletonShape.Box -> modifier.size(24.dp)
        else -> modifier.fillMaxWidth(fraction ?: w ?: 1f).height(h)
    }
    Box(sized.clip(s).skeletonShine(still))
}

/**
 * Container of the shapes: one announcement ("Carregando membros", polite live region) and the shapes out of the
 * accessibility tree. With "Remover animações" the shapes stand still.
 */
@Composable
fun MfpSkeleton(label: String, modifier: Modifier = Modifier, still: Boolean = rememberReducedMotion(), content: @Composable (still: Boolean) -> Unit) {
    Column(
        modifier
            .fillMaxWidth()
            .testTag(if (still) SKELETON_STILL_TAG else SKELETON_SHINE_TAG)
            .clearAndSetSemantics {
                contentDescription = label
                liveRegion = LiveRegionMode.Polite
            },
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        content(still)
    }
}

/** A list of the screen's own rows: circle, two lines of text and, when the real row has one, the chip. */
@Composable
fun MfpSkeletonList(label: String, modifier: Modifier = Modifier, rows: Int = 5, chip: Boolean = true, leading: Boolean = true, still: Boolean = rememberReducedMotion()) {
    MfpSkeleton(label, modifier, still) { motionless ->
        repeat(rows) {
            Row(Modifier.fillMaxWidth().heightIn(min = 56.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                if (leading) MfpSkeletonShape(MfpSkeletonShape.Circle, motionless)
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    MfpSkeletonShape(MfpSkeletonShape.Text, motionless)
                    MfpSkeletonShape(MfpSkeletonShape.TextSmall, motionless)
                }
                if (chip) MfpSkeletonShape(MfpSkeletonShape.Chip, motionless)
            }
        }
    }
}

/** A card of the screen (a food, a recipe, a meal): its title and two lines, on the card's own surface. */
@Composable
fun MfpSkeletonCard(still: Boolean, modifier: Modifier = Modifier) {
    MfpCard(modifier.fillMaxWidth()) {
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            MfpSkeletonShape(MfpSkeletonShape.Title, still)
            MfpSkeletonShape(MfpSkeletonShape.Text, still)
            MfpSkeletonShape(MfpSkeletonShape.TextSmall, still)
        }
    }
}

/** The detail of one item: the panel at the top (nutrition, summary), the title and its lines. */
@Composable
fun MfpSkeletonDetail(label: String, modifier: Modifier = Modifier, rows: Int = 4, still: Boolean = rememberReducedMotion()) {
    MfpSkeleton(label, modifier, still) { motionless ->
        MfpSkeletonShape(MfpSkeletonShape.Block, motionless, Modifier.height(180.dp))
        MfpSkeletonShape(MfpSkeletonShape.Title, motionless)
        repeat(rows) {
            Column(Modifier.fillMaxWidth().heightIn(min = 48.dp), verticalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterVertically)) {
                MfpSkeletonShape(MfpSkeletonShape.Text, motionless)
                MfpSkeletonShape(MfpSkeletonShape.TextSmall, motionless)
            }
        }
    }
}

/** Nothing for the first 300 ms of a first load, then the skeleton until the data arrives (RN-APP-DADOS-007). */
@Composable
fun MfpFirstLoad(loading: Boolean, delayMs: Long = SKELETON_DELAY_MS, skeleton: @Composable () -> Unit) {
    if (rememberDelayedFlag(loading, delayMs)) skeleton()
}
