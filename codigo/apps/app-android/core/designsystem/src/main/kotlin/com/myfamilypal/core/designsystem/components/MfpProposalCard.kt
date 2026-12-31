package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.layout
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.theme.MfpTheme

/** What the assistant put together. */
private val PROPOSAL: ImageVector by lazy { mfpStrokeIcon("Proposal", "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z") }

/** A workout, a food or an ingredient of a proposal. */
data class MfpProposalItem(
    val title: String,
    /** "4 exercícios · 45 min", "1 unidade (86 g) · 79 kcal". */
    val detail: String? = null,
    /** Inner lines: the exercises of a workout. */
    val lines: List<String> = emptyList(),
    /** "Medida padrão", "Não encontrado". */
    val badge: String? = null,
    val badgeTone: MfpTone = MfpTone.Neutral,
    /** It has to be solved before the proposal is saved. */
    val attention: Boolean = false,
)

/**
 * Something the assistant put together, to be looked over before it is saved (ProposalCard, approved). It shows all that
 * will be saved: nothing is left behind a "see more". [resolved] is a proposal saved, discarded, replaced or expired:
 * [actions] then holds the outcome and no decision buttons.
 */
@Composable
fun MfpProposalCard(
    /** Overline: "Proposta de plano". */
    header: String,
    title: String,
    items: List<MfpProposalItem>,
    modifier: Modifier = Modifier,
    subtitle: String? = null,
    /** For whom it is, only when it is not the person: the name draws the avatar and [targetText] says it ("Para Lia"). */
    targetName: String? = null,
    targetText: String? = null,
    totalLabel: String? = null,
    total: String? = null,
    notice: String? = null,
    noticeEmphasis: Boolean = false,
    resolved: Boolean = false,
    /** Reads the header and the title aloud when the card appears. */
    announce: Boolean = false,
    actions: @Composable () -> Unit,
) {
    val c = MfpTheme.colors
    AssistantCard(c.moduleAssistenteFg, resolved, modifier) {
        AssistantCardHeader(header, PROPOSAL, if (resolved) c.textSecondary else c.moduleAssistenteFg, title, subtitle, announce)
        if (targetName != null && targetText != null) {
            Row(
                // The prototype's paragraph keeps the margin of one line around it.
                Modifier.padding(vertical = 13.dp).background(c.bgSubtle, CircleShape).padding(start = 4.dp, top = 4.dp, end = 10.dp, bottom = 4.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                MfpAvatar(targetName, diameter = 22.dp)
                Text(targetText, color = c.textPrimary, style = cardStyle(13f, 1.3f, FontWeight.Medium))
            }
        }
        Column { items.forEachIndexed { index, item -> Item(item, isFirst = index == 0) } }
        if (total != null) {
            Column(Modifier.semantics(mergeDescendants = true) {}) {
                Box(Modifier.fillMaxWidth().height(1.5.dp).background(c.borderStrong))
                val style = cardStyle(14f, 1.4f, FontWeight.Bold).copy(fontFeatureSettings = "tnum")
                if (isStacked()) {
                    if (totalLabel != null) Text(totalLabel, Modifier.padding(top = 10.dp), color = c.textPrimary, style = style)
                    Text(total, color = c.textPrimary, style = style)
                } else {
                    Row(Modifier.fillMaxWidth().padding(top = 10.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        Text(totalLabel.orEmpty(), Modifier.weight(1f), color = c.textPrimary, style = style)
                        Text(total, color = c.textPrimary, style = style)
                    }
                }
            }
        }
        if (notice != null) {
            Text(
                notice,
                Modifier.fillMaxWidth().background(if (noticeEmphasis) c.warningBg else c.bgSubtle, RoundedCornerShape(12.dp)).padding(horizontal = 12.dp, vertical = 10.dp),
                color = if (noticeEmphasis) c.warningFg else c.textSecondary,
                style = cardStyle(13f, 1.45f, if (noticeEmphasis) FontWeight.Medium else FontWeight.Normal),
            )
        }
        AssistantCardActions(actions)
    }
}

/** Takes the width of what it holds, which is neither drawn nor read. */
private fun Modifier.onlyWidth() = layout { measurable, constraints -> layout(measurable.measure(constraints).width, 0) {} }

@Composable
private fun Item(item: MfpProposalItem, isFirst: Boolean) {
    val c = MfpTheme.colors
    Column(Modifier.semantics(mergeDescendants = true) {}) {
        if (!isFirst) Box(Modifier.fillMaxWidth().height(1.dp).background(c.borderDefault))
        Column(Modifier.padding(top = if (isFirst) 0.dp else 10.dp, bottom = 10.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            val color = if (item.attention) c.textSecondary else c.textPrimary
            val style = cardStyle(15f, 1.35f, FontWeight.Medium)
            if (isStacked()) {
                Text(item.title, color = color, style = style)
                if (item.badge != null) MfpBadge(item.badge, tone = item.badgeTone)
            } else {
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text(item.title, Modifier.weight(1f).alignByBaseline(), color = color, style = style)
                    if (item.badge != null) MfpBadge(item.badge, Modifier.alignByBaseline(), tone = item.badgeTone)
                }
            }
            val small = cardStyle(13f, 1.4f).copy(fontFeatureSettings = "tnum")
            if (item.detail != null) Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Text(item.detail, Modifier.weight(1f), color = c.textSecondary, style = small)
                // The badge has a column of its own: the detail does not go under it.
                if (item.badge != null && !isStacked()) MfpBadge(item.badge, Modifier.onlyWidth(), tone = item.badgeTone)
            }
            if (item.lines.isNotEmpty()) {
                val rule = c.borderDefault
                Column(Modifier.padding(top = 4.dp).drawBehind { drawRect(rule, Offset.Zero, Size(2.dp.toPx(), size.height)) }.padding(start = 14.dp)) {
                    for (line in item.lines) Text(line, color = c.textSecondary, style = small.copy(lineHeight = cardStyle(13f, 1.5f).lineHeight))
                }
            }
        }
    }
}

@Preview
@Composable
private fun MfpProposalCardPreview() {
    MfpTheme {
        Column(Modifier.background(MfpTheme.colors.bgApp).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            MfpProposalCard(
                "Proposta de refeição", "Lanche da tarde",
                listOf(
                    MfpProposalItem("Banana prata", "1 unidade (86 g) · 79 kcal", badge = "Medida padrão"),
                    MfpProposalItem("Pão de queijo da padaria", badge = "Não encontrado", badgeTone = MfpTone.Warning, attention = true),
                ),
                targetName = "Lia", targetText = "Para Lia", totalLabel = "Total", total = "79 kcal",
            ) {
                MfpButton("Registrar", {})
                MfpButton("Ajustar", {}, style = MfpButtonStyle.Outline)
                MfpButton("Descartar", {}, style = MfpButtonStyle.Text)
            }
            MfpProposalCard("Proposta de plano", "Força 4 dias", listOf(MfpProposalItem("A · Peito", "4 exercícios · 45 min", listOf("Supino reto · 4 × 8"))), resolved = true) { MfpBadge("Substituída") }
        }
    }
}
