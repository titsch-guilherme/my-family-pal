package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.PressInteraction
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.ripple
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.collectLatest

private const val HOLD_MS = 400L
private const val REPEAT_MS = 120L

private val LEAVE: ImageVector by lazy { mfpStrokeIcon("CoachLeave", "M6 9l6 6 6-6") }
private val EXPAND: ImageVector by lazy { mfpStrokeIcon("CoachExpand", "M6 15l6-6 6 6") }
private val CHECK: ImageVector by lazy { mfpStrokeIcon("CoachCheck", "M5 12.5l4.5 4.5L19 7.5") }
private val LIFT: ImageVector by lazy { mfpStrokeIcon("CoachLift", "M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11") }

/** One thing the panel shows for the set to be done. */
sealed interface MfpCoachValue {
    /** What the panel changes ("Carga", 30 kg), one step at a time. [onStep] gets −1 or +1. */
    data class Steps(val label: String, val value: String, val unit: String, val decreaseLabel: String, val increaseLabel: String, val onStep: (Int) -> Unit) : MfpCoachValue

    /** A text where there is nothing to change ("Peso do corpo"). */
    data class Fixed(val text: String) : MfpCoachValue
}

/** A button of the panel. */
data class MfpCoachAction(val label: String, val onClick: () -> Unit, val busy: Boolean = false, val enabled: Boolean = true, val check: Boolean = false)

/**
 * WorkoutCoach (mfp-workout-coach): the workout in progress inside the assistant, over the message field. One thing to do at
 * a time, with large targets. The texts and the state come from who uses it; the touches never go through the assistant.
 */
