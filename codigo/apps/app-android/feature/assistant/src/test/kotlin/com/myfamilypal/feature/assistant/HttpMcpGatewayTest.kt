package com.myfamilypal.feature.assistant

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.testing.ContractSchemas
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.assistant.adapters.outbound.HttpMcpGateway
import com.myfamilypal.feature.assistant.domain.McpAccess
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.client.request.HttpRequestData
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.content.OutgoingContent
import io.ktor.http.headersOf
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import java.io.File
import java.time.Instant
import java.time.ZoneId
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

/** The HTTP adapter of "Conectar outra IA" against the contracts of `codigo/contratos/family` and the recorded answers of the example data. */
class HttpMcpGatewayTest {
    private val requests = mutableListOf<HttpRequestData>()
    private val answers = ArrayDeque<Pair<HttpStatusCode, String>>()
    private val gateway = HttpMcpGateway(
        ApiClient(
            MfpHttpClient.create(
                AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "1.0", debug = true),
                FakeSessionProvider(),
                MockEngine { request ->
                    requests += request
                    val (status, body) = answers.removeFirst()
                    respond(body, status, headersOf(HttpHeaders.ContentType, if (status == HttpStatusCode.OK) "application/json" else "application/problem+json"))
                },
            ),
        ),
        ReadYourWrites(),
    )

    private fun recorded(case: String): String {
        val data = File(ContractSchemas.root.parentFile.parentFile, "01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json")
        val family = Json.parseToJsonElement(data.readText()).jsonObject.getValue("respostas_de_outros_servicos").jsonObject.getValue("family").jsonObject
        return family.getValue("GetMyMcpAccess").jsonArray.first { it.jsonObject.getValue("caso").jsonPrimitive.content == case }.jsonObject.getValue("result").toString()
    }

    private suspend fun read(body: String): McpAccess {
        answers += HttpStatusCode.OK to body
        return assertIs<MfpResult.Success<McpAccess>>(gateway.access()).value
    }

    /** The app connected in the recorded answers. */
    private val connected = Json.parseToJsonElement(recorded("conectado")).jsonObject.getValue("clients").jsonArray.first().jsonObject.getValue("connectionId").jsonPrimitive.content

    private val accepted = HttpStatusCode.OK to """{"commandId":"c-1","status":"accepted","aggregateId":"u-1","versions":[{"aggregateId":"u-1","version":7}]}"""
    private fun refusal(status: HttpStatusCode, code: String) = status to """{"title":"No","status":${status.value},"code":"$code"}"""

    @Test
    fun `reads each recorded answer, and only the access of who was not granted`() = runTest {
        val asked = assertIs<McpAccess.Granted>(read(recorded("pedido")))
        assertEquals("https://my-family-pal.com/mcp", asked.serverUrl)
        assertEquals(listOf("Muse" to "agent.meta.ai"), asked.requests.map { it.name to it.site })
        assertEquals(Instant.parse("2026-12-09T12:38:00Z"), asked.requests.single().worksUntil)
        assertEquals(listOf("Claude" to Instant.parse("2026-12-08T12:40:00Z")), asked.clients.map { it.name to it.lastUsedAt })
        assertEquals(listOf(true, false, false), listOf("sem-cliente", "aviso", "aviso-novo").map { assertIs<McpAccess.Granted>(read(recorded(it))).notice.isAccepted })
        assertEquals(McpAccess.NotGranted, read(recorded("sem-acesso")))
        assertEquals(setOf("/api/family/v1/queries/GetMyMcpAccess"), requests.map { it.url.encodedPath }.toSet())
    }

    @Test
    fun `an answer out of the contract is a failure of the read`() = runTest {
        answers += HttpStatusCode.OK to """{"access":"granted"}"""
        assertIs<MfpResult.Failure>(gateway.access())
    }

    @Test
    fun `each command sends what its contract takes`() = runTest {
        val sent = mapOf<String, suspend () -> MfpResult<Unit>>(
            "AcceptMcpNotice" to { gateway.acceptNotice(2) }, "WithdrawMcpNotice" to { gateway.withdrawNotice() }, "AllowMcpClient" to { gateway.allow("m1") },
            "RefuseMcpClient" to { gateway.refuse("m1") }, "DisconnectMcpClient" to { gateway.disconnect("m1") },
        )
        for ((name, send) in sent) {
            answers += accepted
            assertIs<MfpResult.Success<Unit>>(send(), name)
            val body = Json.parseToJsonElement((requests.last().body as OutgoingContent.ByteArrayContent).bytes().decodeToString())
            assertEquals("/api/family/v1/commands/$name", requests.last().url.encodedPath)
            assertEquals(emptyList(), ContractSchemas.commandErrors("family", name, body), name)
            if (name == "AcceptMcpNotice") assertEquals(ZoneId.systemDefault().id, body.jsonObject.getValue("timeZone").jsonPrimitive.content)
        }
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 the read after a command waits for its version`() = runTest {
        answers += accepted
        gateway.allow("m9")
        answers += refusal(HttpStatusCode.Conflict, "projection-behind")
        read(recorded("conectado"))
        read(recorded("conectado"))
        assertEquals(listOf("7", "7", null), requests.drop(1).map { it.url.parameters["minVersion"] })
    }

    @Test
    fun `what is already gone is refused or disconnected, and any other refusal is a failure`() = runTest {
        answers += refusal(HttpStatusCode.NotFound, "mcp-request-not-found")
        answers += HttpStatusCode.OK to recorded("conectado")
        assertIs<MfpResult.Success<Unit>>(gateway.refuse("m9"))
        answers += refusal(HttpStatusCode.NotFound, "mcp-client-not-found")
        assertIs<MfpResult.Success<Unit>>(gateway.disconnect("m1"))
        answers += refusal(HttpStatusCode.NotFound, "mcp-request-not-found")
        assertIs<MfpError.NotFound>(assertIs<MfpResult.Failure>(gateway.allow("m9")).error)
    }

    @Test
    fun `(RF-IA-MCP-010) C05 Recusar - a request allowed meanwhile on another device is not said to be refused`() = runTest {
        val gone = refusal(HttpStatusCode.NotFound, "mcp-request-not-found")
        answers += gone
        answers += HttpStatusCode.OK to recorded("conectado")
        assertIs<MfpResult.Failure>(gateway.refuse(connected), "it is connected, with access")
        answers += gone
        answers += HttpStatusCode.InternalServerError to """{"title":"No","status":500,"code":"internal"}"""
        repeat(5) { answers += answers.last() }
        assertIs<MfpResult.Failure>(gateway.refuse("m9"), "nobody knows whether it has access")
        answers.clear()
        answers += gone
        answers += HttpStatusCode.OK to recorded("sem-acesso")
        assertIs<MfpResult.Success<Unit>>(gateway.refuse("m9"))
    }
}
