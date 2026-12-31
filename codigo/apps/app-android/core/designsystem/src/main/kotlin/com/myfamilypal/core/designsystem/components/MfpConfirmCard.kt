package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import kotlin.math.floor

private val SHIELD: ImageVector by lazy { mfpStrokeIcon("ConfirmShield", "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4") }
private val TRASH: ImageVector by lazy { mfpStrokeIcon("ConfirmTrash", "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13") }
private val CARD = RoundedCornerShape(16.dp)

/** One line of what changes: "Quem", "Marina". */
data class MfpConfirmDetail(val label: String, val value: String)

/**
 * The card in the conversation where the assistant asks before it acts (ConfirmCard, approved): what will be done and in
 * whose name. Every text comes from the pending action, never from the words of the model. [resolved] is a card already
 * decided or expired: [actions] then holds the outcome and no buttons.
 */
@Composable
fun MfpConfirmCard(
    /** Overline: "Confirmação necessária" or "Ação que não pode ser desfeita". */
    header: String,
    /** Verb and object: "Cancelar o convite de Pedro". */
    title: String,
    /** Draws the avatar; [actorText] is what says it ("Em nome de Guilherme"). */
    actorName: String,
    actorText: String,
    modifier: Modifier = Modifier,
    details: List<MfpConfirmDetail> = emptyList(),
    /** One line per change of a batch, instead of [details]. */
    changes: List<String> = emptyList(),
    /** What is lost for good, in the reinforced confirmation. */
    consequence: String? = null,
    destructive: Boolean = false,
    resolved: Boolean = false,
    /** Reads the header and the title aloud when the card appears. */
    announce: Boolean = false,
    actions: @Composable () -> Unit,
) {
    val c = MfpTheme.colors
    val accent = if (destructive && !resolved) c.dangerFg else null
    AssistantCard(accent ?: c.borderControl, resolved, modifier) {
        AssistantCardHeader(header, if (destructive) TRASH else SHIELD, accent ?: c.textSecondary, title, announce = announce)
        if (details.isNotEmpty()) Details(details)
        if (changes.isNotEmpty()) Changes(changes)
        if (consequence != null) Text(consequence, color = c.dangerFg, style = cardStyle(14f, 1.45f, FontWeight.Medium))
        Row(
            Modifier.fillMaxWidth().background(c.bgSubtle, RoundedCornerShape(12.dp)).padding(horizontal = 10.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            MfpAvatar(actorName, diameter = 24.dp)
            Text(actorText, color = c.textPrimary, style = cardStyle(13f, 1.4f))
        }
        AssistantCardActions(actions)
    }
}

/**
 * The labels share one column, as wide as the longest of them and up to half of the card. When [isStacked], the value
 * goes below its label.
 */
@Composable
private fun Details(details: List<MfpConfirmDetail>) {
    val c = MfpTheme.colors
    val style = cardStyle(14f, 1.45f)
    if (isStacked()) {
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            for ((label, value) in details) {
                Column(Modifier.semantics(mergeDescendants = true) {}) {
                    Text(label, color = c.textSecondary, style = style)
                    Text(value, color = c.textPrimary, style = style)
                }
            }
        }
        return
    }
    val measurer = rememberTextMeasurer()
    val widest = with(LocalDensity.current) { details.maxOf { measurer.measure(it.label, style).size.width }.toDp() + 1.dp }
    BoxWithConstraints {
        val column = minOf(widest, maxWidth / 2)
        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
            for ((label, value) in details) {
                Row(Modifier.semantics(mergeDescendants = true) {}, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text(label, Modifier.width(column), color = c.textSecondary, style = style)
                    Text(value, Modifier.weight(1f), color = c.textPrimary, style = style)
                }
            }
        }
    }
}

@Composable
private fun Changes(changes: List<String>) {
    val c = MfpTheme.colors
    val style = cardStyle(14f, 1.45f)
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        changes.forEachIndexed { index, change ->
            Row(Modifier.semantics(mergeDescendants = true) {}) {
                Text("${index + 1}.", Modifier.widthIn(min = 20.dp).padding(end = 4.dp), color = c.textPrimary, style = style)
                Text(change, color = c.textPrimary, style = style)
            }
        }
    }
}

