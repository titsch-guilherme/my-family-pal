package com.myfamilypal.feature.assistant.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.components.MfpBadge
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonSize
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpChip
import com.myfamilypal.core.designsystem.components.MfpConfirmCard
import com.myfamilypal.core.designsystem.components.MfpConfirmDetail
import com.myfamilypal.core.designsystem.components.MfpProposalCard
import com.myfamilypal.core.designsystem.components.MfpProposalItem
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.mfpTakesReaderFocus
import com.myfamilypal.core.designsystem.components.mfpTightTouch
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.assistant.R
import com.myfamilypal.feature.assistant.domain.CardState
import com.myfamilypal.feature.assistant.domain.Chosen
import com.myfamilypal.feature.assistant.domain.Decision
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.ProposalFlag
import com.myfamilypal.feature.assistant.domain.ProposalItem
import com.myfamilypal.feature.assistant.domain.ProposalKind
import kotlinx.coroutines.delay
import java.time.Duration
import java.time.Instant

// What waits for a touch of the person: a change to confirm (RF-IA-LIMITES-005), a proposal to save (RF-IA-PLANOS-001,
// RF-IA-REGISTRO-001, RF-IA-RECEITA-001) and the buttons of a question (RF-IA-CONVERSA-004). All from the service.

/** The clock of the phone may stop while it sleeps: how often, at least, to look at the time again. */
private const val LOOK_AGAIN_MS = 15_000L

/** The state of the card on the screen: the time to decide ends by itself, and only the service says so otherwise. */
@Composable
private fun shownState(card: MessagePart.Card, isDeciding: Boolean): CardState {
    if (card.state != CardState.Pending || isDeciding) return card.state
    return if (card.expiresAt?.let { isPast(it) } != false) CardState.Expired else CardState.Pending
}

/** Whether [moment] has come, which the open screen sees by itself. */
@Composable
internal fun isPast(moment: Instant): Boolean {
    val left = { Duration.between(Instant.now(), moment).toMillis() }
    var isOver by remember(moment) { mutableStateOf(left() <= 0) }
    LaunchedEffect(moment) {
        while (!isOver) {
            delay(left().coerceIn(1, LOOK_AGAIN_MS))
            isOver = left() <= 0
        }
    }
    return isOver
}

@Composable
internal fun ConfirmationCard(
    part: MessagePart.Confirmation,
    announce: Boolean,
    /** The touch is on its way. */
    isDeciding: Boolean,
    onDecide: ((Decision) -> Unit)?,
    onAskAgain: (() -> Unit)?,
) {
    val state = shownState(part, isDeciding)
    var wasTouched by remember { mutableStateOf(false) }
    val decide = { decision: Decision ->
        wasTouched = true
        onDecide?.invoke(decision)
        Unit
    }
    val header = stringResource(if (part.isReinforced) R.string.assistant_confirm_header_destructive else R.string.assistant_confirm_header)
    val title = cardText(part.titleKey, part.titleParams)
    val isList = part.details.size > 1 && part.details.all { it.labelKey == CHANGE }
    val otherLabel = stringResource(R.string.assistant_confirm_label_effect)
    MfpConfirmCard(
        header = header,
        title = title ?: header,
        actorName = part.actor,
        actorText = stringResource(R.string.assistant_acting_as, part.actor),
        details = if (isList) emptyList() else part.details.map { MfpConfirmDetail(cardText(it.labelKey) ?: otherLabel, it.value) },
        changes = if (isList) part.details.map { it.value } else emptyList(),
        consequence = part.consequenceKey?.let { cardText(it) },
        destructive = part.isReinforced,
        resolved = state != CardState.Pending,
        announce = announce,
    ) {
        when (state) {
            CardState.Pending -> {
                // What this version cannot name is not confirmed here.
                if (title != null) {
                    MfpButton(
                        cardText(part.confirmLabelKey, part.titleParams) ?: stringResource(R.string.assistant_confirm_confirm),
                        { decide(Decision.Confirm) },
                        style = if (part.isReinforced) MfpButtonStyle.Danger else MfpButtonStyle.Primary,
                        enabled = onDecide != null,
                        busy = isDeciding,
                    )
                }
                MfpButton(stringResource(R.string.assistant_confirm_cancel), { decide(Decision.Reject) }, style = MfpButtonStyle.Outline, enabled = onDecide != null && !isDeciding)
            }
            CardState.Done -> Outcome(R.string.assistant_confirm_confirmed, MfpTone.Success, wasTouched)
            CardState.Rejected, CardState.Superseded -> Outcome(R.string.assistant_confirm_cancelled, MfpTone.Neutral, wasTouched)
            CardState.Expired -> Expired(R.string.assistant_confirm_expired, wasTouched, onAskAgain)
        }
    }
}

