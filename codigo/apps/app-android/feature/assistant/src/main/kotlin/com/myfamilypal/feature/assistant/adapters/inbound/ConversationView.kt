package com.myfamilypal.feature.assistant.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material3.LocalTextStyle
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.components.MfpBadge
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonSize
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpChatBubble
import com.myfamilypal.core.designsystem.components.MfpChatFeedback
import com.myfamilypal.core.designsystem.components.MfpChatFeedbackLabels
import com.myfamilypal.core.designsystem.components.MfpChatFrom
import com.myfamilypal.core.designsystem.components.MfpChatGap
import com.myfamilypal.core.designsystem.components.MfpChatResult
import com.myfamilypal.core.designsystem.components.MfpChatStatus
import com.myfamilypal.core.designsystem.components.MfpChatText
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpNavGlyphs
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.mfpStrokeIcon
import com.myfamilypal.core.designsystem.components.mfpTightTouch
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.ScrollToTopOnReselect
import com.myfamilypal.feature.assistant.R
import com.myfamilypal.feature.assistant.application.ActionOutcome
import com.myfamilypal.feature.assistant.domain.ActionDomain
import com.myfamilypal.feature.assistant.domain.Chosen
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.Decision
import com.myfamilypal.feature.assistant.domain.Feedback
import com.myfamilypal.feature.assistant.domain.Message
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.MessageState
import com.myfamilypal.feature.assistant.domain.NoticeKind
import com.myfamilypal.feature.assistant.domain.Rating
import com.myfamilypal.feature.assistant.domain.RatingReason
import com.myfamilypal.feature.assistant.domain.Role
import com.myfamilypal.feature.assistant.domain.ToolState
import com.myfamilypal.feature.assistant.domain.UndoState
import com.myfamilypal.feature.assistant.domain.WorkoutDone
import kotlinx.coroutines.flow.collectLatest

internal val HEALTH: ImageVector by lazy { mfpStrokeIcon("Health", MfpNavGlyphs.HEALTH) }
private val FOOD: ImageVector by lazy { mfpStrokeIcon("Food", MfpNavGlyphs.FOOD) }
private val FAMILY: ImageVector by lazy { mfpStrokeIcon("Person", "M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7") }

/** What stands on its own in the conversation: text and result cards share a bubble, the rest goes between bubbles. */
internal sealed interface Block {
    data class Bubble(val parts: List<MessagePart>, val isLast: Boolean) : Block
    data class Status(val key: String) : Block
    data class Notice(val part: MessagePart.Notice) : Block
    data class Card(val part: MessagePart.Card) : Block
    data class Choice(val part: MessagePart.Choice) : Block
    data class View(val part: MessagePart.View) : Block
    /** What was asked of the workout of this device was not done. */
    data class NotDone(val isStale: Boolean) : Block
    data class WorkoutSaved(val summary: WorkoutDone) : Block
    data class ShareInvite(val inviteId: String) : Block
    data object Scanner : Block
    data object PickPhoto : Block
    data class Screen(val route: MfpRoute) : Block
    data object FullWorkout : Block
}

