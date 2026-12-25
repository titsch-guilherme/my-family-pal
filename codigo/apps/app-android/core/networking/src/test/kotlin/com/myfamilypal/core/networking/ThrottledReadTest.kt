package com.myfamilypal.core.networking

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.testing.FakeSessionProvider
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.currentTime
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.Serializable
import kotlin.test.Test
import kotlin.test.assertEquals

/** A read the gateway refused with 429 is asked again after 1 and 2 s, as on the web (PR 463); a command is not. */
@OptIn(ExperimentalCoroutinesApi::class)
class ThrottledReadTest {
    @Serializable
    private data class Ping(val ok: Boolean = true)

    private var asked = 0
    private val throttled = MfpResult.Failure(MfpError.Server(429))

    /** Answers with [statuses] in order, then with success. */
    private fun api(vararg statuses: HttpStatusCode) = ApiClient(
        MfpHttpClient.create(
            AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true),
            FakeSessionProvider(),
            MockEngine { respond("""{"ok":true}""", statuses.getOrElse(asked++) { HttpStatusCode.OK }, headersOf(HttpHeaders.ContentType, "application/json")) },
        ),
    )

    @Test
    fun `a read refused by the limit of requests is asked again by itself`() = runTest {
        val api = api(HttpStatusCode.TooManyRequests, HttpStatusCode.TooManyRequests)
        assertEquals(MfpResult.Success(Ping()), api.query<Ping>("/x"))
        assertEquals(3, asked)
        assertEquals(3_000L, currentTime)
    }

    @Test
    fun `after the third refusal the screen gets the failure`() = runTest {
        val api = api(HttpStatusCode.TooManyRequests, HttpStatusCode.TooManyRequests, HttpStatusCode.TooManyRequests)
        assertEquals<MfpResult<Ping>>(throttled, api.query("/x"))
        assertEquals(3, asked)
    }

    @Test
    fun `a refused command and other failures are not asked again`() = runTest {
        assertEquals<MfpResult<Ping>>(throttled, api(HttpStatusCode.TooManyRequests).command<Ping, Ping>("/x", Ping()))
        assertEquals(1, asked)
        asked = 0
        assertEquals<MfpResult<Ping>>(MfpResult.Failure(MfpError.Server(500)), api(HttpStatusCode.InternalServerError).query("/x"))
        assertEquals(1, asked)
    }
}
