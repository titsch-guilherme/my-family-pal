package com.myfamilypal.core.networking

import com.myfamilypal.core.common.FieldError
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.contracts.ApiPaths
import com.myfamilypal.core.contracts.FamilyContracts
import com.myfamilypal.core.contracts.ListFamilyMembersResponse
import com.myfamilypal.core.contracts.MfpHeaders
import com.myfamilypal.core.contracts.ServiceSlug
import com.myfamilypal.core.testing.FakeSessionProvider
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.client.request.HttpRequestData
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpMethod
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.Serializable

class MfpHttpClientTest {
    private val config = AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true)

    private val json = headersOf(HttpHeaders.ContentType, "application/json")
    private val problemJson = headersOf(HttpHeaders.ContentType, "application/problem+json")

    @Serializable
    private data class Ping(val ok: Boolean = true)

    private fun apiClient(captured: MutableList<HttpRequestData>, respondWith: () -> Triple<String, HttpStatusCode, io.ktor.http.Headers>) =
        ApiClient(
            MfpHttpClient.create(
                config,
                FakeSessionProvider(),
                MockEngine { request ->
                    captured += request
                    val (body, status, headers) = respondWith()
                    respond(body, status, headers)
                },
            ),
        )

    @Test
    fun `cada requisicao informa o trace-id do traceparent enviado (last_trace_id, ADR-0012)`() = runTest {
        val captured = mutableListOf<HttpRequestData>()
        val traces = mutableListOf<String>()
        val api = ApiClient(
            MfpHttpClient.create(
                config,
                FakeSessionProvider(),
                MockEngine { request ->
                    captured += request
                    respond("""{"members":[]}""", HttpStatusCode.OK, json)
                },
                traceObserver = { traces += it },
            ),
        )

        api.query<ListFamilyMembersResponse>(FamilyContracts.listFamilyMembersPath)

        val sent = captured.single().headers[MfpHeaders.TRACEPARENT].orEmpty()
        assertEquals(listOf(sent.substring(3, 35)), traces)
    }

    @Test
    fun `query envia Authorization, correlacao e traceparent mas nao Idempotency-Key`() = runTest {
        val captured = mutableListOf<HttpRequestData>()
        val api = apiClient(captured) { Triple("""{"members":[]}""", HttpStatusCode.OK, json) }

        val result = api.query<ListFamilyMembersResponse>(FamilyContracts.listFamilyMembersPath)

        assertIs<MfpResult.Success<ListFamilyMembersResponse>>(result)
        val request = captured.single()
        assertEquals("https://dev.my-family-pal.com/api/family/v1/queries/ListFamilyMembers", request.url.toString())
        assertEquals("Bearer test-token", request.headers[HttpHeaders.Authorization])
        assertNotNull(request.headers[MfpHeaders.CORRELATION_ID])
        assertTrue(Traceparent.FORMAT.matches(request.headers[MfpHeaders.TRACEPARENT].orEmpty()))
        assertNull(request.headers[MfpHeaders.IDEMPOTENCY_KEY])
    }

    @Test
    fun `command envia Idempotency-Key e respeita a chave da tentativa`() = runTest {
        val captured = mutableListOf<HttpRequestData>()
        val api = apiClient(captured) { Triple("""{"ok":true}""", HttpStatusCode.OK, json) }
        val path = ApiPaths.command(ServiceSlug.Family, 1, "CreateInvite")

        api.command<Ping, Ping>(path, Ping(), key = "tentativa-1")
        api.command<Ping, Ping>(path, Ping(), key = "tentativa-1")
        api.command<Ping, Ping>(path, Ping())

        assertTrue(captured.all { it.method == HttpMethod.Post })
        assertEquals("tentativa-1", captured[0].headers[MfpHeaders.IDEMPOTENCY_KEY])
        assertEquals("tentativa-1", captured[1].headers[MfpHeaders.IDEMPOTENCY_KEY])
        val generated = captured[2].headers[MfpHeaders.IDEMPOTENCY_KEY]
        assertNotNull(generated)
        assertTrue(generated != "tentativa-1")
    }

    @Test
    fun `(RF-IDF-SENHA-001) the commands of e-mail and password carry no Idempotency-Key, as their contracts say`() = runTest {
        val captured = mutableListOf<HttpRequestData>()
        val api = apiClient(captured) { Triple("""{"ok":true}""", HttpStatusCode.OK, json) }

        api.keylessCommand<Ping, Ping>(FamilyContracts.signUpWithPassword, Ping())

        assertEquals(HttpMethod.Post, captured.single().method)
        assertNull(captured.single().headers[MfpHeaders.IDEMPOTENCY_KEY])
    }

    @Test
    fun `B3 health calls carry the device time zone and other services do not`() = runTest {
        val captured = mutableListOf<HttpRequestData>()
        val client = MfpHttpClient.create(
            config,
            FakeSessionProvider(),
            MockEngine { request ->
                captured += request
                respond("""{"ok":true}""", HttpStatusCode.OK, json)
            },
            timeZone = { "Asia/Tokyo" },
        )
        val api = ApiClient(client)

        api.query<Ping>(ApiPaths.query(ServiceSlug.Health, 1, "ListGoals"))
        api.command<Ping, Ping>(ApiPaths.command(ServiceSlug.Health, 1, "RecordProgress"), Ping())
        api.query<Ping>(FamilyContracts.listFamilyMembersPath)
        api.command<Ping, Ping>(ApiPaths.command(ServiceSlug.Nutrition, 1, "LogFood"), Ping())

        assertEquals("Asia/Tokyo", captured[0].headers[MfpHeaders.TIME_ZONE])
        assertEquals("Asia/Tokyo", captured[1].headers[MfpHeaders.TIME_ZONE])
        assertNull(captured[2].headers[MfpHeaders.TIME_ZONE])
        // DEC-333: the nutrition service computes "today" of the diary and the menu in the device time zone too.
        assertEquals("Asia/Tokyo", captured[3].headers[MfpHeaders.TIME_ZONE])
    }

    @Test
    fun `health calls default to the system time zone`() = runTest {
        val captured = mutableListOf<HttpRequestData>()
        val api = apiClient(captured) { Triple("""{"ok":true}""", HttpStatusCode.OK, json) }

        api.query<Ping>(ApiPaths.query(ServiceSlug.Health, 1, "ListGoals"))

        assertEquals(java.time.ZoneId.systemDefault().id, captured.single().headers[MfpHeaders.TIME_ZONE])
    }

    @Test
    fun `sem sessao nao envia Authorization`() = runTest {
        val captured = mutableListOf<HttpRequestData>()
        val client = MfpHttpClient.create(
            config,
            FakeSessionProvider(session = null, token = null),
            MockEngine { request ->
                captured += request
                respond("""{"members":[]}""", HttpStatusCode.OK, json)
            },
        )

        ApiClient(client).query<ListFamilyMembersResponse>(FamilyContracts.listFamilyMembersPath)

        assertNull(captured.single().headers[HttpHeaders.Authorization])
    }

    @Test
    fun `problem json 403 vira Forbidden com o code`() = runTest {
        val body = """{"type":"https://my-family-pal.com/problems/forbidden","title":"Forbidden","status":403,"code":"NOT_ADMIN"}"""
        val api = apiClient(mutableListOf()) { Triple(body, HttpStatusCode.Forbidden, problemJson) }

        val result = api.query<ListFamilyMembersResponse>(FamilyContracts.listFamilyMembersPath)

        assertEquals(MfpResult.Failure(MfpError.Forbidden("NOT_ADMIN")), result)
    }

    @Test
    fun `problem json 422 vira Validation com erros por campo`() = runTest {
        val body = """{"title":"Invalid","status":422,"errors":[{"pointer":"/name","detail":"obrigatorio"}]}"""
        val api = apiClient(mutableListOf()) { Triple(body, HttpStatusCode.UnprocessableEntity, problemJson) }

        val result = api.query<ListFamilyMembersResponse>("/x")

        assertEquals(MfpResult.Failure(MfpError.Validation(listOf(FieldError("/name", "obrigatorio")))), result)
    }

    @Test
    fun `erro 500 sem problem json vira Server com o status`() = runTest {
        val api = apiClient(mutableListOf()) { Triple("oops", HttpStatusCode.InternalServerError, headersOf(HttpHeaders.ContentType, "text/plain")) }

        val result = api.query<ListFamilyMembersResponse>("/x")

        assertEquals(MfpResult.Failure(MfpError.Server(status = 500)), result)
    }

    private suspend fun refusedWith(status: HttpStatusCode, code: String): Pair<FakeSessionProvider, MfpError> {
        val session = FakeSessionProvider()
        val api = ApiClient(MfpHttpClient.create(config, session, MockEngine { respond("""{"title":"Refused","code":"$code"}""", status, problemJson) }))
        val result = api.query<ListFamilyMembersResponse>(FamilyContracts.listFamilyMembersPath)
        return session to assertIs<MfpResult.Failure>(result).error
    }

    @Test
    fun `(RF-IDF-AUTH-012) C01-C03 the blocked refusal of any service, for the account or the family, ends the session as blocked`() = runTest {
        val (session, error) = refusedWith(HttpStatusCode.Forbidden, "account-blocked")
        assertTrue(session.blocked.value)
        assertNull(session.session.value)
        assertEquals(MfpError.Forbidden("account-blocked"), error)
    }

    @Test
    fun `(RF-IDF-AUTH-012) C07 any other refusal keeps the session and reaches the screen`() = runTest {
        for ((status, code) in listOf(HttpStatusCode.Forbidden to "not-family-admin", HttpStatusCode.Conflict to "account-blocked", HttpStatusCode.NotFound to "not-found")) {
            val (session, _) = refusedWith(status, code)
            assertEquals(false, session.blocked.value, "$status $code")
            assertNotNull(session.session.value, "$status $code")
        }
    }
}
