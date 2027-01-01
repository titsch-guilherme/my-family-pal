package com.myfamilypal.feature.assistant.application

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.assistant.domain.AnswerEvent
import com.myfamilypal.feature.assistant.domain.AssistantGateway
import com.myfamilypal.feature.assistant.domain.AssistantRequest
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.Decision
import com.myfamilypal.feature.assistant.domain.Feedback
import com.myfamilypal.feature.assistant.domain.MessageState
import com.myfamilypal.feature.assistant.domain.Rating
import com.myfamilypal.feature.assistant.domain.WorkoutDone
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
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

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

        /** Only the photo is on its way: the service has not heard of the request. */
        var isUploading = request.photo != null
    }

    /** The ratings of an answer still on their way, and the last one the service took. */
    private class Rated(var taken: Rating?) {
        var onTheWay = 0
    }

    private val state = MutableStateFlow(initial)
    val conversation: StateFlow<Conversation> = state.asStateFlow()

    /** The answer arriving now. Whatever comes from an older one is ignored. */
    private var live: Call? = null

    /** Stopped before the service said which answer it is: heard only until then, to stop it there too. */
    private var stopping: Call? = null

    /** One rating at a time, in the order of the touches: the last one is what counts. */
    private val rating = Mutex()
    private val unrated = mutableMapOf<String, Rated>()

    /** Ignored while an answer arrives (RF-IA-CONVERSA-011). */
    fun ask(request: AssistantRequest) {
        if (state.value.isBusy) return
        val call = Call(request, state.value.conversationId)
        live = call
        state.value = state.value.asked(request.clientMessageId, request.text, request.choice, request.photo, request.isDictated)
        call.job = scope.launch { listen(call) }
    }

    private suspend fun listen(call: Call) {
        var answered = false
        val result = gateway.send(call.request, call.conversationId, onAsked = { call.isUploading = false }) { event ->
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
        val isLast = state.value.messages.lastOrNull { !it.isWorkoutSaved }?.messageId == Conversation.cutId(call.request.clientMessageId)
        if (live == null && isLast) state.value = state.value.copy(conversationId = event.conversationId)
        gateway.stop(event.conversationId, event.messageId)
        currentCoroutineContext().cancel()
        currentCoroutineContext().ensureActive()
    }

    /** Stops where it is. What had already started on the service ends there, and shows when it is read again. */
    fun stop() {
        val now = state.value
        if (!now.isAnswering) return
        // Nothing was asked yet: the message stays, to be sent again.
        live?.takeIf { it.isUploading }?.let {
            hangUp()
            state.value = now.notSent(it.request.clientMessageId)
            return
        }
        val answer = now.answerInProgress
        if (answer != null) hangUp() else {
            stopping = live
            live = null
        }
        state.value = now.cut()
        val conversationId = now.conversationId
        if (answer != null && conversationId != null) scope.launch { gateway.stop(conversationId, answer.messageId) }
    }

    /** The touch on a card. A second one is ignored while the first is on its way (RF-IA-LIMITES-005). */
    fun decide(pendingActionId: String, decision: Decision) {
        val now = state.value
        if (now.isBusy) return
        state.value = now.copy(deciding = pendingActionId)
        scope.launch {
            val resolution = (gateway.decide(pendingActionId, decision) as? MfpResult.Success)?.value
            // "Nova conversa" may have been touched meanwhile.
            if (state.value.conversationId == now.conversationId && state.value.deciding == pendingActionId) state.value = state.value.decided(resolution)
        }
    }

    /** The touch on "Desfazer" (RF-IA-CONVERSA-005). */
    fun undo(actionId: String) {
        val now = state.value
        if (now.isBusy) return
        state.value = now.undoing(actionId)
        scope.launch {
            val result = (gateway.undo(actionId) as? MfpResult.Success)?.value
            if (state.value.conversationId == now.conversationId && state.value.undoing == actionId) state.value = state.value.undone(result)
        }
    }

    /** What the person says of an answer (RF-IA-CONVERSA-017). It shows right away, and goes back when it does not arrive. */
    fun rate(messageId: String, feedback: Feedback) {
        val now = state.value
        val conversationId = now.conversationId ?: return
        val waiting = unrated.getOrPut(messageId) { Rated(now.messages.find { it.messageId == messageId }?.rating) }
        waiting.onTheWay++
        state.value = now.rated(messageId, feedback.rating)
        scope.launch {
            val hasArrived = rating.withLock { gateway.rate(conversationId, messageId, feedback) is MfpResult.Success }
            if (hasArrived) waiting.taken = feedback.rating
            // A newer touch is on its way: it is the one that counts.
            if (--waiting.onTheWay > 0) return@launch
            unrated -= messageId
            if (!hasArrived && state.value.conversationId == conversationId) state.value = state.value.rated(messageId, waiting.taken).copy(notRated = messageId)
        }
    }

    /** Reads the conversation from the service: what was really done (RF-IA-CONVERSA-013). The error is of who asks. */
    suspend fun reload(): MfpError? {
        val conversationId = state.value.conversationId
        if (conversationId == null || live != null || state.value.isChanging) return null
        val result = gateway.conversation(conversationId)
        // Something newer than what was read began meanwhile.
        if (live != null || state.value.isChanging || state.value.conversationId != conversationId) return null
        when (result) {
            is MfpResult.Success -> state.value = state.value.readAgain(result.value)
            is MfpResult.Failure -> if (result.error.isConversationGone) state.value = state.value.gone() else return result.error
        }
        return null
    }

    /** The workout was saved on the panel: the conversation says so. */
    fun workoutSaved(summary: WorkoutDone) {
        state.value = state.value.workoutSaved(summary)
    }

    fun workoutSent(sessionId: String) {
        state.value = state.value.workoutSent(sessionId)
    }

    /** Goes on with a conversation of the history, as the service keeps it (RF-IA-CONVERSA-009). */
    fun resume(stored: Conversation) {
        hangUp()
        // Its last answer may still be being written: it is read again until it ends.
        state.value = if (stored.messages.any { it.state == MessageState.Streaming }) stored.cut() else stored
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