internal fun blocksOf(message: Message, outcomes: Map<String, ActionOutcome> = emptyMap()): List<Block> {
    val blocks = mutableListOf<Block>()
    var inside = mutableListOf<MessagePart>()
    fun close() {
        if (inside.isNotEmpty()) blocks += Block.Bubble(inside, isLast = false)
        inside = mutableListOf()
    }
    val untold = claimNotDone(message, outcomes)
    for ((index, part) in message.parts.withIndex()) when (part) {
        is MessagePart.Text -> if (part.text.isNotEmpty() && index != untold) inside += part
        is MessagePart.ResultCard -> inside += part
        is MessagePart.ToolStatus -> if (part.state == ToolState.Running) {
            close()
            blocks += Block.Status(part.statusKey)
        }
        is MessagePart.Notice -> {
            close()
            blocks += Block.Notice(part)
        }
        is MessagePart.Card -> {
            close()
            blocks += Block.Card(part)
        }
        is MessagePart.Choice -> {
            close()
            blocks += Block.Choice(part)
        }
        is MessagePart.View -> {
            close()
            blocks += Block.View(part)
        }
        is MessagePart.SessionAction -> when (val outcome = outcomes[MessagePart.SessionAction.key(message.messageId, index)]) {
            null, ActionOutcome.Running -> Unit
            is ActionOutcome.Finished -> {
                close()
                blocks += Block.WorkoutSaved(outcome.summary)
            }
            ActionOutcome.Failed, ActionOutcome.Stale -> {
                close()
                blocks += Block.NotDone(isStale = outcome == ActionOutcome.Stale)
            }
            // The panel that opened already says that it started.
            else -> if (part.action != MessagePart.SessionAction.Action.Start || outcome == ActionOutcome.Past) inside += part
        }
        is MessagePart.WorkoutSaved -> {
            close()
            blocks += Block.WorkoutSaved(part.summary)
        }
        is MessagePart.ShareInvite -> {
            close()
            blocks += Block.ShareInvite(part.inviteId)
        }
        MessagePart.PickPhoto -> {
            close()
            blocks += Block.PickPhoto
        }
        // Shown by the request itself, as its photo or its mark.
        MessagePart.Attachment -> Unit
        MessagePart.OpenScanner -> {
            close()
            blocks += Block.Scanner
        }
        is MessagePart.OpenScreen -> routeOf(part.link)?.let {
            close()
            blocks += Block.Screen(it)
        }
        MessagePart.OpenWorkout -> {
            close()
            blocks += Block.FullWorkout
        }
        MessagePart.Unknown -> Unit
    }
    // An answer cut before it said anything still shows that it was cut.
    if (inside.isNotEmpty() || message.state == MessageState.Interrupted) blocks += Block.Bubble(inside, isLast = true)
    return blocks
}

/**
 * The text that says what was done to the workout, when this device did not do it: the assistant writes it before the
 * device answers. Each part of text is one step of the answer, and this is the last one. Before a confirmation nothing was
 * said to be done: what was asked of the device after the touch comes after its card, and the text stays.
 */
private fun claimNotDone(message: Message, outcomes: Map<String, ActionOutcome>): Int? {
    val asked = message.parts.indexOfFirst { it is MessagePart.Confirmation }.takeIf { it >= 0 } ?: message.parts.size
    val refused = (0 until asked).any { index ->
        val outcome = outcomes[MessagePart.SessionAction.key(message.messageId, index)]
        outcome == ActionOutcome.Failed || outcome == ActionOutcome.Stale
    }
    return message.parts.indexOfLast { it is MessagePart.Text }.takeIf { refused && it >= 0 }
}

/** This device did not say yet what it did with something the answer asked of it: what the answer says may not be true. */
private fun waitsForDevice(message: Message, outcomes: Map<String, ActionOutcome>): Boolean = message.parts.withIndex().any { (index, part) ->
    part is MessagePart.SessionAction && outcomes[MessagePart.SessionAction.key(message.messageId, index)].let { it == null || it == ActionOutcome.Running }
}

/**
 * The messages of one conversation. Everything that is not text of the assistant is drawn by the app from typed parts
 * (ADR-0056). Each action is `null` while it cannot be done.
 */
