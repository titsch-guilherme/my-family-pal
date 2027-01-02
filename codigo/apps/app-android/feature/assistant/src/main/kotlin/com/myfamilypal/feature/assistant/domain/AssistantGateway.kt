package com.myfamilypal.feature.assistant.domain

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.code
import java.time.LocalDate

/** What the screen of the assistant needs to begin (QRY-GetAssistantStart). */
data class AssistantStart(
    val availability: Availability,
    /** Day the monthly limit comes back, with [Availability.LimitReached]. */
    val limitResetsOn: LocalDate? = null,
    /** Day the assistant comes back, with [Availability.Paused] for a time. */
    val pausedUntil: LocalDate? = null,
    val actingAs: ActingAs,
    /** Ids of the suggestions the role allows, in the order to show them (RN-IA-CONVERSA-007). */
    val suggestions: List<String> = emptyList(),
    /** Whether this person can send photos in this environment (RN-IA-CONVERSA-018). */
    val takesPhotos: Boolean = false,
) {
    /** The field is closed: what is asked now would only be refused. */
    val isBlocked: Boolean get() = availability == Availability.Paused || availability == Availability.LimitReached
}

enum class Availability { Available, LimitReached, Paused, Unavailable }

/** In whose name the assistant acts: always who is talking to it. */
data class ActingAs(val memberId: String, val displayName: String)

data class AssistantRequest(
    /** Empty only with a [photo]. */
    val text: String,
    /** Same id when sending again: the service answers the same request once. */
    val clientMessageId: String,
    /** `pt-BR` or `en-US`. */
    val locale: String,
    val suggestionId: String? = null,
    /** The button touched, when the text is the label of one. */
    val choice: Chosen? = null,
    val photo: Photo? = null,
    /** Some of the text was said, not typed. */
    val isDictated: Boolean = false,
    /** In the workout mode, what is on the panel. Never logged (ADR-0065). */
    val sessionContext: SessionContext? = null,
)

/** What the person sends of an invite, by the app they choose. */
data class SharedInvite(val url: String, val inviterName: String, val familyName: String)

/** Outbound port of the assistant: the api-agente service. */
interface AssistantGateway {
    /** Fails with [isNotInFamily] for who is in no family. */
    suspend fun start(): MfpResult<AssistantStart>

    /** Fails with [isConversationGone] when the service no longer keeps it. */
    suspend fun conversation(conversationId: String): MfpResult<Conversation>

    /**
     * Asks, and gives [onEvent] the answer as it arrives, in the context of the caller. Fails when the request is not
     * accepted or the connection falls. Cancelling it closes the connection, and the service goes on: [stop] stops it.
     * [onAsked]: the photo is up and the request goes out. Until then the service has heard nothing.
     */
    suspend fun send(request: AssistantRequest, conversationId: String?, onAsked: () -> Unit = {}, onEvent: suspend (AnswerEvent) -> Unit): MfpResult<Unit>

    /** The touch on a card, which may already be over: the answer says what became of it (RF-IA-LIMITES-005). */
    suspend fun decide(pendingActionId: String, decision: Decision): MfpResult<Resolution>

    /** "Desfazer" of a simple record (RF-IA-CONVERSA-005). */
    suspend fun undo(actionId: String): MfpResult<UndoResult>

    /** What this phone did not apply to the workout, or what was undone on it: only the phone knows (RN-IA-TREINO-007). */
    suspend fun reportAction(conversationId: String, messageId: String, action: MessagePart.SessionAction.Action, told: MessagePart.SessionAction.Told): MfpResult<Unit>

    suspend fun rate(conversationId: String, messageId: String, feedback: Feedback): MfpResult<Unit>

    /** The conversations of the person, from the last one used. */
    suspend fun conversations(): MfpResult<List<ConversationSummary>>

    suspend fun deleteConversation(conversationId: String): MfpResult<Unit>

    suspend fun deleteAllConversations(): MfpResult<Unit>

    /** What was done in the last 90 days, from the newest. */
    suspend fun actions(): MfpResult<List<AssistantAction>>

    /** The invite of [MessagePart.ShareInvite], read only at the touch: its link is in no conversation (RN-IA-CONVERSA-011). */
    suspend fun invite(inviteId: String): MfpResult<SharedInvite>

    suspend fun stop(conversationId: String, messageId: String): MfpResult<Unit>
}

/** The person has no family, or was removed from it: the assistant is not for them (RF-IA-CONVERSA-001). */
val MfpError.isNotInFamily: Boolean get() = code == "not-a-family-member"

/** The person deleted the conversation, here or on another device, or its 90 days are over. */
val MfpError.isConversationGone: Boolean get() = code == "conversation-not-found"
