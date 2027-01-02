package com.myfamilypal.feature.assistant.fake

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.assistant.domain.AnswerEvent
import com.myfamilypal.feature.assistant.domain.AssistantAction
import com.myfamilypal.feature.assistant.domain.AssistantGateway
import com.myfamilypal.feature.assistant.domain.AssistantRequest
import com.myfamilypal.feature.assistant.domain.AssistantStart
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.ConversationSummary
import com.myfamilypal.feature.assistant.domain.Decision
import com.myfamilypal.feature.assistant.domain.Feedback
import com.myfamilypal.feature.assistant.domain.Message
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.MessageState
import com.myfamilypal.feature.assistant.domain.Resolution
import com.myfamilypal.feature.assistant.domain.Role
import com.myfamilypal.feature.assistant.domain.SharedInvite
import com.myfamilypal.feature.assistant.domain.UndoResult
import kotlinx.coroutines.delay

/**
 * The assistant of the mock variant, the captures and the tests (ADR-0051), without a model: it answers any request with a
 * recorded text, arriving in parts. In dev and prod the port is bound by :app to the service.
 */
class FakeAssistantGateway(
    private val start: AssistantStart = PrototypeConversations.start("inicio"),
    private val stepMs: Long = 180,
    private val actions: List<AssistantAction> = PrototypeHistory.actions,
    conversations: List<ConversationSummary> = PrototypeHistory.conversations,
) : AssistantGateway {
    private val stored = PrototypeConversations.byState.values.mapNotNull { talk -> talk.conversationId?.let { it to talk } }.toMap().toMutableMap()
    private var answers = 0
    private val listed = conversations.toMutableList()

    override suspend fun start(): MfpResult<AssistantStart> = MfpResult.Success(start)

    override suspend fun conversation(conversationId: String): MfpResult<Conversation> =
        stored[conversationId]?.let { MfpResult.Success(it) } ?: MfpResult.Failure(MfpError.NotFound("conversation-not-found"))

    override suspend fun send(request: AssistantRequest, conversationId: String?, onAsked: () -> Unit, onEvent: suspend (AnswerEvent) -> Unit): MfpResult<Unit> {
        onAsked()
        val number = ++answers
        val id = conversationId ?: "conv-local-$number"
        val messageId = "answer-$number"
        val before = stored[id]?.messages.orEmpty()
        val question = Message(request.clientMessageId, Role.User, MessageState.Complete, listOfNotNull(MessagePart.Attachment.takeIf { request.photo != null }, MessagePart.Text(request.text)))
        fun keep(text: String, state: MessageState) {
            stored[id] = Conversation(id, before + question + Message(messageId, Role.Assistant, state, listOf(MessagePart.Text(text))))
        }
        keep("", MessageState.Interrupted)
        onEvent(AnswerEvent.Started(id, messageId))
        delay(stepMs)
        onEvent(AnswerEvent.ToolStarted(messageId, "assistant.status.reading"))
        delay(stepMs)
        onEvent(AnswerEvent.ToolFinished(messageId))
        var answer = ""
        for (delta in Regex("""\S+\s*""").findAll(ANSWER).map { it.value }) {
            delay(stepMs)
            answer += delta
            keep(answer, MessageState.Interrupted)
            onEvent(AnswerEvent.TextDelta(messageId, 0, delta))
        }
        keep(answer, MessageState.Complete)
        onEvent(AnswerEvent.Completed(messageId))
        return MfpResult.Success(Unit)
    }

    /** Any touch works, and shows when the conversation is read again. */
    override suspend fun decide(pendingActionId: String, decision: Decision): MfpResult<Resolution> {
        delay(stepMs)
        val resolution = if (decision == Decision.Confirm) Resolution.Done else Resolution.Rejected
        stored.replaceAll { _, talk -> talk.copy(deciding = pendingActionId).decided(resolution).copy(outdated = false) }
        return MfpResult.Success(resolution)
    }

    override suspend fun undo(actionId: String): MfpResult<UndoResult> {
        delay(stepMs)
        stored.replaceAll { _, talk -> talk.undoing(actionId).undone(UndoResult.Done) }
        return MfpResult.Success(UndoResult.Done)
    }

    override suspend fun reportAction(conversationId: String, messageId: String, action: MessagePart.SessionAction.Action, told: MessagePart.SessionAction.Told): MfpResult<Unit> {
        fun told(part: MessagePart) = if (part is MessagePart.SessionAction && part.action == action) part.copy(told = told) else part
        stored.computeIfPresent(conversationId) { _, talk -> talk.copy(messages = talk.messages.map { if (it.messageId == messageId) it.copy(parts = it.parts.map(::told)) else it }) }
        return MfpResult.Success(Unit)
    }

    override suspend fun rate(conversationId: String, messageId: String, feedback: Feedback): MfpResult<Unit> {
        stored.computeIfPresent(conversationId) { _, talk -> talk.rated(messageId, feedback.rating) }
        return MfpResult.Success(Unit)
    }

    override suspend fun conversations(): MfpResult<List<ConversationSummary>> = MfpResult.Success(listed.toList())

    override suspend fun actions(): MfpResult<List<AssistantAction>> = MfpResult.Success(actions)

    override suspend fun deleteConversation(conversationId: String): MfpResult<Unit> {
        listed.removeAll { it.conversationId == conversationId }
        stored -= conversationId
        return MfpResult.Success(Unit)
    }

    override suspend fun deleteAllConversations(): MfpResult<Unit> {
        listed.clear()
        stored.clear()
        return MfpResult.Success(Unit)
    }

    override suspend fun invite(inviteId: String): MfpResult<SharedInvite> = MfpResult.Success(SharedInvite("https://my-family-pal.com/i/$inviteId", "Guilherme", "Família Castro"))

    override suspend fun stop(conversationId: String, messageId: String): MfpResult<Unit> = MfpResult.Success(Unit)

    companion object {
        const val ANSWER = "Este é o assistente de teste do ambiente local. **Nada foi alterado.**"
    }
}