@Composable
internal fun ConversationView(
    conversation: Conversation,
    contentPadding: PaddingValues,
    onRetry: ((Message) -> Unit)?,
    onChoose: ((Chosen, label: String) -> Unit)?,
    onDecide: ((pendingActionId: String, Decision) -> Unit)?,
    /** Takes the person to the field, to say what to change in a proposal. */
    onAdjust: (() -> Unit)?,
    onOpen: (MfpRoute) -> Unit,
    onShareInvite: ((inviteId: String) -> Unit)?,
    /** `null` where no photo can be sent: its button is not there. */
    onPickPhoto: (() -> Unit)?,
    /** Why the photo just chosen cannot be sent. */
    photoProblem: String?,
    banner: (@Composable () -> Unit)?,
    /** Invite whose link is on its way. */
    sharingInviteId: String? = null,
    onStartWorkout: ((workoutId: String, memberId: String?) -> Unit)? = null,
    /** What became of each request to the workout of this device, and "Desfazer" of a set. */
    outcomes: Map<String, ActionOutcome> = emptyMap(),
    onUndoSet: (key: String) -> Unit = {},
    /** `null` with no workout in progress: its button is not there. */
    onOpenWorkout: (() -> Unit)? = null,
    /** "Desfazer" of a simple record (RF-IA-CONVERSA-005). */
    onUndo: ((actionId: String) -> Unit)? = null,
    onRate: ((messageId: String, Feedback) -> Unit)? = null,
    list: LazyListState = rememberLazyListState(),
) {
    val shown = remember(conversation.messages, outcomes) { conversation.messages.map { it to blocksOf(it, outcomes) }.filter { (message, blocks) -> blocks.isNotEmpty() || message.hasPhoto } }
    // An answer seen arriving is read aloud when it ends. What was already there when the screen opened is not.
    var arriving by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(conversation.answerInProgress?.messageId) { conversation.answerInProgress?.let { arriving = it.messageId } }
    FollowTheEnd(list, conversation.messages.lastOrNull { it.role == Role.User }?.messageId)
    ScrollToTopOnReselect { list.animateScrollToItem(0) }
    LazyColumn(Modifier.fillMaxSize(), list, contentPadding, verticalArrangement = Arrangement.spacedBy(MfpChatGap)) {
        if (banner != null) item("banner") { Column(Modifier.padding(bottom = 4.dp)) { banner() } }
        items(shown, key = { (message) -> message.messageId }) { (message, blocks) ->
            Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(MfpChatGap)) {
                val retry = onRetry?.takeIf { conversation.toAskAgain(message) != null }?.let { ask -> { ask(message) } }
                if (message.role == Role.User) UserMessage(message, retry)
                else AssistantMessage(
                    message, blocks,
                    announce = message.messageId == arriving && message.state != MessageState.Streaming && !waitsForDevice(message, outcomes),
                    conversation,
                    onRetry = retry,
                    // An older question was answered by what was asked after it.
                    onChoose = onChoose.takeIf { message.messageId == conversation.messages.last().messageId },
                    onDecide, onAdjust, onOpen, onShareInvite, sharingInviteId, canAsk = onChoose != null, onPickPhoto, onStartWorkout, outcomes, onUndoSet, onOpenWorkout, onUndo,
                )
            }
        }
        conversation.messages.lastOrNull()?.takeIf { it.canBeRated && conversation.activity == null && photoProblem == null }?.let { last ->
            item("feedback-${last.messageId}") {
                AnswerFeedback(last.rating, hasFailed = conversation.notRated == last.messageId, onRate?.let { rate -> { feedback -> rate(last.messageId, feedback) } })
            }
        }
        if (photoProblem != null) item("photo-problem") { ProblemBubble(photoProblem) }
        conversation.activity?.let { key -> item("activity") { MfpChatStatus(stringResource(statusText(key))) } }
    }
}

/** Where the list is, in an order that grows towards the end. */
private fun LazyListState.place(): Long = firstVisibleItemIndex * 1_000_000L + firstVisibleItemScrollOffset

/**
 * A request just sent goes into view. The answer is followed only by who is reading its end, so the text never jumps
 * (RF-IA-CONVERSA-011).
 */
@Composable
private fun FollowTheEnd(list: LazyListState, lastRequest: String?) {
    var isFollowing by remember { mutableStateOf(true) }
    LaunchedEffect(list) {
        // Only going back leaves the end: text that arrives meanwhile leaves it behind for a moment, too. The place itself is
        // compared, because `lastScrolledBackward` is already false when a fling stops at the top.
        var last = list.place()
        snapshotFlow { list.place() to list.canScrollForward }.collect { (place, canScrollForward) ->
            isFollowing = !canScrollForward || (isFollowing && place >= last)
            last = place
        }
    }
    LaunchedEffect(list, lastRequest) { isFollowing = true }
    LaunchedEffect(list) {
        snapshotFlow { Triple(isFollowing && list.canScrollForward && !list.isScrollInProgress, list.layoutInfo.totalItemsCount, list.layoutInfo.visibleItemsInfo.lastOrNull()?.size) }
            .collectLatest { (isBehind, count) -> if (isBehind && count > 0) list.scrollToItem(count - 1, Int.MAX_VALUE / 2) }
    }
}

