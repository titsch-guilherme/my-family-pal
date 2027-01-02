package com.myfamilypal.core.networking

import com.myfamilypal.core.auth.SessionProvider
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
import io.ktor.client.HttpClient
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.client.engine.mock.toByteArray
import io.ktor.client.plugins.HttpTimeout
import io.ktor.client.request.HttpRequestData
import io.ktor.client.request.get
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpMethod
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertIs
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue
import kotlin.time.Duration.Companion.seconds
import kotlin.time.TestTimeSource
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.awaitCancellation
import kotlinx.coroutines.cancelAndJoin
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeout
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
    fun `(RF-IDF-AUTH-006) with the session on and no token, nothing is sent and the screen reads a network failure (DIV-2778)`() = runTest {
        val captured = mutableListOf<HttpRequestData>()
        val api = ApiClient(
            MfpHttpClient.create(
                config,
                FakeSessionProvider(token = null),
                MockEngine { request ->
                    captured += request
                    respond("", HttpStatusCode.Unauthorized)
                },
                pause = { },
            ),
        )

        val query = api.query<ListFamilyMembersResponse>(FamilyContracts.listFamilyMembersPath)
        val command = api.command<Ping, Ping>("/nutrition/commands/LogFood", Ping())

        for (result in listOf(query, command)) assertIs<MfpError.Network>(assertIs<MfpResult.Failure>(result).error)
        assertEquals(emptyList(), captured)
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

    // ---- DIV-2125: a command the gateway refused for too many requests

    private val pauses = mutableListOf<Long>()
    private val throttled = Triple("""{"message":"Too Many Requests"}""", HttpStatusCode.TooManyRequests, json)

    /** Answers [refusals] times with [refusal], then accepts. */
    private fun throttledApi(captured: MutableList<HttpRequestData>, refusals: Int, refusal: Triple<String, HttpStatusCode, io.ktor.http.Headers> = throttled) = ApiClient(
        MfpHttpClient.create(
            config,
            FakeSessionProvider(),
            MockEngine { request ->
                captured += request
                val (body, status, headers) = if (captured.size <= refusals) refusal else Triple("""{"ok":true}""", HttpStatusCode.Accepted, json)
                respond(body, status, headers)
            },
            pause = { pauses += it },
        ),
    )

    private val createRecipe = ApiPaths.command(ServiceSlug.Nutrition, 1, "CreateRecipe")

    @Test
    fun `DIV-2125 a throttled command goes again with the same key and body until accepted`() = runTest {
        val captured = mutableListOf<HttpRequestData>()

        val result = throttledApi(captured, refusals = 3).command<Ping, Ping>(createRecipe, Ping(ok = false))

        assertEquals(MfpResult.Success(Ping()), result)
        assertEquals(4, captured.size)
        assertNotNull(captured.map { it.headers[MfpHeaders.IDEMPOTENCY_KEY] }.distinct().single())
        assertEquals("""{"ok":false}""", captured.map { it.body.toByteArray().decodeToString() }.distinct().single())
    }

    @Test
    fun `DIV-2125 it gives up after three more tries, within 3,5 s`() = runTest {
        val captured = mutableListOf<HttpRequestData>()

        val result = throttledApi(captured, refusals = Int.MAX_VALUE).command<Ping, Ping>(createRecipe, Ping())

        assertEquals(MfpResult.Failure(MfpError.Server(status = 429)), result)
        assertEquals(4, captured.size)
        assertEquals(3, pauses.size)
        pauses.zip(listOf(250L..500L, 500L..1_000L, 1_000L..2_000L)).forEach { (waited, range) -> assertTrue(waited in range, "$waited in $range") }
    }

    @Test
    fun `DIV-2125 the 429 of a service is an answer and does not go again`() = runTest {
        val captured = mutableListOf<HttpRequestData>()
        val refusal = Triple("""{"title":"Too many","status":429,"code":"too-many-attempts"}""", HttpStatusCode.TooManyRequests, problemJson)

        val result = throttledApi(captured, refusals = 1, refusal).command<Ping, Ping>(createRecipe, Ping())

        assertEquals(MfpResult.Failure(MfpError.Server(status = 429, code = "too-many-attempts")), result)
        assertEquals(1, captured.size)
    }

    @Test
    fun `DIV-2125 any other failure of a command does not go again`() = runTest {
        val commands = mutableListOf<HttpRequestData>()
        // The service may have seen this one.
        assertIs<MfpResult.Failure>(throttledApi(commands, refusals = 1, Triple("{}", HttpStatusCode.ServiceUnavailable, json)).command<Ping, Ping>(createRecipe, Ping()))
        assertEquals(1, commands.size)
        assertTrue(pauses.isEmpty())
    }

    // ---- DIV-2492: a query the gateway refused for too many requests

    private val getRecipe = ApiPaths.query(ServiceSlug.Nutrition, 1, "GetRecipe")

    @Test
    fun `DIV-2492 a throttled query goes again until answered`() = runTest {
        val captured = mutableListOf<HttpRequestData>()

        val result = throttledApi(captured, refusals = 2).query<Ping>(getRecipe, mapOf("recipeId" to "r-1"))

        assertEquals(MfpResult.Success(Ping()), result)
        assertEquals(3, captured.size)
        assertEquals("r-1", captured.map { it.url.parameters["recipeId"] }.distinct().single())
    }

    @Test
    fun `DIV-2492 a query gives up after two more tries, within 3 s`() = runTest {
        val captured = mutableListOf<HttpRequestData>()

        val result = throttledApi(captured, refusals = Int.MAX_VALUE).query<Ping>(getRecipe)

        assertEquals(MfpResult.Failure(MfpError.Server(status = 429)), result)
        assertEquals(3, captured.size)
        assertEquals(2, pauses.size)
        pauses.zip(listOf(500L..1_000L, 1_000L..2_000L)).forEach { (waited, range) -> assertTrue(waited in range, "$waited in $range") }
    }

    @Test
    fun `DIV-2492 the 429 of a service and any other failure of a query do not go again`() = runTest {
        val refusals = listOf(
            Triple("""{"title":"Too many","status":429,"code":"too-many-attempts"}""", HttpStatusCode.TooManyRequests, problemJson),
            Triple("{}", HttpStatusCode.ServiceUnavailable, json),
        )
        refusals.forEach { refusal ->
            val captured = mutableListOf<HttpRequestData>()
            assertIs<MfpResult.Failure>(throttledApi(captured, refusals = 1, refusal).query<Ping>(getRecipe))
            assertEquals(1, captured.size)
        }
        assertTrue(pauses.isEmpty())
    }

    // ---- DIV-2805: a query that did not reach the service

    /** The first [failures] tries do not reach the service; [before] runs at each one. */
    private fun unreachableApi(tries: MutableList<HttpRequestData>, failures: Int, connectivity: FixedConnectivity, before: (Int) -> Unit = {}) = ApiClient(
        MfpHttpClient.create(
            config,
            FakeSessionProvider(),
            MockEngine { request ->
                tries += request
                before(tries.size)
                if (tries.size <= failures) throw java.net.UnknownHostException("dev.my-family-pal.com")
                respond("""{"ok":true}""", HttpStatusCode.OK, json)
            },
            pause = { pauses += it },
            isOnline = { connectivity.online.value },
        ),
    )

    @Test
    fun `(RF-APP-DADOS-003) C02 the read that began without connection and fails after it returned goes again`() = runTest {
        val tries = mutableListOf<HttpRequestData>()
        val connectivity = FixedConnectivity(online = false)
        val result = unreachableApi(tries, failures = 1, connectivity) { connectivity.set(true) }.query<Ping>(getRecipe, mapOf("recipeId" to "r-1"))
        assertEquals(MfpResult.Success(Ping()), result)
        assertEquals(listOf<String?>("r-1", "r-1"), tries.map { it.url.parameters["recipeId"] })
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 a read is done at most three times, with a wait between them`() = runTest {
        val tries = mutableListOf<HttpRequestData>()
        assertEquals(MfpResult.Success(Ping()), unreachableApi(tries, failures = 2, FixedConnectivity()).query<Ping>(getRecipe))
        assertEquals(3, tries.size)
        assertEquals(2, pauses.size)
        tries.clear()
        val failed = assertIs<MfpResult.Failure>(unreachableApi(tries, failures = Int.MAX_VALUE, FixedConnectivity()).query<Ping>(getRecipe))
        assertIs<MfpError.Network>(failed.error)
        assertEquals(3, tries.size)
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 without connection a read fails at once, and a command is never sent again`() = runTest {
        val tries = mutableListOf<HttpRequestData>()
        assertIs<MfpResult.Failure>(unreachableApi(tries, failures = 1, FixedConnectivity(online = false)).query<Ping>(getRecipe))
        assertEquals(1, tries.size)
        tries.clear()
        assertIs<MfpResult.Failure>(unreachableApi(tries, failures = 1, FixedConnectivity()).command<Ping, Ping>(createRecipe, Ping()))
        assertEquals(1, tries.size)
        assertTrue(pauses.isEmpty())
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 an answer is not read again, whatever it is`() = runTest {
        for (status in listOf(HttpStatusCode.NotFound, HttpStatusCode.Forbidden, HttpStatusCode.ServiceUnavailable)) {
            val tries = mutableListOf<HttpRequestData>()
            assertIs<MfpResult.Failure>(throttledApi(tries, refusals = 1, Triple("{}", status, json)).query<Ping>(getRecipe))
            assertEquals(1, tries.size)
        }
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 the longest time of a request is of all its tries together`() = runBlocking {
        var tries = 0
        val engine = MockEngine {
            tries++
            if (tries == 1) throw java.net.ConnectException()
            awaitCancellation()
        }
        val client = HttpClient(engine) {
            install(HttpTimeout) { requestTimeoutMillis = 300 }
            install(ThrottledRequests) { pause = { } }
        }
        val failed = withTimeout(5_000) { safeCall { client.get("https://dev.my-family-pal.com/x") } }
        assertIs<MfpError.Network>(assertIs<MfpResult.Failure>(failed).error)
        assertEquals(2, tries)
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 who leaves the screen stops the read while it waits`() = runTest {
        val tries = mutableListOf<HttpRequestData>()
        val api = ApiClient(MfpHttpClient.create(config, FakeSessionProvider(), MockEngine { tries += it; throw java.net.ConnectException() }, pause = { awaitCancellation() }))
        val reading = launch { api.query<Ping>(getRecipe) }
        withContext(Dispatchers.Default) { withTimeout(5_000) { while (tries.isEmpty()) delay(5) } }
        reading.cancelAndJoin()
        assertEquals(1, tries.size)
    }

    // ---- DIV-2831: a token that could not be renewed right after the connection returned

    /** The first [failures] renewals fail, and [before] runs at each one. */
    private class RenewingSession(private val failures: Int, private val before: (Int) -> Unit = {}, private val signedIn: FakeSessionProvider = FakeSessionProvider()) : SessionProvider by signedIn {
        var renewals = 0
        override suspend fun accessToken(): String? {
            before(++renewals)
            return if (renewals <= failures) null else signedIn.accessToken()
        }
    }

    private fun renewingApi(session: SessionProvider, sent: MutableList<HttpRequestData>, connectivity: FixedConnectivity) = ApiClient(
        MfpHttpClient.create(
            config,
            session,
            MockEngine { request ->
                sent += request
                respond("""{"ok":true}""", HttpStatusCode.OK, json)
            },
            pause = { pauses += it },
            isOnline = { connectivity.online.value },
        ),
    )

    @Test
    fun `(RF-APP-DADOS-003) C02 a read whose token fails to renew as the connection returns asks for it again (DIV-2831)`() = runTest {
        val sent = mutableListOf<HttpRequestData>()
        val connectivity = FixedConnectivity(online = false)
        val session = RenewingSession(failures = 1, before = { connectivity.set(true) })
        assertEquals(MfpResult.Success(Ping()), renewingApi(session, sent, connectivity).query<Ping>(getRecipe))
        assertEquals(2, session.renewals)
        assertEquals(listOf<String?>("Bearer test-token"), sent.map { it.headers[HttpHeaders.Authorization] })
        assertEquals(1, pauses.size)
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 the token is asked for at most three times, and nothing goes without it (DIV-2831)`() = runTest {
        val sent = mutableListOf<HttpRequestData>()
        val session = RenewingSession(failures = 9)
        val failed = renewingApi(session, sent, FixedConnectivity()).query<Ping>(getRecipe)
        assertIs<MfpError.Network>(assertIs<MfpResult.Failure>(failed).error)
        assertEquals(3, session.renewals)
        assertEquals(2, pauses.size)
        assertTrue(sent.isEmpty())
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 without connection, or for a command, the token is asked for once (DIV-2831)`() = runTest {
        val sent = mutableListOf<HttpRequestData>()
        val offline = RenewingSession(failures = 1)
        assertIs<MfpResult.Failure>(renewingApi(offline, sent, FixedConnectivity(online = false)).query<Ping>(getRecipe))
        val command = RenewingSession(failures = 1)
        assertIs<MfpResult.Failure>(renewingApi(command, sent, FixedConnectivity()).command<Ping, Ping>(createRecipe, Ping()))
        assertEquals(listOf(1, 1), listOf(offline.renewals, command.renewals))
        assertTrue(sent.isEmpty() && pauses.isEmpty())
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 a renewal that took too long is not asked for again (DIV-2831)`() = runTest {
        val time = TestTimeSource()
        val session = RenewingSession(failures = 9, before = { time += 11.seconds })
        assertFailsWith<TokenUnavailableException> { session.tokenFor(HttpMethod.Get, { }, { true }, time) }
        assertEquals(1, session.renewals)
    }

    @Test
    fun `(RF-IDF-AUTH-006) a session that ended while the token was renewed is not asked for it again (DIV-2831)`() = runTest {
        val signedOut = FakeSessionProvider(session = null, token = null)
        assertNull(signedOut.tokenFor(HttpMethod.Get, { error("no wait") }, { true }))
    }

    @Test
    fun `DIV-2492 a throttled command without a key does not go again`() = runTest {
        val captured = mutableListOf<HttpRequestData>()
        assertIs<MfpResult.Failure>(throttledApi(captured, refusals = 1).keylessCommand<Ping, Ping>(createRecipe, Ping()))
        assertEquals(1, captured.size)
        assertTrue(pauses.isEmpty())
    }
}
