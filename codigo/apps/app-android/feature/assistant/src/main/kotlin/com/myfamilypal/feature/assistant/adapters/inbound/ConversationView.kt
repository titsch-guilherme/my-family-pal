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
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonSize
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpChatBubble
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
import com.myfamilypal.feature.assistant.domain.ActionDomain
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.Message
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.MessageState
import com.myfamilypal.feature.assistant.domain.NoticeKind
import com.myfamilypal.feature.assistant.domain.Role
import com.myfamilypal.feature.assistant.domain.ToolState
import kotlinx.coroutines.flow.collectLatest

private val HEALTH: ImageVector by lazy { mfpStrokeIcon("Health", MfpNavGlyphs.HEALTH) }
private val FOOD: ImageVector by lazy { mfpStrokeIcon("Food", MfpNavGlyphs.FOOD) }
private val FAMILY: ImageVector by lazy { mfpStrokeIcon("Family", MfpNavGlyphs.FAMILY) }

/** What stands on its own in the conversation: text and result cards share a bubble, the rest goes between bubbles. */
internal sealed interface Block {
    data class Bubble(val parts: List<MessagePart>, val isLast: Boolean) : Block
    data class Status(val key: String) : Block
    data class Notice(val part: MessagePart.Notice) : Block
}

internal fun blocksOf(message: Message): List<Block> {
    val blocks = mutableListOf<Block>()
    var inside = mutableListOf<MessagePart>()
    fun close() {
        if (inside.isNotEmpty()) blocks += Block.Bubble(inside, isLast = false)
        inside = mutableListOf()
    }
    for (part in message.parts) when (part) {
        is MessagePart.Text -> if (part.text.isNotEmpty()) inside += part
        is MessagePart.ResultCard -> inside += part
        is MessagePart.ToolStatus -> if (part.state == ToolState.Running) {
            close()
            blocks += Block.Status(part.statusKey)
        }
        is MessagePart.Notice -> {
            close()
            blocks += Block.Notice(part)
        }
        MessagePart.Unknown -> Unit
    }
    // An answer cut before it said anything still shows that it was cut.
    if (inside.isNotEmpty() || message.state == MessageState.Interrupted) blocks += Block.Bubble(inside, isLast = true)
    return blocks
}

/**
 * The messages of one conversation. Everything that is not text of the assistant is drawn by the app from typed parts
 * (ADR-0056). [onRetry] is `null` while nothing can be sent.
 */
@Composable
internal fun ConversationView(
    conversation: Conversation,
    contentPadding: PaddingValues,
    onRetry: ((Message) -> Unit)?,
    onOpen: (MfpRoute) -> Unit,
    banner: (@Composable () -> Unit)?,
    list: LazyListState = rememberLazyListState(),
) {
    val shown = remember(conversation.messages) { conversation.messages.map { it to blocksOf(it) }.filter { it.second.isNotEmpty() } }
    // An answer seen arriving is read aloud when it ends. What was already there when the screen opened is not.
    var arriving by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(conversation.answerInProgress?.messageId) { conversation.answerInProgress?.let { arriving = it.messageId } }
    FollowTheEnd(list, conversation.messages.lastOrNull { it.role == Role.User }?.messageId)
    ScrollToTopOnReselect { list.animateScrollToItem(0) }
    LazyColumn(Modifier.fillMaxSize(), list, contentPadding, verticalArrangement = Arrangement.spacedBy(MfpChatGap)) {
        if (banner != null) item("banner") { Column(Modifier.padding(bottom = 4.dp)) { banner() } }
        items(shown, key = { (message) -> message.messageId }) { (message, blocks) ->
            Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(MfpChatGap)) {
                val retry = onRetry?.let { ask -> { ask(message) } }
                if (message.role == Role.User) UserMessage(message, retry)
                else AssistantMessage(message, blocks, announce = message.messageId == arriving && message.state != MessageState.Streaming, retry, onOpen)
            }
        }
        conversation.activity?.let { key -> item("activity") { MfpChatStatus(stringResource(statusText(key))) } }
    }
}

/**
 * A request just sent goes into view. The answer is followed only by who is reading its end, so the text never jumps
 * (RF-IA-CONVERSA-011).
 */
@Composable
private fun FollowTheEnd(list: LazyListState, lastRequest: String?) {
    var isFollowing by remember { mutableStateOf(true) }
    LaunchedEffect(list) {
        // Only scrolling back leaves the end: text that arrives meanwhile leaves it behind for a moment, too.
        snapshotFlow { list.isScrollInProgress }.collect { isScrolling ->
            if (!isScrolling) isFollowing = !list.canScrollForward || (isFollowing && !list.lastScrolledBackward)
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
    MfpChatBubble(MfpChatFrom.User, authorLabel = stringResource(R.string.assistant_said_you), meta = if (notSent) stringResource(R.string.assistant_not_sent) else null, announce = notSent) {
        // What the person wrote is shown as written: no Markdown.
        MfpChatText(message.text, plain = true)
    }
    if (notSent && onRetry != null) Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.End) { RetryButton(onRetry) }
}

@Composable
private fun AssistantMessage(message: Message, blocks: List<Block>, announce: Boolean, onRetry: (() -> Unit)?, onOpen: (MfpRoute) -> Unit) {
    for (block in blocks) when (block) {
        is Block.Status -> MfpChatStatus(stringResource(statusText(block.key)))
        // An answer that failed is asked again. The rest of a request done in part is said, not offered (RF-IA-CONVERSA-008).
        is Block.Notice -> Notice(block.part, onRetry.takeIf { block.part.retry && message.state == MessageState.Failed })
        is Block.Bubble -> MfpChatBubble(
            MfpChatFrom.Assistant,
            authorLabel = stringResource(R.string.assistant_said_assistant),
            meta = if (block.isLast && message.state == MessageState.Interrupted) stringResource(R.string.assistant_interrupted) else null,
            announce = announce,
        ) {
            block.parts.forEachIndexed { index, part ->
                val isEnd = block.isLast && index == block.parts.lastIndex
                when (part) {
                    is MessagePart.Text -> MfpChatText(part.text, Modifier.padding(top = if (index > 0) 8.dp else 0.dp), caret = isEnd && message.state == MessageState.Streaming)
                    is MessagePart.ResultCard -> ResultCard(part, Modifier.padding(top = 12.dp), onOpen)
                    else -> Unit
                }
            }
        }
    }
}

@Composable
private fun ResultCard(part: MessagePart.ResultCard, modifier: Modifier, onOpen: (MfpRoute) -> Unit) {
    val route = part.link?.let(::routeOf)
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
        actions = route?.let {
            {
                // A menu is a draft to look over before it is approved.
                val label = if (it == MfpRoute.Menu || it is MfpRoute.MenuWeek) R.string.assistant_card_review else R.string.assistant_card_open
                MfpButton(stringResource(label), { onOpen(it) }, Modifier.mfpTightTouch(), style = MfpButtonStyle.Text, size = MfpButtonSize.Small)
            }
        },
    )
}

@Composable
private fun Notice(part: MessagePart.Notice, onRetry: (() -> Unit)?) {
    val (title, body) = noticeText(part)
    if (part.kind == NoticeKind.Safety) {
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