@Composable
private fun UserMessage(message: Message, onRetry: (() -> Unit)?) {
    val notSent = message.state == MessageState.NotSent
    MfpChatBubble(MfpChatFrom.User, authorLabel = stringResource(R.string.assistant_said_you), meta = if (notSent) stringResource(R.string.assistant_not_sent) else if (message.hasPhoto) stringResource(R.string.assistant_photo_sent) else if (message.isDictated) stringResource(R.string.assistant_voice_dictated) else null, metaIcon = MICROPHONE.takeIf { message.isDictated && !notSent && !message.hasPhoto }, announce = notSent) {
        message.photo?.let { SentPhoto(it) }
        // What the person wrote is shown as written: no Markdown.
        if (message.text.isNotEmpty()) MfpChatText(message.text, plain = true)
    }
    if (notSent && onRetry != null) Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.End) { RetryButton(onRetry) }
}

@Composable
private fun AssistantMessage(
    message: Message,
    blocks: List<Block>,
    announce: Boolean,
    conversation: Conversation,
    onRetry: (() -> Unit)?,
    onChoose: ((Chosen, label: String) -> Unit)?,
    onDecide: ((pendingActionId: String, Decision) -> Unit)?,
    onAdjust: (() -> Unit)?,
    onOpen: (MfpRoute) -> Unit,
    onShareInvite: ((inviteId: String) -> Unit)?,
    sharingInviteId: String?,
    canAsk: Boolean,
    onPickPhoto: (() -> Unit)?,
    onStartWorkout: ((workoutId: String, memberId: String?) -> Unit)?,
    outcomes: Map<String, ActionOutcome>,
    onUndoSet: (key: String) -> Unit,
    onOpenWorkout: (() -> Unit)?,
    onUndo: ((actionId: String) -> Unit)?,
) {
    /** What was not saved is saved again as it is on the card. An answer that failed is asked again. */
    fun retryOf(notice: MessagePart.Notice): (() -> Unit)? {
        val unsaved = message.unsavedProposal
        return when {
            // Only a touch saves: when it is the answer that failed, nobody touched the card yet.
            message.state == MessageState.Failed -> onRetry.takeIf { notice.retry }
            unsaved != null && notice.kind == NoticeKind.Error && notice.messageKey != "assistant.menu.notApplied" ->
                onDecide?.let { decide -> { decide(unsaved.pendingActionId, Decision.Confirm) } }
            else -> null
        }
    }
    for (block in blocks) when (block) {
        is Block.Status -> MfpChatStatus(stringResource(statusText(block.key)))
        // An answer that failed is asked again. The rest of a request done in part is said, not offered (RF-IA-CONVERSA-008).
        is Block.Notice -> Notice(block.part, retryOf(block.part))
        is Block.Card -> key(block.part.pendingActionId) {
            val id = block.part.pendingActionId
            val decide = onDecide?.let { send -> { decision: Decision -> send(id, decision) } }
            when (val card = block.part) {
                is MessagePart.Confirmation -> ConfirmationCard(card, announce, conversation.deciding == id, decide, onAskAgain = onRetry)
                is MessagePart.Proposal -> ProposalCard(card, announce, conversation.deciding == id, decide, onAdjust, onAskAgain = onRetry, onOpen)
            }
        }
        is Block.Choice -> Choices(block.part, onChoose)
        is Block.View -> ViewCard(block.part, announce, onOpen, onStartWorkout)
        is Block.NotDone -> ProblemBubble(stringResource(if (block.isStale) R.string.assistant_workout_stale else R.string.assistant_error_failed))
        is Block.WorkoutSaved -> WorkoutSummaryCard(block.summary, onOpen)
        is Block.ShareInvite -> MfpButton(
            stringResource(R.string.assistant_card_share_invite),
            { onShareInvite?.invoke(block.inviteId) },
            style = MfpButtonStyle.Secondary,
            enabled = onShareInvite != null,
            busy = block.inviteId == sharingInviteId,
        )
        // The code read is asked right away, so it is offered only while something can be asked.
        Block.Scanner -> MfpButton(stringResource(R.string.assistant_card_open_scanner), { onOpen(MfpRoute.AssistantBarcode) }, style = MfpButtonStyle.Secondary, enabled = canAsk)
        Block.PickPhoto -> if (onPickPhoto != null) MfpButton(stringResource(R.string.assistant_card_pick_photo), onPickPhoto, style = MfpButtonStyle.Secondary)
        is Block.Screen -> MfpButton(stringResource(if (block.route == MfpRoute.AssistantActions) R.string.assistant_card_view_all_actions else R.string.assistant_card_open_on_screen), { onOpen(block.route) }, style = MfpButtonStyle.Secondary)
        Block.FullWorkout -> if (onOpenWorkout != null) MfpButton(stringResource(R.string.assistant_workout_open_full), onOpenWorkout, style = MfpButtonStyle.Secondary)
        is Block.Bubble -> MfpChatBubble(
            MfpChatFrom.Assistant,
            authorLabel = stringResource(R.string.assistant_said_assistant),
            meta = if (block.isLast && message.state == MessageState.Interrupted) stringResource(R.string.assistant_interrupted) else null,
            announce = announce,
        ) {
            block.parts.forEachIndexed { index, part ->
                val isEnd = block.isLast && index == block.parts.lastIndex
                when (part) {
                    is MessagePart.Text -> MfpChatText(part.text, Modifier.padding(top = if (index == 0 || block.parts[index - 1] is MessagePart.SessionAction) 0.dp else 8.dp), caret = isEnd && message.state == MessageState.Streaming)
                    is MessagePart.ResultCard -> ResultCard(part, Modifier.padding(top = 12.dp), hasFailed = conversation.notUndone == part.actionId, onOpen, onUndo?.let { undo -> { undo(part.actionId) } })
                    is MessagePart.SessionAction -> {
                        val key = MessagePart.SessionAction.key(message.messageId, message.parts.indexOfFirst { it === part })
                        SessionResult(part, outcomes[key], Modifier.padding(top = 12.dp)) { onUndoSet(key) }
                    }
                    else -> Unit
                }
            }
        }
    }
}

