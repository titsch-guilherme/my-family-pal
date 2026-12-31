package com.myfamilypal.feature.assistant.application

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.assistant.domain.AnswerEvent
import com.myfamilypal.feature.assistant.domain.AssistantGateway
import com.myfamilypal.feature.assistant.domain.AssistantRequest
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.isConversationGone
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.cancel
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

/**
 * One conversation on the screen: sends one request at a time and keeps what the person sees up to date. [scope] runs on
 * one thread (the main one), which is what keeps the steps below in order.
 */
class Talk(
    private val gateway: AssistantGateway,
    private val scope: CoroutineScope,
    initial: Conversation = Conversation(),
) {
    private class Call(val request: AssistantRequest, val conversationId: String?) {
        var job: Job? = null
    }

    private val state = MutableStateFlow(initial)
    val conversation: StateFlow<Conversation> = state.asStateFlow()

    /** The answer arriving now. Whatever comes from an older one is ignored. */
    private var live: Call? = null

    /** Stopped before the service said which answer it is: heard only until then, to stop it there too. */
    private var stopping: Call? = null

    /** Ignored while an answer arrives (RF-IA-CONVERSA-011). */
    fun ask(request: AssistantRequest) {
        if (state.value.isAnswering) return
        val call = Call(request, state.value.conversationId)
        live = call
        state.value = state.value.asked(request.clientMessageId, request.text)
        call.job = scope.launch { listen(call) }
    }

    private suspend fun listen(call: Call) {
        var answered = false
        val result = gateway.send(call.request, call.conversationId) { event ->
            if (stopping === call && event is AnswerEvent.Started) stopLate(call, event)
            if (live === call) {
                answered = true
                state.value = state.value.received(event)
            }
        }
        if (stopping === call) stopping = null
        if (live !== call) return
        live = null
        val now = state.value
        state.value = when {
            answered -> if (now.isAnswering) now.cut() else now
            // With no event at all, the request can be sent again: the service answers the same id only once.
            (result as? MfpResult.Failure)?.error?.isConversationGone != true -> now.notSent(call.request.clientMessageId)
            // Refused even as a new conversation: the service had it before, and will never answer it again.
            call.conversationId == null -> now.forgotten(call.request.clientMessageId)
            else -> now.notSent(call.request.clientMessageId).gone()
        }
    }

    private suspend fun stopLate(call: Call, event: AnswerEvent.Started) {
        stopping = null
        // Nothing else was asked meanwhile: what the service did in a new conversation can then be read.
        val isLast = state.value.messages.lastOrNull()?.messageId == Conversation.cutId(call.request.clientMessageId)
        if (live == null && isLast) state.value = state.value.copy(conversationId = event.conversationId)
        gateway.stop(event.conversationId, event.messageId)
        currentCoroutineContext().cancel()
        currentCoroutineContext().ensureActive()
    }

    /** Stops where it is. What had already started on the service ends there, and shows when it is read again. */
    fun stop() {
        val now = state.value
        if (!now.isAnswering) return
        val answer = now.answerInProgress
        if (answer != null) hangUp() else {
            stopping = live
            live = null
        }
        state.value = now.cut()
        val conversationId = now.conversationId
        if (answer != null && conversationId != null) scope.launch { gateway.stop(conversationId, answer.messageId) }
    }

    /** Reads the conversation from the service: what was really done (RF-IA-CONVERSA-013). The error is of who asks. */
    suspend fun reload(): MfpError? {
        val conversationId = state.value.conversationId
        if (conversationId == null || live != null) return null
        val result = gateway.conversation(conversationId)
        // Something newer than what was read began meanwhile.
        if (live != null || state.value.conversationId != conversationId) return null
        when (result) {
            is MfpResult.Success -> state.value = state.value.readAgain(result.value)
            is MfpResult.Failure -> if (result.error.isConversationGone) state.value = state.value.gone() else return result.error
        }
        return null
    }

    /** Empty again. An answer still being written ends on the service, out of sight. */
    fun restart() {
        hangUp()
        state.value = Conversation()
    }

    private fun hangUp() {
        live?.job?.cancel()
        live = null
    }
}
