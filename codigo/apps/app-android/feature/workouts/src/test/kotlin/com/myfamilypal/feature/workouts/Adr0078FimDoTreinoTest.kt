package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.workouts.adapters.outbound.HealthReadScopes
import com.myfamilypal.feature.workouts.adapters.outbound.HttpHealthStore
import com.myfamilypal.feature.workouts.domain.ExerciseCatalog
import com.myfamilypal.feature.workouts.domain.ExerciseVocabulary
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
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlinx.coroutines.test.currentTime
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import kotlinx.serialization.json.put

/**
 * ADR-0078 in health on Android (DEC-900, DEC-901): FinishWorkoutSession answers the versions of the documents it wrote,
 * and the health reads that follow (the plan for "Próximo", the lists of Treinos) send them back in `versions` and read
 * again while the service answers 409 `projection-behind`. A query only carries the kinds it reads.
 */
class Adr0078FimDoTreinoTest {
    private val json = headersOf(HttpHeaders.ContentType, "application/json")
    private val problem = headersOf(HttpHeaders.ContentType, "application/problem+json")
    private val sent = mutableListOf<Pair<String, String?>>()

    /** How many reads carrying versions answer 409 before the projection has them, by query name. */
    private val behindFor = mutableMapOf<String, Int>()
    private var finishVersions = """[{"aggregateId":"session/s-1","version":4},{"aggregateId":"workout/w-1","version":7},{"aggregateId":"plan/p-1","version":2},{"aggregateId":"goal/g-1","version":1}]"""

    private val engine = MockEngine { request ->
        val name = request.url.encodedPath.substringAfterLast('/')
        val versions = request.url.parameters["versions"]
        if (request.url.encodedPath.startsWith("/api/health/")) sent += name to versions
        when {
            name == "GetMyContext" -> respond("""{"userId":"u-1","displayName":"Marina","family":{"familyId":"f-1","name":"Silva","memberId":"m-mar","kind":"adult","role":"member"},"guardianOf":[]}""", HttpStatusCode.OK, json)
            name == "ListFamilyMembers" -> respond("""{"items":[{"memberId":"m-mar","displayName":"Marina","kind":"adult","role":"member","status":"active"}],"nextToken":null}""", HttpStatusCode.OK, json)
            request.method == HttpMethod.Post -> respond("""{"commandId":"c-1","status":"completed","aggregateId":"s-1","versions":$finishVersions}""", HttpStatusCode.OK, json)
            versions != null && (behindFor[name] ?: 0) > 0 -> {
                behindFor[name] = behindFor.getValue(name) - 1
                respond("""{"title":"Conflict","status":409,"code":"projection-behind"}""", HttpStatusCode.Conflict, problem)
            }
            name == "GetWorkoutPlan" -> respond("""{"active":null,"next":null,"inactivePlans":[]}""", HttpStatusCode.OK, json)
            name == "ListWorkouts" -> respond("""{"items":[],"nextToken":null}""", HttpStatusCode.OK, json)
            name == "GetActiveWorkoutSession" -> respond("""{"session":null}""", HttpStatusCode.OK, json)
            else -> respond("""{"title":"Not found","status":404}""", HttpStatusCode.NotFound, problem)
        }
    }

    private val store = HttpHealthStore(
        ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(), engine, timeZone = { "America/Sao_Paulo" })),
        Clock.fixed(Instant.parse("2026-12-08T12:00:00Z"), ZoneId.of("America/Sao_Paulo")),
        ReadYourWrites(),
    ) { ExerciseCatalog(ExerciseVocabulary(emptyMap(), emptyMap(), emptyMap()), emptyList()) }

    private suspend fun finish() = assertIs<MfpResult.Success<*>>(store.send("FinishWorkoutSession", buildJsonObject { put("sessionId", "s-1") }, key = "s-1"))

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 the plan read after finishing carries the versions it reads and is read again while behind`() = runTest {
        finish()
        behindFor["GetWorkoutPlan"] = 1
        assertIs<MfpResult.Success<*>>(store.workoutRepository.activePlan("m-mar"))
        assertEquals(listOf("session/s-1:4,workout/w-1:7,plan/p-1:2", "session/s-1:4,workout/w-1:7,plan/p-1:2"), sent.filter { it.first == "GetWorkoutPlan" }.map { it.second })
        assertEquals(1_000L, currentTime)
        // Read once, they are forgotten: the list of Treinos that follows reads plainly.
        store.workoutRepository.list("m-mar")
        assertEquals(listOf<String?>(null), sent.filter { it.first == "ListWorkouts" }.map { it.second })
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 a query only carries the kinds it reads, and a service without versions is read as before`() = runTest {
        finishVersions = """[{"aggregateId":"goal/g-1","version":1}]"""
        finish()
        store.workoutRepository.activePlan("m-mar")
        assertEquals(listOf<String?>(null), sent.filter { it.first == "GetWorkoutPlan" }.map { it.second })
        finishVersions = "[]"
        finish()
        store.workoutRepository.list("m-mar")
        assertEquals(listOf<String?>(null), sent.filter { it.first == "ListWorkouts" }.map { it.second })
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 the table of kinds is the one of the contracts`() {
        val file = generateSequence(File(System.getProperty("user.dir")).absoluteFile) { it.parentFile }.map { File(it, "codigo/contratos/health/read-scopes.json") }.first { it.isFile }
        val queries = Json.parseToJsonElement(file.readText()).jsonObject.getValue("queries").jsonObject
        val expected = queries.mapValues { (_, scope) -> scope.jsonObject.getValue("kinds").jsonArray.map { it.jsonPrimitive.content } }
        assertEquals(expected, HealthReadScopes.kinds)
    }
}
