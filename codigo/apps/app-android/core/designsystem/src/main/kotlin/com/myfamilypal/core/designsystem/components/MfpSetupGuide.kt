package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.layout
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.material3.MaterialTheme
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.theme.CssLineHeight
import com.myfamilypal.core.designsystem.theme.MfpTheme

/** A step of the SetupGuide: its title, its own count ("1 de 2 adultos") and the action that solves it. */
data class MfpSetupGuideStep(
    val key: String,
    val title: String,
    val meta: String,
    val done: Boolean,
    /** Action that leads to the screen that solves the step (Button Secondary, Small); a done step shows none. */
    val actionText: String? = null,
    val onAction: (() -> Unit)? = null,
    /** What the action says to the screen reader ("Calcular a meta de Marina"); the short text is not enough alone. */
    val actionLabel: String? = null,
)

/**
 * SetupGuide (design system, `3-aprovado/SetupGuide`): the steps that make an area ready for use, each with its own
 * count. Steps to do keep their order and the done ones go to the end, so the next action stays on top; the first step
 * to do is the current one. `dismiss` is the Button Text, Small at the right of the header; `footer` holds the area's
 * main action, still available with steps to do.
 */
@Composable
fun MfpSetupGuide(
    overline: String,
    title: String,
    steps: List<MfpSetupGuideStep>,
    progressText: (done: Int, total: Int) -> String,
    doneText: String,
    modifier: Modifier = Modifier,
    body: String? = null,
    dismissText: String? = null,
    onDismiss: (() -> Unit)? = null,
    footer: (@Composable () -> Unit)? = null,
) {
    val c = MfpTheme.colors
    val done = steps.count { it.done }
    val ordered = steps.filter { !it.done } + steps.filter { it.done }
    val total = steps.size
    MfpCard(modifier.fillMaxWidth()) {
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.Top) {
                Column(Modifier.weight(1f)) {
                    MfpCardOverline(overline)
                    MfpCardTitle(title, Modifier.semantics { heading() })
                }
                if (dismissText != null && onDismiss != null) {
                    MfpButton(dismissText, onDismiss, Modifier.visual40(), style = MfpButtonStyle.Text, size = MfpButtonSize.Small)
                }
            }
            // The prototype's body has `margin: 0` (no 2 dp of mfp-card__body), and the progress label is a <p> whose
            // 13 px bottom margin stays inside the block: 12 + 13 above the steps.
            if (body != null) Text(body, style = MaterialTheme.typography.bodyMedium, color = c.textSecondary)
            MfpProgressBar(progressText(done, total), Modifier.padding(bottom = 13.dp), value = if (total == 0) 0f else done.toFloat() / total)
            Column {
                ordered.forEachIndexed { i, step ->
                    if (i > 0) HorizontalDivider(color = c.borderDefault, thickness = 1.dp)
                    SetupGuideStepRow(step, current = !step.done && i == 0, doneText = doneText)
                }
            }
            footer?.invoke()
        }
    }
}

@Composable
private fun SetupGuideStepRow(step: MfpSetupGuideStep, current: Boolean, doneText: String) {
    val c = MfpTheme.colors
    Row(
        Modifier.fillMaxWidth().heightIn(min = 48.dp).padding(vertical = 12.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        val marker = Modifier.size(24.dp)
        if (step.done) {
            Box(marker.clip(CircleShape).background(c.successFg), contentAlignment = Alignment.Center) {
                Icon(MfpGlyphs.Check, contentDescription = null, tint = c.bgSurface, modifier = Modifier.size(16.dp))
            }
        } else {
            Box(marker.border(2.dp, if (current) c.actionPrimaryBg else c.borderStrong, CircleShape))
        }
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(
                step.title,
                style = TextStyle(fontSize = 15.sp, fontWeight = FontWeight.Medium, lineHeight = 20.25.sp, lineHeightStyle = CssLineHeight),
                color = if (step.done) c.textSecondary else c.textPrimary,
            )
            Text(
                step.meta,
                style = TextStyle(fontSize = 13.sp, lineHeight = 18.2.sp, lineHeightStyle = CssLineHeight),
                color = c.textSecondary,
                // Android resources drop the trailing space of "Feito. ": put it back between the two.
                modifier = if (step.done) Modifier.semantics { contentDescription = doneText.trimEnd() + " " + step.meta } else Modifier,
            )
        }
        if (!step.done && step.actionText != null && step.onAction != null) {
            MfpButton(
                step.actionText,
                step.onAction,
                modifier = (if (step.actionLabel != null) Modifier.semantics { contentDescription = step.actionLabel } else Modifier).visual40(),
                style = MfpButtonStyle.Secondary,
                size = MfpButtonSize.Small,
            )
        }
    }
}

/**
 * The small button takes 40 of height in the layout, as on the web (`mfp-button--sm`), while its 48 touch target
 * overflows it: the head and the steps keep the prototype's heights (padding 12 around a 40 button).
 */
private fun Modifier.visual40(): Modifier = layout { measurable, constraints ->
    val p = measurable.measure(constraints.copy(minHeight = 0))
    val h = minOf(p.height, 40.dp.roundToPx())
    layout(p.width, h) { p.placeRelative(0, (h - p.height) / 2) }
}
