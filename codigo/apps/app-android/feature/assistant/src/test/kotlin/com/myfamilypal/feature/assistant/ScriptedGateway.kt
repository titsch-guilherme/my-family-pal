package com.myfamilypal.feature.assistant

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
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.Resolution
import com.myfamilypal.feature.assistant.domain.SharedInvite
import com.myfamilypal.feature.assistant.domain.UndoResult
import com.myfamilypal.feature.assistant.fake.PrototypeConversations
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.channels.Channel

/** The service under the control of the test: each answer says only what the test makes it say, when it says so. */
class ScriptedGateway(var start: MfpResult<AssistantStart> = MfpResult.Success(PrototypeConversations.start("inicio"))) : AssistantGateway {
    class Asked(val request: AssistantRequest, val conversationId: String?) {
        internal val line = Channel<AnswerEvent>(Channel.UNLIMITED)
        internal var end: MfpResult<Unit> = MfpResult.Success(Unit)

        fun says(vararg events: AnswerEvent) = events.forEach { line.trySend(it) }

        /** The answer is over: well, or because the connection fell or the request was refused. */
        fun ends(error: MfpError? = null) {
            if (error != null) end = MfpResult.Failure(error)
            line.close()
        }
    }

    val asked = mutableListOf<Asked>()

    /** Holds the photo on its way: what it completes with is the failure of the upload, or `null`. */
    var upload: CompletableDeferred<MfpResult.Failure?>? = null
    val stopped = mutableListOf<Pair<String, String>>()
    var starts = 0
    var reads = 0
    var stored: MfpResult<Conversation> = MfpResult.Failure(MfpError.Network())

    override suspend fun start(): MfpResult<AssistantStart> {
        starts++
        return start
    }

    override suspend fun conversation(conversationId: String): MfpResult<Conversation> {
        reads++
        return stored
    }

    override suspend fun send(request: AssistantRequest, conversationId: String?, onAsked: () -> Unit, onEvent: suspend (AnswerEvent) -> Unit): MfpResult<Unit> {
        val call = Asked(request, conversationId).also { asked += it }
        if (request.photo != null) upload?.await()?.let { return it }
        onAsked()
        for (event in call.line) onEvent(event)
        return call.end
    }

    val decided = mutableListOf<Pair<String, Decision>>()

    /** What the next touch on a card becomes, when the test says so. */
    var resolution = CompletableDeferred<MfpResult<Resolution>>()

    override suspend fun decide(pendingActionId: String, decision: Decision): MfpResult<Resolution> {
        decided += pendingActionId to decision
        return resolution.await()
    }

    val undone = mutableListOf<String>()

    /** What the next touch on "Desfazer" becomes, when the test says so. */
    var undo = CompletableDeferred<MfpResult<UndoResult>>()

    override suspend fun undo(actionId: String): MfpResult<UndoResult> {
        undone += actionId
        return undo.await()
    }

    /** What the phone told of each request to the workout. */
    val reported = mutableListOf<List<Any>>()

    /** As of a service that does not know it, when it is a failure. */
    var report: MfpResult<Unit> = MfpResult.Success(Unit)

    override suspend fun reportAction(conversationId: String, messageId: String, action: MessagePart.SessionAction.Action, told: MessagePart.SessionAction.Told): MfpResult<Unit> {
        reported += listOf(conversationId, messageId, action, told)
        return report
    }

    val rated = mutableListOf<Pair<String, Feedback>>()

    /** One answer for each rating, held until the test completes it; without one, it is taken. */
    val ratings = ArrayDeque<CompletableDeferred<MfpResult<Unit>>>()

    override suspend fun rate(conversationId: String, messageId: String, feedback: Feedback): MfpResult<Unit> {
        rated += messageId to feedback
        return ratings.removeFirstOrNull()?.await() ?: MfpResult.Success(Unit)
    }

    var listed: MfpResult<List<ConversationSummary>> = MfpResult.Success(emptyList())
    var acted: MfpResult<List<AssistantAction>> = MfpResult.Success(emptyList())

    /** `null` is "Apagar todas as conversas". */
    val deleted = mutableListOf<String?>()
    var deletion: MfpResult<Unit> = MfpResult.Success(Unit)

    override suspend fun conversations() = listed

    override suspend fun actions() = acted

    override suspend fun deleteConversation(conversationId: String): MfpResult<Unit> {
        deleted += conversationId
        return deletion
    }

    override suspend fun deleteAllConversations(): MfpResult<Unit> {
        deleted += null
        return deletion
    }

    /** One answer for each time the link is read. */
    val invites = ArrayDeque<MfpResult<SharedInvite>>()
    val invitesRead = mutableListOf<String>()

    override suspend fun invite(inviteId: String): MfpResult<SharedInvite> {
        invitesRead += inviteId
        return invites.removeFirst()
    }

    override suspend fun stop(conversationId: String, messageId: String): MfpResult<Unit> {
        stopped += conversationId to messageId
        return MfpResult.Success(Unit)
    }
}
