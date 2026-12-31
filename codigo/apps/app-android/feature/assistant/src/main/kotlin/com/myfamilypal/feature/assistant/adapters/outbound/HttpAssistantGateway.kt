package com.myfamilypal.feature.assistant.adapters.outbound

import com.myfamilypal.core.common.IdGenerator
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.RandomUuidGenerator
import com.myfamilypal.core.common.map
import com.myfamilypal.core.contracts.ApiPaths
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.stream
import com.myfamilypal.feature.assistant.domain.AnswerEvent
import com.myfamilypal.feature.assistant.domain.AssistantGateway
import com.myfamilypal.feature.assistant.domain.AssistantRequest
import com.myfamilypal.feature.assistant.domain.AssistantStart
import com.myfamilypal.feature.assistant.domain.Conversation
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put
import javax.inject.Inject

/** HTTP adapter of [AssistantGateway]: the api-agente service (`codigo/contratos/agent`, `/agent/v1`). */
class HttpAssistantGateway(
    private val api: ApiClient,
    private val ids: IdGenerator = RandomUuidGenerator,
) : AssistantGateway {
    @Inject constructor(api: ApiClient) : this(api, RandomUuidGenerator)

    override suspend fun start(): MfpResult<AssistantStart> = read("GetAssistantStart") { it.toAssistantStart() }

    override suspend fun conversation(conversationId: String): MfpResult<Conversation> =
        read("GetConversation", mapOf("conversationId" to conversationId)) { it.toConversation() }

    override suspend fun send(request: AssistantRequest, conversationId: String?, onEvent: suspend (AnswerEvent) -> Unit): MfpResult<Unit> {
        val body = buildJsonObject {
            conversationId?.let { put("conversationId", it) }
            put("clientMessageId", request.clientMessageId)
            put("text", request.text)
            request.suggestionId?.let { put("suggestionId", it) }
            put("locale", request.locale)
            put("inputMode", "text")
        }
        return api.stream(ApiPaths.agentCommand(1, "SendMessage"), body, request.clientMessageId) { data ->
            answerEventOf(data)?.let { onEvent(it) }
        }
    }

    override suspend fun stop(conversationId: String, messageId: String): MfpResult<Unit> {
        val body = buildJsonObject {
            put("conversationId", conversationId)
            put("messageId", messageId)
        }
        return api.command<JsonObject, JsonObject>(ApiPaths.agentCommand(1, "StopResponse"), body, ids.newId()).map { }
    }

    /** An answer out of the contract is a failure of the read, never a crash of the screen. */
    private suspend fun <T> read(name: String, params: Map<String, String> = emptyMap(), parse: (JsonObject) -> T): MfpResult<T> =
        when (val answer = api.query<JsonObject>(ApiPaths.agentQuery(1, name), params)) {
            is MfpResult.Failure -> answer
            is MfpResult.Success -> runCatching { parse(answer.value) }.fold({ MfpResult.Success(it) }, { MfpResult.Failure(MfpError.Unknown(it)) })
        }
}