@Composable
internal fun ProblemBubble(text: String) = MfpChatBubble(MfpChatFrom.Error, announce = true) { MfpChatText(text, plain = true) }

@Composable
private fun ResultCard(
    part: MessagePart.ResultCard,
    modifier: Modifier,
    /** The service did not undo it. */
    hasFailed: Boolean,
    onOpen: (MfpRoute) -> Unit,
    onUndo: (() -> Unit)?,
) {
    val isUndone = part.undo?.state == UndoState.Done
    val canUndo = part.undo?.state == UndoState.Available && part.undo.until?.let { isPast(it) } != true
    // What was undone is no longer there to be opened.
    val route = part.link?.takeIf { !isUndone }?.let { routeOf(it, isOwn = part.targetName == null) }
    MfpChatResult(
        title = if (part.targetName != null) "${part.title} · ${part.targetName}" else part.title,
        icon = when (part.domain) {
            ActionDomain.Health -> HEALTH
            ActionDomain.Nutrition -> FOOD
            ActionDomain.Family -> FAMILY
        },
        modifier = modifier,
        meta = part.meta,
        module = when (part.domain) {
            ActionDomain.Health -> MfpModule.Saude
            ActionDomain.Nutrition -> MfpModule.Alimentacao
            ActionDomain.Family -> null
        },
        actions = if (route == null && !canUndo && !isUndone) null else {
            {
                if (route != null) {
                    // A menu is a draft to look over before it is approved.
                    val label = if (route == MfpRoute.Menu || route is MfpRoute.MenuWeek) R.string.assistant_card_review else R.string.assistant_card_open
                    MfpButton(stringResource(label), { onOpen(route) }, Modifier.mfpTightTouch(), style = MfpButtonStyle.Text, size = MfpButtonSize.Small)
                }
                if (canUndo) MfpButton(stringResource(R.string.assistant_card_undo), { onUndo?.invoke() }, Modifier.mfpTightTouch(), style = MfpButtonStyle.Text, size = MfpButtonSize.Small, enabled = onUndo != null)
                if (isUndone) MfpBadge(stringResource(R.string.assistant_card_undone), Modifier.semantics { liveRegion = LiveRegionMode.Polite })
            }
        },
    )
    if (hasFailed) MfpChatText(stringResource(R.string.assistant_error_failed), Modifier.padding(top = 8.dp).semantics { liveRegion = LiveRegionMode.Assertive }, plain = true)
}

