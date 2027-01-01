package com.myfamilypal.feature.assistant.adapters.outbound

import com.myfamilypal.core.common.IdGenerator
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.RandomUuidGenerator
import com.myfamilypal.core.common.map
import com.myfamilypal.core.contracts.ApiPaths
import com.myfamilypal.core.contracts.FamilyContracts
import com.myfamilypal.core.contracts.InviteShareLinkDto
import com.myfamilypal.core.contracts.MyContextDto
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.SignedUploads
import com.myfamilypal.core.networking.stream
import com.myfamilypal.feature.assistant.domain.AnswerEvent
import com.myfamilypal.feature.assistant.domain.AssistantGateway
import com.myfamilypal.feature.assistant.domain.AssistantRequest
import com.myfamilypal.feature.assistant.domain.AssistantStart
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.Decision
import com.myfamilypal.feature.assistant.domain.Photo
import com.myfamilypal.feature.assistant.domain.Resolution
import com.myfamilypal.feature.assistant.domain.SENT_PHOTO_TYPE
import com.myfamilypal.feature.assistant.domain.SessionContext
import com.myfamilypal.feature.assistant.domain.SharedInvite
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.put
import kotlinx.serialization.json.putJsonObject
import javax.inject.Inject

/** HTTP adapter of [AssistantGateway]: the api-agente service (`codigo/contratos/agent`, `/agent/v1`). */
class HttpAssistantGateway(
    private val api: ApiClient,
    private val uploads: SignedUploads,
    private val ids: IdGenerator = RandomUuidGenerator,
) : AssistantGateway {
    @Inject constructor(api: ApiClient, uploads: SignedUploads) : this(api, uploads, RandomUuidGenerator)

    override suspend fun start(): MfpResult<AssistantStart> = read("GetAssistantStart") { it.toAssistantStart() }

    override suspend fun conversation(conversationId: String): MfpResult<Conversation> =
        read("GetConversation", mapOf("conversationId" to conversationId)) { it.toConversation() }

    override suspend fun send(request: AssistantRequest, conversationId: String?, onAsked: () -> Unit, onEvent: suspend (AnswerEvent) -> Unit): MfpResult<Unit> {
        val attachmentId = when (val sent = request.photo?.let { upload(it) }) {
            null -> null
            is MfpResult.Failure -> return sent
            is MfpResult.Success -> sent.value
        }
        onAsked()
        val body = buildJsonObject {
            conversationId?.let { put("conversationId", it) }
            put("clientMessageId", request.clientMessageId)
            if (request.text.isNotEmpty()) put("text", request.text)
            attachmentId?.let { put("attachmentId", it) }
            request.suggestionId?.let { put("suggestionId", it) }
            request.choice?.let {
                putJsonObject("choice") {
                    put("choiceId", it.choiceId)
                    put("optionId", it.optionId)
                }
            }
            put("locale", request.locale)
            put("inputMode", if (request.isDictated) "voice" else "text")
            request.sessionContext?.let { put("sessionContext", it.toJson()) }
        }
        return api.stream(ApiPaths.agentCommand(1, "SendMessage"), body, request.clientMessageId) { data ->
            answerEventOf(data)?.let { onEvent(it) }
        }
    }

    /** The photo goes straight to the store, where it stays only until it is read (ADR-0055). */
    private suspend fun upload(photo: Photo): MfpResult<String> {
        val body = buildJsonObject {
            put("contentType", SENT_PHOTO_TYPE)
            put("sizeBytes", photo.jpeg.size)
        }
        val place = command("CreateAttachmentUpload", body) { it.text("attachmentId") to it.text("uploadUrl") }
        val (attachmentId, url) = when (place) {
            is MfpResult.Failure -> return place
            is MfpResult.Success -> place.value
        }
        return uploads.put(url, SENT_PHOTO_TYPE, photo.jpeg).map { attachmentId }
    }

    override suspend fun decide(pendingActionId: String, decision: Decision): MfpResult<Resolution> {
        val body = buildJsonObject {
            put("pendingActionId", pendingActionId)
            put("decision", if (decision == Decision.Confirm) "confirm" else "reject")
        }
        return command("ResolvePendingAction", body) { it.toResolution() }
    }

    override suspend fun invite(inviteId: String): MfpResult<SharedInvite> {
        val context = when (val answer = api.query<MyContextDto>(FamilyContracts.getMyContextPath)) {
            is MfpResult.Failure -> return answer
            is MfpResult.Success -> answer.value
        }
        val family = context.family ?: return MfpResult.Failure(MfpError.NotFound())
        return api.query<InviteShareLinkDto>(FamilyContracts.getInviteShareLinkPath, mapOf("familyId" to family.familyId, "inviteId" to inviteId))
            .map { SharedInvite(it.url, inviterName = context.displayName.trim().substringBefore(' '), familyName = family.name) }
    }

    override suspend fun stop(conversationId: String, messageId: String): MfpResult<Unit> {
        val body = buildJsonObject {
            put("conversationId", conversationId)
            put("messageId", messageId)
        }
        return api.command<JsonObject, JsonObject>(ApiPaths.agentCommand(1, "StopResponse"), body, ids.newId()).map { }
    }

    /** What a command answers comes in the `result` of its acceptance, as in every service. */
    private suspend fun <T> command(name: String, body: JsonObject, parse: (JsonObject) -> T): MfpResult<T> =
        parsed(api.command<JsonObject, JsonObject>(ApiPaths.agentCommand(1, name), body, ids.newId())) { parse(it.getValue("result").jsonObject) }

    private suspend fun <T> read(name: String, params: Map<String, String> = emptyMap(), parse: (JsonObject) -> T): MfpResult<T> =
        parsed(api.query<JsonObject>(ApiPaths.agentQuery(1, name), params), parse)

    /** An answer out of the contract is a failure of the request, never a crash of the screen. */
    private fun <T> parsed(answer: MfpResult<JsonObject>, parse: (JsonObject) -> T): MfpResult<T> = when (answer) {
        is MfpResult.Failure -> answer
        is MfpResult.Success -> runCatching { parse(answer.value) }.fold({ MfpResult.Success(it) }, { MfpResult.Failure(MfpError.Unknown(it)) })
    }
}

private fun SessionContext.toJson() = buildJsonObject {
    put("sessionId", sessionId)
    put("revision", revision)
    put("workoutName", workoutName)
    target?.let {
        putJsonObject("target") {
            put("memberId", it.memberId)
            put("displayName", it.name)
        }
    }
    put("exerciseIndex", exerciseIndex)
    put("exerciseCount", exerciseCount)
    put("exerciseId", exerciseId)
    put("exerciseName", exerciseName)
    put("setIndex", setIndex)
    put("setCount", setCount)
    suggestedWeightKg?.let { put("suggestedWeightKg", it) }
    suggestedReps?.let { put("suggestedReps", it) }
    put("remainingSets", remainingSets)
    put("remainingExercises", remainingExercises)
    put("startedAt", startedAt.toString())
}
