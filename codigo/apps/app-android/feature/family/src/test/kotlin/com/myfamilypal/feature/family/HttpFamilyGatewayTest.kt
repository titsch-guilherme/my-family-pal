package com.myfamilypal.feature.family

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.family.adapters.outbound.HttpFamilyGateway
import com.myfamilypal.feature.family.domain.InvitePreview
import com.myfamilypal.feature.family.domain.InviteType
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

/**
 * The HTTP adapter of the family service reads command replies the way the service sends them: the envelope
 * `{ commandId, status, aggregateId, result }` of service-kit (`routes.ts`), with the command output in `result`.
 * The E2E of journey 01 found the adapter reading the output at the top level (PR 106); this keeps it from coming back.
 */
class HttpFamilyGatewayTest {
    private var previewReads = 0
    private val json = headersOf(HttpHeaders.ContentType, "application/json")

    private fun reply(result: String) = """{"commandId":"c-1","status":"accepted","aggregateId":"agg-1","result":$result}"""

    private fun gateway(previews: List<String> = emptyList()) = previews.toMutableList().let { left -> HttpFamilyGateway(
        ApiClient(
            MfpHttpClient.create(
                AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true),
                FakeSessionProvider(),
                MockEngine { request ->
                    when (request.url.encodedPath.substringAfterLast('/')) {
                        "GetInvitePreview" -> respond(left.removeAt(0), HttpStatusCode.OK, json).also { previewReads++ }
                        "GetMyContext" -> respond("""{"userId":"u-1","displayName":"Marina","family":null,"removedFromFamilyName":"Silva","guardianOf":[]}""", HttpStatusCode.OK, json)
                        "CreateFamily" -> respond(reply("""{"familyId":"f-9"}"""), HttpStatusCode.OK, json)
                        "AddDependent" -> respond(reply("""{"memberId":"m-9"}"""), HttpStatusCode.OK, json)
                        "CreateInvite" -> respond(
                            reply("""{"inviteId":"i-9","memberId":"m-8","type":"adult","url":"https://dev.my-family-pal.com/invite/t","expiresAt":"2026-12-21T00:00:00Z","validityDays":7}"""),
                            HttpStatusCode.OK,
                            json,
                        )
                        else -> respond("""{"title":"Not found","status":404}""", HttpStatusCode.NotFound, headersOf(HttpHeaders.ContentType, "application/problem+json"))
                    }
                },
            ),
        ),
    ) }

    private fun <T> MfpResult<T>.ok(): T = assertIs<MfpResult.Success<T>>(this).value

    @Test
    fun `(RF-IDF-FAMILIA-001) C02 CreateFamily reads the family id from the result of the reply`() = runTest {
        assertEquals("f-9", gateway().createFamily("Silva").ok())
    }

    @Test
    fun `(RF-IDF-FAMILIA-006) C01 GetMyContext brings the family the person was removed from`() = runTest {
        assertEquals("Silva", gateway().getMyContext().ok()?.removedFromFamilyName)
    }

    @Test
    fun `(RF-IDF-MEMBRO-001) C01 AddDependent reads the member id from the result of the reply`() = runTest {
        assertEquals("m-9", gateway().addDependent("f-1", "Theo").ok())
    }

    @Test
    fun `(RF-IDF-CONVITE-001) C01 CreateInvite reads the link from the result of the reply`() = runTest {
        val link = gateway().createInvite("f-1", "Marina").ok()
        assertEquals("i-9", link.inviteId)
        assertEquals("https://dev.my-family-pal.com/invite/t", link.url)
    }

    private val unavailable = """{"state":"unavailable"}"""
    private val valid = """{"state":"valid","type":"join","familyName":"Silva","inviterFirstName":"Ana","invitedName":"Rui"}"""

    @Test
    fun `(RF-IDF-CONVITE-009) C01 an invite opened before it is projected is read again and comes back valid`() = runTest {
        assertEquals(InvitePreview.Valid(InviteType.Join, "Silva", "Ana", "Rui"), gateway(listOf(unavailable, valid)).getInvitePreview("t").ok())
        assertEquals(2, previewReads)
    }

    @Test
    fun `(RF-IDF-CONVITE-011) C01 an invite that stays unavailable is answered as unavailable after 2 seconds`() = runTest {
        assertEquals(InvitePreview.Unavailable, gateway(listOf(unavailable, unavailable, unavailable)).getInvitePreview("t").ok())
        assertEquals(3, previewReads)
        assertEquals(2_000, testScheduler.currentTime)
    }
}