/** "Ajudou" and "Não ajudou" below the last answer (RF-IA-CONVERSA-017). */
@Composable
private fun AnswerFeedback(rating: Rating?, hasFailed: Boolean, onRate: ((Feedback) -> Unit)?) {
    val reasons = mapOf(
        RatingReason.NotUnderstood to R.string.assistant_feedback_reason_not_understood,
        RatingReason.WrongInformation to R.string.assistant_feedback_reason_wrong_information,
        RatingReason.UnrequestedAction to R.string.assistant_feedback_reason_unrequested_action,
        RatingReason.Other to R.string.assistant_feedback_reason_other,
    )
    MfpChatFeedback(
        helped = rating?.let { it == Rating.Helped },
        labels = MfpChatFeedbackLabels(
            group = stringResource(R.string.assistant_feedback_group_label),
            helped = stringResource(R.string.assistant_feedback_helped),
            notHelped = stringResource(R.string.assistant_feedback_not_helped),
            thanks = stringResource(R.string.assistant_feedback_thanks),
            reasonTitle = stringResource(R.string.assistant_feedback_reason_title),
            share = stringResource(R.string.assistant_feedback_share),
            send = stringResource(R.string.assistant_feedback_send),
        ),
        reasons = reasons.values.map { stringResource(it) },
        enabled = onRate != null,
        failure = if (hasFailed) stringResource(R.string.assistant_error_failed) else null,
        onRate = { helped -> onRate?.invoke(Feedback(helped?.let { if (it) Rating.Helped else Rating.NotHelped })) },
        onDetail = { reason, shares -> onRate?.invoke(Feedback(Rating.NotHelped, reason?.let { reasons.keys.elementAt(it) }, shares)) },
    )
}

@Composable
private fun Notice(part: MessagePart.Notice, onRetry: (() -> Unit)?) {
    val (title, body) = noticeText(part)
    // A request of the menu that did not fit: the menu itself was made (RN-IA-CARDAPIO-003).
    if (part.kind == NoticeKind.Safety || part.messageKey == "assistant.menu.notApplied") {
        MfpBanner(title, tone = MfpTone.Warning)
        return
    }
    MfpChatBubble(MfpChatFrom.Error, announce = true) {
        if (body == null) MfpChatText(title, plain = true)
        else {
            Text(title, style = LocalTextStyle.current.copy(fontSize = 15.sp, lineHeight = 21.75.sp, fontWeight = FontWeight.Bold))
            MfpChatText(body, Modifier.padding(top = 8.dp), plain = true)
        }
        if (onRetry != null) RetryButton(onRetry, Modifier.padding(top = 8.dp))
    }
}

@Composable
private fun RetryButton(onRetry: () -> Unit, modifier: Modifier = Modifier) {
    MfpButton(stringResource(R.string.assistant_retry), onRetry, modifier.mfpTightTouch(), style = MfpButtonStyle.Outline, size = MfpButtonSize.Small)
}