// ---------------------------------------------------------------------------------------------- Shared with MfpProposalCard

/** In a much larger font, what stands side by side in a card goes one below the other: a word would be broken in the middle (RNF-USAB-005). */
@Composable
internal fun isStacked() = LocalDensity.current.fontScale >= 1.5f

/**
 * The line goes down to a whole pixel: the text layout always rounds it up, and over the many lines of a card that
 * pushed the buttons down by two or three dp.
 */
@Composable
internal fun cardStyle(size: Float, line: Float, weight: FontWeight = FontWeight.Normal): TextStyle {
    val height = with(LocalDensity.current) { (floor((size * line).sp.toPx()) - 0.05f).toSp() }
    return MaterialTheme.typography.bodyMedium.copy(fontSize = size.sp, lineHeight = height, fontWeight = weight)
}

/** Up to 88 % of the width at the start, as the bubbles of the assistant. Resolved, it steps back: dashed over the subtle background. */
@Composable
internal fun AssistantCard(border: Color, resolved: Boolean, modifier: Modifier, stroke: Dp = 1.5.dp, content: @Composable ColumnScope.() -> Unit) {
    val c = MfpTheme.colors
    Column(
        modifier
            .fillMaxWidth(.88f)
            .background(if (resolved) c.bgSubtle else c.bgSurface, CARD)
            .then(if (resolved) Modifier.dashedRounded(c.borderStrong, 16.dp) else Modifier.border(stroke, border, CARD))
            .semantics { isTraversalGroup = true }
            // CSS border-box: the border takes room, and a Compose border does not.
            .padding(16.dp + stroke),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        content = content,
    )
}

@Composable
internal fun AssistantCardHeader(header: String, icon: ImageVector, color: Color, title: String, subtitle: String? = null, announce: Boolean = false, badge: String? = null) {
    val c = MfpTheme.colors
    val locale = LocalConfiguration.current.locales[0]
    Column(
        Modifier.semantics(mergeDescendants = true) {
            heading()
            if (announce) liveRegion = LiveRegionMode.Polite
        },
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(icon, contentDescription = null, tint = color, modifier = Modifier.size(16.dp))
            // Read as written: capitals may be spelled out.
            val beside = badge != null && !isStacked()
            Text(header.uppercase(locale), Modifier.semantics { contentDescription = header }.then(if (beside) Modifier.weight(1f) else Modifier), color = color, style = cardStyle(12f, 1.3f, FontWeight.Bold).copy(letterSpacing = .06.em))
            if (beside) MfpBadge(badge, tone = MfpTone.Warning)
        }
        if (badge != null && isStacked()) MfpBadge(badge, tone = MfpTone.Warning)
        Column {
            Text(title, color = c.textPrimary, style = cardStyle(17f, 1.3f, FontWeight.Bold))
            if (subtitle != null) Text(subtitle, Modifier.padding(top = 2.dp), color = c.textSecondary, style = cardStyle(13f, 1.4f))
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
internal fun AssistantCardActions(actions: @Composable () -> Unit) {
    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp), itemVerticalAlignment = Alignment.CenterVertically) { actions() }
}

@Preview
@Composable
private fun MfpConfirmCardPreview() {
    MfpTheme {
        Column(Modifier.background(MfpTheme.colors.bgApp).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            MfpConfirmCard(
                "Ação que não pode ser desfeita", "Remover Marina da família", "Guilherme", "Em nome de Guilherme",
                details = listOf(MfpConfirmDetail("Quem", "Marina"), MfpConfirmDetail("O que muda", "Marina perde o acesso à família")),
                consequence = "Isso não pode ser desfeito.",
                destructive = true,
            ) {
                MfpButton("Remover Marina", {}, style = MfpButtonStyle.Danger)
                MfpButton("Cancelar", {}, style = MfpButtonStyle.Outline)
            }
            MfpConfirmCard("Confirmação necessária", "Fazer 2 alterações", "Guilherme", "Em nome de Guilherme", changes = listOf("A: descanso de 60 s", "B: descanso de 60 s"), resolved = true) {
                MfpBadge("Confirmada", tone = MfpTone.Success)
            }
        }
    }
}
