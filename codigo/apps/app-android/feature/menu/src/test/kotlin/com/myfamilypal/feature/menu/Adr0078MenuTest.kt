package com.myfamilypal.feature.menu

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.menu.adapters.outbound.HttpMenuGateway
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlinx.coroutines.test.runTest

/** RF-APP-DADOS-006, ADR-0078: a week just approved is waited for by the read of the menu. */
class Adr0078MenuTest {
    /** The query and the `versions` each read sent. */
    private val reads = mutableListOf<Pair<String, String?>>()
    private var behind = 0

    /** A service whose projection is [behind] for that many reads that ask for a version. */
    private fun gateway(command: String, query: String) = HttpMenuGateway(
        ApiClient(
            MfpHttpClient.create(
                AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true),
                FakeSessionProvider(),
                MockEngine { request ->
                    val name = request.url.encodedPath.substringAfterLast('/')
                    val versions = request.url.parameters["versions"]
                    if ("/queries/" in request.url.encodedPath) reads += name to versions
                    when {
                        "/commands/" in request.url.encodedPath -> respond(command, HttpStatusCode.OK, headersOf(HttpHeaders.ContentType, "application/json"))
                        versions != null && behind-- > 0 ->
                            respond("""{"type":"about:blank","title":"behind","status":409,"code":"projection-behind"}""", HttpStatusCode.Conflict, headersOf(HttpHeaders.ContentType, "application/problem+json"))
                        else -> respond(query, HttpStatusCode.OK, headersOf(HttpHeaders.ContentType, "application/json"))
                    }
                },
                timeZone = { "America/Sao_Paulo" },
            ),
        ),
        ReadYourWrites(),
    )

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 the week waits for the menu just approved, then asks plainly`() = runTest {
        val gateway = gateway("""{"commandId":"c-1","status":"accepted","aggregateId":"menu/M-1","versions":[{"aggregateId":"menu/M-1","version":2}]}""", """{"menu":null}""")
        behind = 1
        assertIs<MfpResult.Success<Unit>>(gateway.approveMenu("FAM-1", "M-1"))
        repeat(2) { assertIs<MfpResult.Success<*>>(gateway.getWeeklyMenu("FAM-1", LocalDate.of(2026, 12, 21))) }
        assertEquals(listOf<Pair<String, String?>>("GetWeeklyMenu" to "menu/M-1:2", "GetWeeklyMenu" to "menu/M-1:2", "GetWeeklyMenu" to null), reads)
    }
}