@Composable
internal fun ProposalCard(
    part: MessagePart.Proposal,
    announce: Boolean,
    /** The touch is on its way. */
    isDeciding: Boolean,
    onDecide: ((Decision) -> Unit)?,
    /** Takes the person to the field, to say what to change. */
    onAdjust: (() -> Unit)?,
    onAskAgain: (() -> Unit)?,
    onOpen: (MfpRoute) -> Unit,
) {
    val state = shownState(part, isDeciding)
    var touched by remember { mutableStateOf<Decision?>(null) }
    val decide = { decision: Decision ->
        touched = decision
        onDecide?.invoke(decision)
        Unit
    }
    val (header, save, saved) = textsOf(part.kind)
    val isSaving = isDeciding && touched != Decision.Reject
    MfpProposalCard(
        header = stringResource(header),
        title = part.title,
        items = part.items.map { itemOf(it) },
        subtitle = part.subtitle,
        targetName = part.targetName,
        targetText = part.targetName?.let { stringResource(R.string.assistant_for, it) },
        totalLabel = stringResource(R.string.assistant_proposal_total),
        total = part.total,
        notice = part.noticeKey?.let { cardText(it) },
        noticeEmphasis = part.hasNoticeEmphasis,
        resolved = state != CardState.Pending,
        announce = announce,
    ) {
        when (state) {
            CardState.Pending -> {
                MfpButton(
                    stringResource(if (isSaving) R.string.assistant_status_saving else save),
                    { decide(Decision.Confirm) },
                    enabled = onDecide != null && part.isSaveEnabled && (!isDeciding || isSaving),
                    busy = isSaving,
                )
                MfpButton(stringResource(R.string.assistant_proposal_adjust), { onAdjust?.invoke() }, style = MfpButtonStyle.Outline, enabled = onAdjust != null && !isDeciding)
                MfpButton(stringResource(R.string.assistant_proposal_discard), { decide(Decision.Reject) }, style = MfpButtonStyle.Text, enabled = onDecide != null && !isDeciding)
            }
            CardState.Done -> {
                Outcome(saved, MfpTone.Success, touched != null)
                part.link?.let(::routeOf)?.let { route ->
                    MfpButton(stringResource(R.string.assistant_card_open), { onOpen(route) }, Modifier.mfpTightTouch(), style = MfpButtonStyle.Text, size = MfpButtonSize.Small)
                }
            }
            CardState.Rejected -> Outcome(R.string.assistant_proposal_discarded, MfpTone.Neutral, touched != null)
            CardState.Superseded -> Outcome(R.string.assistant_proposal_superseded, MfpTone.Neutral, touched != null)
            CardState.Expired -> Expired(R.string.assistant_proposal_expired, touched != null, onAskAgain)
        }
    }
}

private fun textsOf(kind: ProposalKind): Triple<Int, Int, Int> = when (kind) {
    ProposalKind.WorkoutPlan -> Triple(R.string.assistant_proposal_workout_plan, R.string.assistant_proposal_save_plan, R.string.assistant_proposal_plan_saved)
    ProposalKind.MealLog -> Triple(R.string.assistant_proposal_meal_log, R.string.assistant_proposal_log, R.string.assistant_proposal_logged)
    ProposalKind.Recipe -> Triple(R.string.assistant_proposal_recipe, R.string.assistant_proposal_save_recipe, R.string.assistant_proposal_recipe_saved)
}

@Composable
private fun itemOf(item: ProposalItem) = MfpProposalItem(
    title = item.title,
    detail = item.detail,
    lines = item.lines,
    badge = when (item.flag) {
        ProposalFlag.DefaultMeasure -> R.string.assistant_proposal_flag_default_measure
        ProposalFlag.NotFound -> R.string.assistant_proposal_flag_not_found
        ProposalFlag.NoQuantity -> R.string.assistant_proposal_flag_no_quantity
        ProposalFlag.Restriction -> R.string.assistant_proposal_flag_restriction
        null -> null
    }?.let { stringResource(it) },
    badgeTone = if (item.flag == ProposalFlag.DefaultMeasure) MfpTone.Neutral else MfpTone.Warning,
    attention = item.flag == ProposalFlag.NotFound || item.flag == ProposalFlag.NoQuantity,
)

/** What happened, in the place of the buttons. The button with the focus of the screen reader went away: this takes it. */
@Composable
private fun Outcome(text: Int, tone: MfpTone, wasTouched: Boolean) {
    Box(Modifier.mfpTakesReaderFocus(if (wasTouched) Unit else null)) { MfpBadge(stringResource(text), tone = tone) }
}

@Composable
private fun Expired(text: Int, wasTouched: Boolean, onAskAgain: (() -> Unit)?) {
    Text(
        stringResource(text),
        Modifier.mfpTakesReaderFocus(if (wasTouched) Unit else null),
        color = MfpTheme.colors.textSecondary,
        style = MaterialTheme.typography.bodyMedium.copy(fontSize = 13.sp, lineHeight = 18.2.sp, fontWeight = FontWeight.Medium),
    )
    if (onAskAgain != null) MfpButton(stringResource(R.string.assistant_confirm_ask_again), onAskAgain, Modifier.mfpTightTouch(), style = MfpButtonStyle.Outline, size = MfpButtonSize.Small)
}

/** Which one: each button says the name and what tells it apart (RF-IA-CONVERSA-004). */
@OptIn(ExperimentalLayoutApi::class)
@Composable
internal fun Choices(part: MessagePart.Choice, onChoose: ((Chosen, label: String) -> Unit)?) {
    // As wide as the bubbles, and a hair more: whole pixels made two short options miss the line by one.
    FlowRow(Modifier.fillMaxWidth(.885f), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        for ((id, label) in part.options) {
            val isSelected = id == part.selectedOptionId
            MfpChip(
                label,
                selected = isSelected,
                enabled = onChoose != null && part.selectedOptionId == null,
                onClick = { onChoose?.invoke(Chosen(part.choiceId, id), label) },
                wraps = true,
            )
        }
    }
}
