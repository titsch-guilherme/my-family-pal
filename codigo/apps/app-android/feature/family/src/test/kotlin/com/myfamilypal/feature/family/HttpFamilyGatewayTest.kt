package com.myfamilypal.feature.family

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.testing.ContractSchemas
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.family.adapters.outbound.HttpFamilyGateway
import com.myfamilypal.feature.family.domain.CURRENT_TERMS_VERSION
import com.myfamilypal.feature.family.domain.ContextReading
import com.myfamilypal.feature.family.domain.FamilyRules
import com.myfamilypal.feature.family.domain.InvitePreview
import com.myfamilypal.feature.family.domain.InviteType
import com.myfamilypal.feature.family.domain.TrainingDefaults
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.content.OutgoingContent
import io.ktor.http.headersOf
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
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
        ReadYourWrites(),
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
    fun `(RF-IDF-AUTH-011) C01 without an account GetMyContext brings the version of the terms in force, when the service tells it (DIV-2765)`() = runTest {
        fun absent(extra: String) = HttpFamilyGateway(
            ApiClient(
                MfpHttpClient.create(
                    AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true),
                    FakeSessionProvider(),
                    MockEngine {
                        respond(
                            """{"type":"about:blank","title":"Not found","status":404,"code":"account-not-registered"$extra}""",
                            HttpStatusCode.NotFound,
                            headersOf(HttpHeaders.ContentType, "application/problem+json"),
                        )
                    },
                ),
            ),
            ReadYourWrites(),
        )
        assertEquals(ContextReading(null, "terms-0.2+privacy-0.2"), absent(""","currentTermsVersion":"terms-0.2+privacy-0.2"""").readContext().ok())
        val older = absent("").readContext().ok()
        assertEquals(ContextReading(null, null), older)
        assertEquals(CURRENT_TERMS_VERSION, FamilyRules.termsInForce(older))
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

    // ADR-0078 (DEC-801): the reads after a command wait for the version it wrote.
    private val minVersions = mutableListOf<String?>()
    private val contextMinVersions = mutableListOf<String?>()
    private var contextUser = "u-a"
    private val behind = """{"type":"https://my-family-pal.com/errors/projection-behind","title":"Conflict","status":409,"code":"projection-behind"}"""

    /** A family service that has projected [projected] of the family F1: older reads with `minVersion` get 409. */
    private fun versioned(projected: () -> Int) = HttpFamilyGateway(
        ApiClient(
            MfpHttpClient.create(
                AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true),
                FakeSessionProvider(),
                MockEngine { request ->
                    val minVersion = request.url.parameters["minVersion"]
                    when (request.url.encodedPath.substringAfterLast('/')) {
                        "RenameFamily" -> respond("""{"commandId":"c-1","status":"completed","aggregateId":"f-1","versions":[{"aggregateId":"f-1","version":7}]}""", HttpStatusCode.OK, json)
                        "RemoveMember" -> respond("""{"commandId":"c-2","status":"completed","aggregateId":"f-1"}""", HttpStatusCode.OK, json)
                        "AcceptInvite" -> respond("""{"commandId":"c-4","status":"completed","aggregateId":"f-1","result":{"familyId":"f-1","memberId":"m-2"},"versions":[{"aggregateId":"f-1","version":4},{"aggregateId":"u-a","version":2}]}""", HttpStatusCode.OK, json)
                        "DeleteUserAccount" -> respond("""{"commandId":"c-3","status":"completed","aggregateId":"u-a","versions":[{"aggregateId":"u-a","version":9}]}""", HttpStatusCode.OK, json)
                        "GetMyContext" -> {
                            contextMinVersions += minVersion
                            respond("""{"userId":"$contextUser","displayName":"Pessoa"}""", HttpStatusCode.OK, json)
                        }
                        "GetFamily" -> {
                            minVersions += minVersion
                            if (minVersion != null && minVersion.toInt() > projected()) {
                                respond(behind, HttpStatusCode.Conflict, headersOf(HttpHeaders.ContentType, "application/problem+json"))
                            } else {
                                respond("""{"familyId":"f-1","name":"Casa Silva","adminMemberIds":[],"activeMemberCount":1}""", HttpStatusCode.OK, json)
                            }
                        }
                        else -> respond("""{"title":"Not found","status":404}""", HttpStatusCode.NotFound, headersOf(HttpHeaders.ContentType, "application/problem+json"))
                    }
                },
            ),
        ),
        ReadYourWrites(),
    )

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 the family is read with the version the rename wrote, again after 1 s while behind, then as before`() = runTest {
        // The projection reaches version 7 once the first read has found it behind.
        val gateway = versioned { if (minVersions.size > 1) 7 else 6 }
        gateway.renameFamily("f-1", "Casa Silva").ok()
        assertEquals(1, gateway.versionedCommands())
        assertEquals("Casa Silva", gateway.getFamily("f-1").ok().name)
        assertEquals(listOf<String?>("7", "7"), minVersions)
        assertEquals(1_000, testScheduler.currentTime)
        gateway.getFamily("f-1").ok()
        assertEquals(null, minVersions.last())
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 never holds the screen - after 1, 2, 4 and 8 s it reads without minVersion`() = runTest {
        val gateway = versioned { 0 }
        gateway.renameFamily("f-1", "Casa Silva").ok()
        assertEquals("Casa Silva", gateway.getFamily("f-1").ok().name)
        assertEquals(listOf<String?>("7", "7", "7", "7", "7", null), minVersions)
        assertEquals(15_000, testScheduler.currentTime)
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 after deleting the account the next account reads its own context without the deleted account's version`() = runTest {
        val gateway = versioned { 0 }
        gateway.getMyContext().ok()
        gateway.deleteUserAccount().ok()
        contextUser = "u-b"
        assertEquals("u-b", gateway.getMyContext().ok()?.userId)
        assertEquals(listOf<String?>(null, null), contextMinVersions)
        assertEquals(0, testScheduler.currentTime)
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 after accepting an invite, the context of an account registered elsewhere waits for its version`() = runTest {
        val gateway = versioned { 0 }
        gateway.acceptInvite("token", leaveCurrentFamily = false).ok()
        gateway.getMyContext().ok()
        assertEquals("2", contextMinVersions.first())
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 a service without versions is read as before`() = runTest {
        val gateway = versioned { 0 }
        gateway.removeMember("f-1", "m-2").ok()
        assertEquals(0, gateway.versionedCommands())
        gateway.getFamily("f-1").ok()
        assertEquals(listOf<String?>(null), minVersions)
    }

    // The training defaults come from the health service, whose reads wait by `versions` (DEC-900).
    @Test
    fun `(RF-SAU-TREINO-019) C01 the four values go as SetTrainingDefaults v1 wants them, and the next read waits for them`() = runTest {
        val calls = mutableListOf<Pair<String, String>>()
        val reads = mutableListOf<Map<String, String>>()
        val gateway = HttpFamilyGateway(
            ApiClient(
                MfpHttpClient.create(
                    AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true),
                    FakeSessionProvider(),
                    MockEngine { request ->
                        calls += request.url.encodedPath to ((request.body as? OutgoingContent.ByteArrayContent)?.bytes()?.decodeToString() ?: "")
                        if ("/commands/" in request.url.encodedPath) {
                            respond("""{"commandId":"c-1","status":"completed","aggregateId":"m-1","versions":[{"aggregateId":"trainingdefaults/m-1","version":3}]}""", HttpStatusCode.OK, json)
                        } else {
                            reads += request.url.parameters.entries().associate { it.key to it.value.first() }
                            respond("""{"sets":4,"reps":10,"durationSeconds":45,"restSeconds":120,"updatedAt":"2026-12-24T12:00:00Z"}""", HttpStatusCode.OK, json)
                        }
                    },
                ),
            ),
            ReadYourWrites(),
        )
        val mine = TrainingDefaults(sets = 4, reps = 10, durationSeconds = 45, restSeconds = 120)
        gateway.setTrainingDefaults("f-1", "m-1", mine).ok()
        assertEquals(mine, gateway.getTrainingDefaults("f-1", "m-1").ok())
        gateway.getTrainingDefaults("f-1", "m-1").ok()

        assertEquals(listOf("/api/health/v1/commands/SetTrainingDefaults", "/api/health/v1/queries/GetTrainingDefaults"), calls.map { it.first }.distinct())
        assertEquals(emptyList(), ContractSchemas.commandErrors("health", "SetTrainingDefaults", Json.parseToJsonElement(calls.first().second)))
        val params = mapOf("familyId" to "f-1", "memberId" to "m-1")
        assertEquals(listOf(params + ("versions" to "trainingdefaults/m-1:3"), params), reads)
        reads.forEach { assertEquals(emptyList(), ContractSchemas.queryParamErrors("health", "GetTrainingDefaults", it)) }
    }
}
