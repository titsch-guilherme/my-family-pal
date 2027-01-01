package com.myfamilypal.core.networking

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.contracts.ApiPaths
import com.myfamilypal.core.contracts.FamilyContracts
import com.myfamilypal.core.contracts.MfpHeaders
import com.myfamilypal.core.testing.FakeSessionProvider
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.MockRequestHandleScope
import io.ktor.client.engine.mock.respond
import io.ktor.client.request.HttpRequestData
import io.ktor.client.request.HttpResponseData
import io.ktor.http.Headers
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.Serializable
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** The assistant may answer at an origin of its own, as in `dev`; the token goes to the two services and nowhere else. */
class ServiceOriginsTest {
    private val apart = AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true, agentBaseUrl = "https://agent.example.test")
    private val together = AppConfig(Environment.Prod, "https://my-family-pal.com", "test", debug = false)
    private val sendMessage = ApiPaths.agentCommand(1, "SendMessage")

    private val session = FakeSessionProvider()
    private val requests = mutableListOf<HttpRequestData>()

    @Serializable
    private data class Ping(val ok: Boolean = true)

    private fun api(config: AppConfig, answer: MockRequestHandleScope.(HttpRequestData) -> HttpResponseData = { ok() }) = ApiClient(
        MfpHttpClient.create(
            config,
            session,
            MockEngine { request ->
                requests += request
                answer(request)
            },
            timeZone = { "America/Sao_Paulo" },
            pause = {},
        ),
    )

    private fun MockRequestHandleScope.ok() = respond("""{"ok":true}""", HttpStatusCode.OK, json())
    private fun json(type: String = "application/json"): Headers = headersOf(HttpHeaders.ContentType, type)

    private val urls get() = requests.map { it.url.toString() }
    private val tokens get() = requests.map { it.headers[HttpHeaders.Authorization] }

    @Test
    fun `only the assistant goes to the origin of the assistant, both with the token`() = runTest {
        val api = api(apart)
        api.query<Ping>(FamilyContracts.listFamilyMembersPath)
        api.query<Ping>(ApiPaths.agentQuery(1, "GetConversation"), mapOf("conversationId" to "c 1"))
        api.command<Ping, Ping>(ApiPaths.agentCommand(1, "StopResponse"), Ping(), key = "key-1")

        assertEquals(
            listOf(
                "https://dev.my-family-pal.com/api/family/v1/queries/ListFamilyMembers",
                "https://agent.example.test/agent/v1/queries/GetConversation?conversationId=c+1",
                "https://agent.example.test/agent/v1/commands/StopResponse",
            ),
            urls,
        )
        assertEquals(List(3) { "Bearer test-token" }, tokens)
    }

    @Test
    fun `the stream goes there too, with every header of the assistant`() = runTest {
        api(apart) { respond("data: {}\n\n", HttpStatusCode.OK, json("text/event-stream")) }.stream(sendMessage, mapOf("text" to "oi"), "key-1") { }

        val sent = requests.single()
        assertEquals("https://agent.example.test/agent/v1/commands/SendMessage", sent.url.toString())
        assertEquals("Bearer test-token", sent.headers[HttpHeaders.Authorization])
        assertEquals("key-1", sent.headers[MfpHeaders.IDEMPOTENCY_KEY])
        assertEquals("android", sent.headers[MfpHeaders.CLIENT_PLATFORM])
        assertEquals("America/Sao_Paulo", sent.headers[MfpHeaders.TIME_ZONE])
        assertNotNull(sent.headers[MfpHeaders.CORRELATION_ID])
        assertTrue(Traceparent.FORMAT.matches(sent.headers[MfpHeaders.TRACEPARENT].orEmpty()))
    }

    @Test
    fun `no other address gets the token, however alike it is`() = runTest {
        val api = api(apart)
        val others = listOf(
            "https://other.example.test/api/x",
            "https://dev.my-family-pal.com.example.test/api/x",
            "https://agent.example.test.evil.test/agent/v1/queries/GetAssistantStart",
            "https://sub.agent.example.test/agent/v1/queries/GetAssistantStart",
            "https://agent.example.test:8443/agent/v1/queries/GetAssistantStart",
            "http://dev.my-family-pal.com/api/x",
            "http://agent.example.test/agent/v1/queries/GetAssistantStart",
        )
        others.forEach { api.query<Ping>(it) }

        assertEquals(others, urls)
        assertEquals(List(others.size) { null }, tokens)
    }

    @Test
    fun `a redirect to another host does not take the token along`() = runTest {
        api(apart) { request ->
            if (request.url.host == "other.example.test") ok()
            else respond("", HttpStatusCode.Found, headersOf(HttpHeaders.Location, "https://other.example.test/landing"))
        }.query<Ping>(ApiPaths.agentQuery(1, "GetAssistantStart"))

        assertEquals("Bearer test-token", tokens.first())
        requests.drop(1).forEach {
            assertEquals("other.example.test", it.url.host)
            assertNull(it.headers[HttpHeaders.Authorization])
        }
    }

    @Test
    fun `a throttled message goes again to the same origin with the same key`() = runTest {
        api(apart) { if (requests.size == 1) respond("""{"message":"Too Many Requests"}""", HttpStatusCode.TooManyRequests, json()) else ok() }
            .command<Ping, Ping>(sendMessage, Ping(), key = "key-1")

        assertEquals(List(2) { "https://agent.example.test/agent/v1/commands/SendMessage" }, urls)
        assertEquals(List(2) { "key-1" }, requests.map { it.headers[MfpHeaders.IDEMPOTENCY_KEY] })
    }

    @Test
    fun `(RF-IDF-AUTH-012) C01 a blocked account ends the session from the assistant too`() = runTest {
        val result = api(apart) {
            respond("""{"title":"Blocked","code":"account-blocked"}""", HttpStatusCode.Forbidden, json("application/problem+json"))
        }.command<Ping, Ping>(sendMessage, Ping())

        assertTrue(result is MfpResult.Failure)
        assertTrue(session.blocked.value)
    }

    @Test
    fun `with one origin, as in prod, nothing moves`() = runTest {
        val api = api(together)
        api.query<Ping>(FamilyContracts.listFamilyMembersPath)
        api.query<Ping>(ApiPaths.agentQuery(1, "GetAssistantStart"))

        assertEquals(listOf("https://my-family-pal.com/api/family/v1/queries/ListFamilyMembers", "https://my-family-pal.com/agent/v1/queries/GetAssistantStart"), urls)
        assertEquals(List(2) { "Bearer test-token" }, tokens)
    }
}
