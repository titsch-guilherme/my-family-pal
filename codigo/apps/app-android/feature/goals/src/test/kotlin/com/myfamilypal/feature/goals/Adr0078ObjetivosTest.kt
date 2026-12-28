package com.myfamilypal.feature.goals

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.testing.ContractSchemas
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.goals.adapters.outbound.GoalReadScopes
import com.myfamilypal.feature.goals.adapters.outbound.HttpHealthGateway
import com.myfamilypal.feature.goals.domain.CatalogMetric
import com.myfamilypal.feature.goals.domain.CreateGoalCommand
import com.myfamilypal.feature.goals.domain.GoalType
import com.myfamilypal.feature.goals.domain.HealthProfileField
import com.myfamilypal.feature.goals.domain.HealthSnapshot
import com.myfamilypal.feature.goals.domain.UpdateHealthProfileCommand
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpMethod
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import java.io.File
import java.time.Clock
import java.time.Instant
import java.time.ZoneId
import java.util.Collections
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.currentTime
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

/**
 * ADR-0078 in goals and progress on Android (DEC-900, DIV-2410): a command answers the versions of the documents it wrote,
 * and the reads that follow send them back in `versions` and read again while the service answers 409 `projection-behind`.
 * Without it the goal just created came without its starting entry, and "Atual" showed the wrong value for a moment.
 */
@OptIn(ExperimentalCoroutinesApi::class)
class Adr0078ObjetivosTest {
    private val json = headersOf(HttpHeaders.ContentType, "application/json")
    private val problem = headersOf(HttpHeaders.ContentType, "application/problem+json")

    /** The health queries, by name and parameters. Synchronized: a snapshot asks three at once. */
    private val sent: MutableList<Pair<String, Map<String, String>>> = Collections.synchronizedList(mutableListOf())

    /** How many reads carrying versions answer 409 before the projection has them, by query name. */
    private val behindFor = Collections.synchronizedMap(mutableMapOf<String, Int>())
    private var commandVersions = """[{"aggregateId":"goal/g-1","version":1},{"aggregateId":"entry/e-1","version":1}]"""

    /**
     * The first snapshot's three queries are answered only after all of them left. The engine answers in other threads: a
     * query answered before another left would prove the projection has the documents, and the other would go without versions.
     */
    private val snapshotQueries = setOf("ListGoals", "GetProgressHistory", "ListBodyAssessments")
    private val allLeft = CompletableDeferred<Unit>()

    private val engine = MockEngine { request ->
        val name = request.url.encodedPath.substringAfterLast('/')
        val params = request.url.parameters.names().associateWith { request.url.parameters[it].orEmpty() }
        if (request.method == HttpMethod.Get && request.url.encodedPath.startsWith("/api/health/")) sent += name to params
        if (name in snapshotQueries) {
            if (synchronized(sent) { sent.map { it.first }.containsAll(snapshotQueries) }) allLeft.complete(Unit)
            allLeft.await()
        }
        when {
            name == "GetMyContext" -> respond("""{"userId":"u-1","displayName":"Marina","family":{"familyId":"f-1","name":"Silva","memberId":"m-mar","kind":"adult","role":"member"},"guardianOf":[]}""", HttpStatusCode.OK, json)
            name == "ListFamilyMembers" -> respond("""{"items":[{"memberId":"m-mar","displayName":"Marina","kind":"adult","role":"member","status":"active"}],"nextToken":null}""", HttpStatusCode.OK, json)
            request.method == HttpMethod.Post -> respond("""{"commandId":"c-1","status":"completed","aggregateId":"g-1","versions":$commandVersions}""", HttpStatusCode.OK, json)
            "versions" in params && (behindFor[name] ?: 0) > 0 -> {
                behindFor[name] = behindFor.getValue(name) - 1
                respond("""{"title":"Conflict","status":409,"code":"projection-behind"}""", HttpStatusCode.Conflict, problem)
            }
            name == "ListGoals" -> respond(
                """{"items":[{"goalId":"g-1","memberId":"m-mar","type":"body_weight","measureId":"body-weight","performanceName":null,"unit":"kg","title":"Chegar a 78 kg",
                    "initialValue":81,"targetValue":78,"currentValue":81,"direction":"decrease","percentComplete":0,"remaining":3,"deadline":null,"status":"active","targetReached":false,
                    "entryCount":1,"createdAt":"2026-12-08T12:00:00Z","statusChangedAt":"2026-12-08T12:00:00Z"}]}""",
                HttpStatusCode.OK, json,
            )
            name == "GetProgressHistory" -> respond(
                """{"items":[{"entryId":"e-1","measureId":"body-weight","performanceName":null,"value":81,"unit":"kg","date":"2026-12-08","source":"manual","assessmentId":null,
                    "isGoalInitial":true,"goalIds":["g-1"],"createdBy":"m-mar","editedBy":null,"createdAt":"2026-12-08T12:00:00Z","editedAt":null}],"targetValue":null}""",
                HttpStatusCode.OK, json,
            )
            name == "ListBodyAssessments" -> respond("""{"items":[]}""", HttpStatusCode.OK, json)
            name == "GetHealthProfile" -> respond("""{"memberId":"m-mar"}""", HttpStatusCode.OK, json)
            else -> respond("""{"title":"Not found","status":404}""", HttpStatusCode.NotFound, problem)
        }
    }

