package com.myfamilypal.core.networking

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.contracts.ApiPaths
import com.myfamilypal.core.contracts.MfpHeaders
import com.myfamilypal.core.testing.FakeSessionProvider
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.client.request.HttpRequestData
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import io.ktor.utils.io.ByteReadChannel
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

class EventStreamTest {
    private val path = ApiPaths.agentCommand(1, "SendMessage")
    private val requests = mutableListOf<HttpRequestData>()

    private fun client(body: String, status: HttpStatusCode = HttpStatusCode.OK, type: String = "text/event-stream; charset=utf-8") = ApiClient(
        MfpHttpClient.create(
            AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "1.0", debug = true),
            FakeSessionProvider(),
            MockEngine { request ->
                requests += request
                respond(ByteReadChannel(body), status, headersOf(HttpHeaders.ContentType, type))
            },
            timeZone = { "America/Sao_Paulo" },
        ),
    )

    private suspend fun read(api: ApiClient): Pair<MfpResult<Unit>, List<String>> {
        val events = mutableListOf<String>()
        return api.stream(path, mapOf("text" to "oi"), "key-1") { events += it } to events
    }

    @Test
    fun `gives the data of each event in order, and leaves out comments and an event cut in the middle`() = runTest {
        val (result, events) = read(client(": waiting\n\ndata: {\"n\":1}\n\nevent: x\ndata: a\ndata: b\n\ndata: {\"n\":2"))
        assertEquals(MfpResult.Success(Unit), result)
        assertEquals(listOf("{\"n\":1}", "a\nb"), events)
    }

    @Test
    fun `asks for a stream as the assistant service expects`() = runTest {
        read(client(""))
        val headers = requests.single().headers
        assertEquals("key-1", headers[MfpHeaders.IDEMPOTENCY_KEY])
        assertEquals("android", headers[MfpHeaders.CLIENT_PLATFORM])
        assertEquals("America/Sao_Paulo", headers[MfpHeaders.TIME_ZONE])
        assertEquals("Bearer test-token", headers[HttpHeaders.Authorization])
        assertEquals("text/event-stream", headers.getAll(HttpHeaders.Accept)?.flatMap { it.split(',') }?.first()?.trim())
    }

    @Test
    fun `a refusal before the first event is the error of any other command`() = runTest {
        val (result, events) = read(client("""{"title":"Gone","code":"conversation-not-found"}""", HttpStatusCode.NotFound, "application/problem+json"))
        assertEquals(MfpResult.Failure(MfpError.NotFound("conversation-not-found")), result)
        assertEquals(emptyList(), events)
    }

    @Test
    fun `DIV-2125 a message the gateway refused for too many requests goes again with the same key`() = runTest {
        val api = ApiClient(
            MfpHttpClient.create(
                AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "1.0", debug = true),
                FakeSessionProvider(),
                MockEngine { request ->
                    requests += request
                    if (requests.size == 1) respond("""{"message":"Too Many Requests"}""", HttpStatusCode.TooManyRequests, headersOf(HttpHeaders.ContentType, "application/json"))
                    else respond(ByteReadChannel("data: 1\n\n"), HttpStatusCode.OK, headersOf(HttpHeaders.ContentType, "text/event-stream"))
                },
                pause = {},
            ),
        )
        assertEquals(MfpResult.Success(Unit) to listOf("1"), read(api))
        assertEquals(listOf<String?>("key-1", "key-1"), requests.map { it.headers[MfpHeaders.IDEMPOTENCY_KEY] })
    }

    @Test
    fun `an answer that is not a stream is a failure of the connection`() = runTest {
        val (result) = read(client("<html>Sign in to the Wi-Fi</html>", type = "text/html"))
        assertIs<MfpError.Network>(assertIs<MfpResult.Failure>(result).error)
    }

    @Test
    fun `other services do not receive the platform`() = runTest {
        client("{}", type = "application/json").query<Map<String, String>>("/api/family/v1/queries/GetMyContext")
        assertEquals(null, requests.single().headers[MfpHeaders.CLIENT_PLATFORM])
    }
}