@Composable
fun MfpWorkoutCoach(
    /** Name of the region ("Treino em andamento"). */
    label: String,
    workout: String,
    /** "Exercício 5 de 7 · 31:20 de treino". */
    progress: String,
    leaveLabel: String,
    onLeave: () -> Unit,
    modifier: Modifier = Modifier,
    /** Whose workout it is, always in sight when not of the person ("Treino de Lia"). */
    targetName: String? = null,
    targetLabel: String? = null,
    targetTone: Int = 1,
    /** [MfpStepProgress]. */
    steps: (@Composable () -> Unit)? = null,
    exercise: String? = null,
    /** "Série 2 de 4", "Todas as séries feitas". */
    status: String? = null,
    values: List<MfpCoachValue> = emptyList(),
    /** [MfpRestTimer], with `inPanel`. */
    timer: (@Composable () -> Unit)? = null,
    primary: MfpCoachAction? = null,
    secondary: MfpCoachAction? = null,
    /** Chips under the main action, of the same width. */
    more: (@Composable RowScope.() -> Unit)? = null,
    /** With a very large font the panel scrolls instead of taking the whole screen. */
    maxHeight: Dp = Dp.Unspecified,
) {
    val c = MfpTheme.colors
    Panel(label, modifier.heightIn(max = maxHeight), raised = true) {
        Column(Modifier.verticalScroll(rememberScrollState()).padding(start = 16.dp, end = 16.dp, top = 10.dp, bottom = 12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            if (targetName != null && targetLabel != null) {
                Row(
                    Modifier.fillMaxWidth().background(c.infoBg, RoundedCornerShape(12.dp)).padding(horizontal = 10.dp, vertical = 6.dp).semantics(mergeDescendants = true) {},
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    MfpMiniAvatar(targetName, targetTone, size = 24.dp)
                    Text(targetLabel, color = c.infoFg, style = cardStyle(14f, 1.3f, FontWeight.Bold))
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(workout, color = c.textPrimary, style = cardStyle(15f, 1.3f, FontWeight.Bold))
                    Text(progress, color = c.textSecondary, style = cardStyle(13f, 1.3f).copy(fontFeatureSettings = "tnum"))
                }
                MfpIconButton(LEAVE, leaveLabel, onLeave)
            }
            steps?.invoke()
            // Close to the name when it says which set; apart from it when it is all there is to say.
            if (exercise != null || status != null) Column(verticalArrangement = Arrangement.spacedBy(if (values.isEmpty()) 8.dp else 2.dp)) {
                if (exercise != null) Text(exercise, Modifier.semantics { heading() }, color = c.textPrimary, style = displayStyle(22f, 1.2f))
                if (status != null) Text(status, color = c.moduleSaudeFg, style = cardStyle(15f, 1.3f, FontWeight.Bold))
            }
            if (values.isNotEmpty()) Values(values)
            timer?.invoke()
            if (primary != null) {
                MfpButton(
                    primary.label, primary.onClick, Modifier.fillMaxWidth().heightIn(min = 56.dp),
                    enabled = primary.enabled, busy = primary.busy, icon = CHECK.takeIf { primary.check }, size = MfpButtonSize.Coach,
                )
            }
            if (secondary != null) MfpButton(secondary.label, secondary.onClick, Modifier.fillMaxWidth(), style = MfpButtonStyle.Outline, enabled = secondary.enabled, busy = secondary.busy)
            if (more != null) Row(Modifier.fillMaxWidth().height(IntrinsicSize.Max), horizontalArrangement = Arrangement.spacedBy(8.dp), content = more)
        }
    }
}

/** One line, while the keyboard is open. */
@Composable
fun MfpWorkoutCoachCollapsed(label: String, exercise: String, status: String, expandLabel: String, onExpand: () -> Unit, modifier: Modifier = Modifier, action: MfpCoachAction? = null) {
    Panel(label, modifier, raised = false) {
        Row(Modifier.padding(horizontal = 16.dp, vertical = 10.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            CompactText(exercise, status, Modifier.weight(1f), oneLine = true)
            if (action != null) MfpButton(action.label, action.onClick, enabled = action.enabled, busy = action.busy)
            MfpIconButton(EXPAND, expandLabel, onExpand)
        }
    }
}

/** Outside the workout mode, with a workout in progress. */
@Composable
fun MfpWorkoutCoachStrip(title: String, workout: String, action: MfpCoachAction, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    Panel(null, modifier, raised = false) {
        Column(Modifier.padding(horizontal = 16.dp, vertical = 10.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(40.dp).background(c.moduleSaudeBg, RoundedCornerShape(10.dp)), contentAlignment = Alignment.Center) {
                    Icon(LIFT, contentDescription = null, tint = c.moduleSaudeFg, modifier = Modifier.size(20.dp))
                }
                CompactText(title, workout, Modifier.weight(1f), oneLine = false)
            }
            MfpButton(action.label, action.onClick, Modifier.fillMaxWidth(), style = MfpButtonStyle.Secondary, enabled = action.enabled)
        }
    }
}

@Composable
private fun CompactText(title: String, text: String, modifier: Modifier, oneLine: Boolean) {
    val c = MfpTheme.colors
    Column(modifier.semantics(mergeDescendants = true) {}) {
        Text(title, color = c.textPrimary, maxLines = if (oneLine) 1 else Int.MAX_VALUE, overflow = TextOverflow.Ellipsis, style = cardStyle(16f, 1.3f, FontWeight.Bold))
        Text(text, color = c.textSecondary, style = cardStyle(13f, 1.3f))
    }
}

/** `bg-surface` over the conversation: the line at the top on the phone, a card from 600 dp. */
@Composable
private fun Panel(label: String?, modifier: Modifier, raised: Boolean, content: @Composable () -> Unit) {
    val c = MfpTheme.colors
    val compact = mfpCompactWindow()
    val shape = when {
        !compact -> RoundedCornerShape(20.dp)
        raised -> RoundedCornerShape(topStart = 20.dp, topEnd = 20.dp)
        else -> RoundedCornerShape(0.dp)
    }
    Box(
        modifier
            .fillMaxWidth()
            .padding(bottom = if (compact) 0.dp else 8.dp)
            .then(if (raised) Modifier.shadow(12.dp, shape, ambientColor = SHADOW, spotColor = SHADOW) else Modifier)
            .clip(shape)
            .background(c.bgSurface)
            .then(if (compact) Modifier.topLine(c.borderDefault, if (raised) 20.dp else 0.dp) else Modifier.border(1.dp, c.borderDefault, shape))
            .padding(top = 1.dp)
            .semantics {
                isTraversalGroup = true
                if (label != null) paneTitle = label
            },
    ) { content() }
}

private val SHADOW = Color(0x1F201F18)

/** `border-top: 1px` over round corners: it gets thinner along them and ends where the side begins. */
private fun Modifier.topLine(color: Color, radius: Dp): Modifier = drawBehind {
    val line = 1.dp.toPx()
    val r = radius.toPx()
    drawLine(color, Offset(r, line / 2), Offset(size.width - r, line / 2), line)
    if (r > 0) {
        val corner = Size(2 * r - line, 2 * r - line)
        drawArc(color, 225f, 45f, useCenter = false, topLeft = Offset(line / 2, line / 2), size = corner, style = Stroke(line))
        drawArc(color, 270f, 45f, useCenter = false, topLeft = Offset(size.width - 2 * r + line / 2, line / 2), size = corner, style = Stroke(line))
    }
}

@Composable
private fun displayStyle(size: Float, line: Float): TextStyle = MaterialTheme.typography.displayLarge.copy(fontSize = size.sp, lineHeight = cardStyle(size, line).lineHeight, fontWeight = FontWeight.SemiBold)

@Composable
private fun Values(values: List<MfpCoachValue>) {
    if (isStacked()) Column(verticalArrangement = Arrangement.spacedBy(8.dp)) { values.forEach { Value(it, Modifier.fillMaxWidth()) } }
    else Row(Modifier.fillMaxWidth().height(IntrinsicSize.Max), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        values.forEach { Value(it, Modifier.weight(1f).fillMaxHeight()) }
        // Alone, it keeps its half: the buttons stay where the hand already knows.
        if (values.size == 1) Box(Modifier.weight(1f))
    }
}

@Composable
private fun Value(value: MfpCoachValue, modifier: Modifier) {
    val c = MfpTheme.colors
    val box = modifier.background(c.bgSubtle, RoundedCornerShape(16.dp)).padding(8.dp)
    when (value) {
        is MfpCoachValue.Fixed -> Box(box, contentAlignment = Alignment.Center) {
            Text(value.text, color = c.textSecondary, textAlign = TextAlign.Center, style = cardStyle(15f, 1.3f, FontWeight.SemiBold))
        }
        is MfpCoachValue.Steps -> Column(box, verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Row(
                Modifier.fillMaxWidth().semantics(mergeDescendants = true) {
                    contentDescription = "${value.label}: ${value.value} ${value.unit}"
                    liveRegion = LiveRegionMode.Polite
                },
                horizontalArrangement = Arrangement.spacedBy(4.dp, Alignment.CenterHorizontally),
            ) {
                Text(value.value, Modifier.alignByBaseline(), color = c.textPrimary, maxLines = 1, softWrap = false, style = displayStyle(24f, 1.1f).copy(fontFeatureSettings = "tnum"))
                Text(value.unit, Modifier.alignByBaseline(), color = c.textSecondary, maxLines = 1, softWrap = false, style = cardStyle(13f, 1.2f, FontWeight.Medium))
            }
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                StepButton(value.decreaseLabel, MfpHealthGlyphs.Minus, Modifier.weight(1f)) { value.onStep(-1) }
                StepButton(value.increaseLabel, MfpGlyphs.Add, Modifier.weight(1f)) { value.onStep(1) }
            }
        }
    }
}