    private val gateway = HttpHealthGateway(
        ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(), engine, timeZone = { "America/Sao_Paulo" })),
        Clock.fixed(Instant.parse("2026-12-08T12:00:00Z"), ZoneId.of("America/Sao_Paulo")),
        versions = ReadYourWrites(),
    )

    private suspend fun createGoal() = assertIs<MfpResult.Success<*>>(
        gateway.createGoal(CreateGoalCommand("m-mar", GoalType.BodyWeight, CatalogMetric("body-weight"), "Chegar a 78 kg", 81.0, 78.0, null)),
    )

    private fun versionsOf(name: String) = sent.filter { it.first == name }.map { it.second["versions"] }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 the read after creating a goal waits for the goal and its starting entry (DIV-2410)`() = runTest {
        createGoal()
        behindFor["GetProgressHistory"] = 1
        val snapshot = assertIs<MfpResult.Success<HealthSnapshot>>(gateway.snapshot()).value
        // Asked again after the 409; by then the other two reads may have proved that the projection has both documents.
        assertEquals(2, versionsOf("GetProgressHistory").size)
        assertEquals("goal/g-1:1,entry/e-1:1", versionsOf("GetProgressHistory").first())
        assertEquals(listOf("goal/g-1:1,entry/e-1:1"), versionsOf("ListGoals"))
        assertEquals(1_000L, currentTime)
        assertEquals(listOf("e-1"), snapshot.entries.map { it.id })
        assertEquals("e-1", snapshot.goal("g-1")?.initialEntryId)
        sent.forEach { (name, params) -> assertEquals(emptyList(), ContractSchemas.queryParamErrors("health", name, params), name) }
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 a query only carries the kinds it reads, once`() = runTest {
        createGoal()
        gateway.snapshot()
        assertEquals(listOf("entry/e-1:1"), versionsOf("ListBodyAssessments"))
        sent.clear()
        gateway.snapshot()
        assertEquals(3, sent.size)
        assertEquals(emptyList(), sent.filter { "versions" in it.second })
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 the health profile waits for its own change, and a service without versions is read as before`() = runTest {
        commandVersions = """[{"aggregateId":"profile/m-mar","version":3}]"""
        gateway.updateHealthProfile(UpdateHealthProfileCommand("m-mar", cleared = setOf(HealthProfileField.HeightCm)))
        gateway.snapshot()
        assertEquals(emptyList(), sent.filter { "versions" in it.second })
        gateway.healthProfile("m-mar")
        assertEquals(listOf("profile/m-mar:3"), versionsOf("GetHealthProfile"))
        commandVersions = "[]"
        createGoal()
        sent.clear()
        gateway.snapshot()
        assertEquals(emptyList(), sent.filter { "versions" in it.second })
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 the table of kinds is the one of the contracts`() {
        val file = generateSequence(File(System.getProperty("user.dir")).absoluteFile) { it.parentFile }.map { File(it, "codigo/contratos/health/read-scopes.json") }.first { it.isFile }
        val queries = Json.parseToJsonElement(file.readText()).jsonObject.getValue("queries").jsonObject
        val expected = GoalReadScopes.kinds.keys.associateWith { name -> queries.getValue(name).jsonObject.getValue("kinds").jsonArray.map { it.jsonPrimitive.content } }
        assertEquals(expected, GoalReadScopes.kinds)
    }
}