/** A touch is one step; holding it repeats. */
@Composable
private fun StepButton(label: String, icon: ImageVector, modifier: Modifier, onStep: () -> Unit) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(12.dp)
    val step by rememberUpdatedState(onStep)
    val touches = remember { MutableInteractionSource() }
    var hasRepeated by remember { mutableStateOf(false) }
    LaunchedEffect(touches) {
        touches.interactions.collectLatest { touch ->
            if (touch !is PressInteraction.Press) return@collectLatest
            hasRepeated = false
            delay(HOLD_MS)
            hasRepeated = true
            while (true) {
                step()
                delay(REPEAT_MS)
            }
        }
    }
    Box(
        modifier.height(48.dp).clip(shape).background(c.bgSurface).border(1.5.dp, c.borderStrong, shape)
            .clickable(touches, ripple(), role = Role.Button) {
                if (!hasRepeated) step()
                hasRepeated = false
            }
            .semantics { contentDescription = label },
        contentAlignment = Alignment.Center,
    ) { Icon(icon, contentDescription = null, tint = c.textPrimary, modifier = Modifier.size(22.dp)) }
}

@Preview
@Composable
private fun MfpWorkoutCoachPreview() {
    MfpTheme {
        Column(Modifier.background(MfpTheme.colors.bgApp).padding(top = 16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            MfpWorkoutCoach(
                "Treino em andamento", "Puxar 1", "Exercício 5 de 7 · 31:20 de treino", "Sair do modo treino", {},
                steps = { MfpStepProgress(List(4) { MfpStepState.Done } + MfpStepState.Current + List(2) { MfpStepState.Todo }) },
                exercise = "Puxada na polia", status = "Série 2 de 4",
                values = listOf(MfpCoachValue.Steps("Carga", "30", "kg", "", "", {}), MfpCoachValue.Steps("Repetições", "10", "reps", "", "", {})),
                primary = MfpCoachAction("Registrar série", {}, check = true),
                more = { MfpCoachChip("Como fazer", {}); MfpCoachChip("Pular", {}) },
            )
            MfpWorkoutCoachCollapsed("Treino em andamento", "Puxada na polia", "Série 2 de 4", "Mostrar o painel do treino", {}, action = MfpCoachAction("Registrar", {}))
            MfpWorkoutCoachStrip("Treino em andamento", "Puxar 1", MfpCoachAction("Voltar ao treino", {}))
        }
    }
}

/** A chip under the main action of the panel: all of the same width, 44 dp high. */
@Composable
fun RowScope.MfpCoachChip(text: String, onClick: () -> Unit, icon: ImageVector? = null, enabled: Boolean = true) =
    MfpChip(text, Modifier.weight(1f).fillMaxHeight().heightIn(min = 44.dp), onClick = onClick, icon = icon, enabled = enabled, wraps = true, action = true)
