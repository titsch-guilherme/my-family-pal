package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.contracts.MfpHeaders
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.core.testing.ContractSchemas
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.workouts.adapters.outbound.HttpHealthStore
import com.myfamilypal.feature.workouts.adapters.outbound.session.HttpSessionArchive
import com.myfamilypal.feature.workouts.domain.CopyScope
import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.ExerciseCatalog
import com.myfamilypal.feature.workouts.domain.ExerciseDraft
import com.myfamilypal.feature.workouts.domain.HealthAccess
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.PlanModel
import com.myfamilypal.feature.workouts.domain.SetTarget
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.WorkoutExercise
import com.myfamilypal.feature.workouts.domain.WorkoutPlan
import com.myfamilypal.feature.workouts.domain.session.CompletedSession
import com.myfamilypal.feature.workouts.domain.session.SessionExercise
import com.myfamilypal.feature.workouts.domain.session.SessionSet
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.client.request.HttpRequestData
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpMethod
import io.ktor.http.HttpStatusCode
import io.ktor.http.content.OutgoingContent
import io.ktor.http.headersOf
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlin.test.assertTrue
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.jsonObject
import java.io.IOException
import java.time.Clock
import java.time.DayOfWeek
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId

/**
 * HTTP adapters of the workout ports (B1 of the PR 68 review): every command body is checked against the JSON Schema
 * of its contract in `codigo/contratos/health`, and every health call carries `X-Time-Zone`.
 */
class HttpHealthStoreTest {
    private val json = headersOf(HttpHeaders.ContentType, "application/json")

    private class Call(val request: HttpRequestData, val name: String, val body: JsonElement?)

    private val calls = mutableListOf<Call>()
    private var offline = false

    private val context = """{"userId":"u-1","displayName":"Marina","family":{"familyId":"f-1","name":"Silva","memberId":"m-mar","kind":"adult","role":"member"},"guardianOf":[]}"""
    private var members = """{"items":[
        {"memberId":"m-gui","displayName":"Guilherme","kind":"adult","role":"admin","status":"active"},
        {"memberId":"m-mar","displayName":"Marina","kind":"adult","role":"member","status":"active"},
        {"memberId":"m-theo","displayName":"Theo","kind":"dependent","status":"active","isGuardianOf":false}],"nextToken":null}"""
    private val workout = """{"workoutId":"w-1","memberId":"m-mar","name":"Pull 1","estimatedMinutes":40,"estimatedMinutesSource":"calculated",
        "exercises":[{"exerciseId":"pull-up","sets":[{"reps":8},{"reps":8}],"restSeconds":90,"supersetGroup":null,"exerciseName":"Barra fixa","logType":"reps","equipment":"bodyweight"}],
        "copiedFrom":null,"updatedAt":"2026-12-01T10:00:00Z"}"""
    private val plan = """{"active":{"planId":"p-1","name":"Ciclo","model":"cycle","cycle":[{"workoutId":"w-1"},{"workoutId":null}]},
        "next":{"position":1,"weekday":null,"workoutId":"w-1","workoutName":"Pull 1","restSuggestedBefore":0},"inactivePlans":[]}"""

    private fun engine() = MockEngine { request ->
        val path = request.url.encodedPath
        val name = path.substringAfterLast('/')
        val body = (request.body as? OutgoingContent.ByteArrayContent)?.bytes()?.decodeToString()?.let(Json::parseToJsonElement)
        if (path.startsWith("/api/health/")) {
            if (offline) throw IOException("no network")
            calls += Call(request, name, body)
        }
        val q = request.url.parameters
        when {
            name == "GetMyContext" -> respond(context, HttpStatusCode.OK, json)
            name == "ListFamilyMembers" -> respond(members, HttpStatusCode.OK, json)
            request.method == HttpMethod.Post && name == "CopyWorkout" ->
                respond("""{"commandId":"c-1","status":"accepted","aggregateId":"w-9","result":{"workoutIds":["w-9"],"planId":null}}""", HttpStatusCode.OK, json)
            request.method == HttpMethod.Post -> respond("""{"commandId":"c-1","status":"accepted","aggregateId":"agg-1"}""", HttpStatusCode.OK, json)
            name == "SearchExercises" -> respond(
                if (q["memberId"] != null) """{"items":[{"exerciseId":"pull-up","origin":"base","name":"Barra fixa","primaryMuscles":["back"],"equipment":"bodyweight","logType":"reps","lastUsedAt":"2026-12-05T18:00:00Z"}],"nextToken":null}"""
                else """{"items":[{"exerciseId":"fam-1","origin":"family","name":"Remada no banco","primaryMuscles":["back"],"equipment":"dumbbell_single","logType":"weight_reps"}],"nextToken":null}""",
                HttpStatusCode.OK, json,
            )
            name == "GetExercise" -> respond("""{"exerciseId":"fam-1","origin":"family","name":"Remada no banco","primaryMuscles":["back"],"secondaryMuscles":["biceps"],"equipment":"dumbbell_single","logType":"weight_reps","status":"active","createdBy":"m-gui"}""", HttpStatusCode.OK, json)
            name == "ListWorkouts" -> respond(if (q["memberId"] == "m-mar") """{"items":[{"workoutId":"w-1","name":"Pull 1","exerciseCount":1,"estimatedMinutes":40,"lastSessionAt":"2026-12-05T18:00:00Z","inActivePlan":true}],"nextToken":null}""" else """{"items":[],"nextToken":null}""", HttpStatusCode.OK, json)
            name == "GetWorkout" && q["workoutId"] == "w-1" -> respond(workout, HttpStatusCode.OK, json)
            name == "GetWorkoutPlan" -> respond(plan, HttpStatusCode.OK, json)
            name == "GetExerciseHistory" -> respond("""{"items":[{"sessionId":"s-1","performedAt":"2026-12-06T01:30:00Z","sets":[{"setIndex":1,"reps":6},{"setIndex":0,"reps":8}],"estimatedOneRepMaxKg":null,"volumeKg":0}],"nextToken":null}""", HttpStatusCode.OK, json)
            else -> respond("""{"title":"Not found","status":404}""", HttpStatusCode.NotFound, headersOf(HttpHeaders.ContentType, "application/problem+json"))
        }
    }

    private val clock: Clock = Clock.fixed(Instant.parse("2026-12-08T12:00:00Z"), ZoneId.of("America/Sao_Paulo"))

    private val store = HttpHealthStore(
        ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(), engine(), timeZone = { "America/Sao_Paulo" })),
        clock,
    ) { ExerciseCatalog(com.myfamilypal.feature.workouts.domain.ExerciseVocabulary(emptyMap(), emptyMap(), emptyMap()), emptyList()) }

    private val cache = object : LocalCache {
        val map = mutableMapOf<String, String>()
        override suspend fun get(key: String) = map[key]
        override suspend fun put(key: String, json: String) { map[key] = json }
        override suspend fun clear() = map.clear()
    }

    private fun command(name: String): Call = calls.last { it.name == name && it.request.method == HttpMethod.Post }

    private fun assertValid(name: String) {
        val body = requireNotNull(command(name).body) { "no body for $name" }
        val errors = ContractSchemas.commandErrors("health", name, body)
        assertTrue(errors.isEmpty(), "$name body $body breaks the contract: $errors")
    }

    private fun <T> MfpResult<T>.ok(): T = assertIs<MfpResult.Success<T>>(this).value

    private fun item(exerciseId: String, group: Int? = null) = WorkoutExercise(
        "x-$exerciseId", exerciseId, exerciseId, LogType.WeightReps, Equipment.DUMBBELL_PAIR, listOf("chest"),
        sets = listOf(SetTarget(reps = 10, loadKg = 22.25), SetTarget(reps = 8, loadKg = 24.0)), restSeconds = 75, supersetGroup = group, note = "devagar",
    )

    @Test
    fun `B1 library commands follow their contracts`() = runTest {
        val e = store.exercises
        e.createCustom(ExerciseDraft("  Remada no banco ", listOf("back"), listOf("biceps"), Equipment.DUMBBELL_SINGLE, LogType.WeightReps)).ok()
        assertValid("CreateCustomExercise")
        e.createCustom(ExerciseDraft("Supino com pausa", listOf("chest"), duplicatedFrom = "barbell-bench-press")).ok()
        assertValid("CreateCustomExercise")
        e.updateCustom("agg-1", ExerciseDraft("Remada unilateral", listOf("back"), emptyList(), Equipment.DUMBBELL_SINGLE, LogType.WeightReps)).ok()
        assertValid("UpdateCustomExercise")
        e.deleteCustom("agg-1").ok()
        assertValid("DeleteCustomExercise")
    }

    @Test
    fun `B1 workout and plan commands follow their contracts`() = runTest {
        val r = store.workoutRepository
        // A workout made on the device: CreateWorkout, with the device id as the idempotency key.
        val created = r.save(Workout("device-1", "m-mar", "Push A", listOf(item("barbell-bench-press", 7), item("dumbbell-fly", 7), item("push-up")), manualMinutes = 45)).ok()
        assertValid("CreateWorkout")
        assertEquals("agg-1", created.id)
        assertEquals("device-1", command("CreateWorkout").request.headers[MfpHeaders.IDEMPOTENCY_KEY])
        val groups = command("CreateWorkout").body!!.jsonObject["exercises"].toString()
        assertTrue("\"supersetGroup\":1" in groups && "\"loadKg\":22.3" in groups, groups)
        r.save(created.copy(name = "Push B")).ok()
        assertValid("UpdateWorkout")
        r.delete("agg-1").ok()
        assertValid("DeleteWorkout")
        val weekly = WorkoutPlan("new", "m-mar", "Semana", PlanModel.Weekly, weekly = mapOf(DayOfWeek.MONDAY to "w-1", DayOfWeek.THURSDAY to "w-2"), times = mapOf(DayOfWeek.MONDAY to LocalTime.of(7, 30)))
        r.savePlan(weekly).ok()
        assertValid("SetWorkoutPlan")
        assertNull(command("SetWorkoutPlan").body!!.jsonObject["planId"], "a new plan has no planId")
        r.savePlan(WorkoutPlan("new", "m-mar", "Ciclo", PlanModel.Cycle, cycle = listOf("w-1", null, "w-2"))).ok()
        assertValid("SetWorkoutPlan")
        r.copy(CopyScope.Workout, "w-1", "m-theo").ok()
        assertValid("CopyWorkout")
        r.copy(CopyScope.Plan, "p-1", "m-gui").ok()
        assertValid("CopyWorkout")
    }

    @Test
    fun `the plan the session moved on sends nothing, and a changed one sends its planId`() = runTest {
        val r = store.workoutRepository
        val active = r.activePlan("m-mar").ok()!!
        assertEquals(PlanModel.Cycle, active.model)
        assertEquals(listOf("w-1", null), active.cycle)
        assertEquals(0, active.lastDonePosition)
        r.savePlan(active.copy(lastDonePosition = 1)).ok()
        assertTrue(calls.none { it.name == "SetWorkoutPlan" }, "the service moves the plan on by itself")
        r.savePlan(active.copy(cycle = listOf("w-1", null, null))).ok()
        assertValid("SetWorkoutPlan")
        assertEquals(JsonPrimitive("p-1"), command("SetWorkoutPlan").body!!.jsonObject["planId"])
    }

    @Test
    fun `B1 a finished session goes with FinishWorkoutSession, once, and waits offline`() = runTest {
        val archive = HttpSessionArchive(store, cache)
        val session = CompletedSession(
            id = "s-42", memberId = "m-theo", loggedBy = "m-mar", workoutId = "w-1", workoutName = "Pull 1", date = LocalDate.of(2026, 12, 8),
            durationMinutes = 38,
            exercises = listOf(
                SessionExercise(item("pull-up", 3), listOf(SessionSet(reps = 8, loadKg = 0.0, done = true), SessionSet(reps = 6, done = true)), note = "boa"),
                SessionExercise(item("dumbbell-fly", 3), listOf(SessionSet(reps = 10, loadKg = 12.5, done = true))),
            ),
            note = "Treino leve",
            startedAt = Instant.parse("2026-12-08T11:20:00.123Z"),
            finishedAt = Instant.parse("2026-12-08T11:58:00Z"),
        )
        assertTrue(archive.save(session).ok().synced)
        assertValid("FinishWorkoutSession")
        val body = command("FinishWorkoutSession").body!!.jsonObject
        assertEquals(JsonPrimitive("m-mar"), body["recordedBy"], "a guardian logs for the dependent")
        assertEquals("s-42", command("FinishWorkoutSession").request.headers[MfpHeaders.IDEMPOTENCY_KEY])
        // No network: kept as "Não sincronizada" and sent once when it is back.
        offline = true
        assertFalse(archive.save(session.copy(id = "s-43", workoutId = null)).ok().synced)
        assertEquals(0, archive.flush())
        offline = false
        assertEquals(1, archive.flush())
        assertEquals(0, archive.flush())
        assertValid("FinishWorkoutSession")
        assertEquals(JsonNull, command("FinishWorkoutSession").body!!.jsonObject["workoutId"])
        assertEquals("s-43", command("FinishWorkoutSession").request.headers[MfpHeaders.IDEMPOTENCY_KEY])
    }

    @Test
    fun `(RF-APP-NAV-007) C02 the member selector of Treinos shows a member added after the first read`() = runTest {
        val noSession = object : com.myfamilypal.feature.workouts.domain.ActiveSessionProbe {
            override suspend fun active(memberId: String) = null
            override suspend fun discard(sessionId: String): MfpResult<Unit> = MfpResult.Success(Unit)
        }
        val useCases = com.myfamilypal.feature.workouts.application.WorkoutUseCases(store.workoutRepository, store.exercises, store.healthMembers, noSession, clock) { "id" }
        assertFalse(useCases.overview(null).ok().members.any { it.id == "m-leo" })
        // Another dependent is added in Família; Treinos, opened again, reads the family again and shows it.
        members = members.replace("""],"nextToken":null}""", """,{"memberId":"m-leo","displayName":"Leo","kind":"dependent","status":"active","isGuardianOf":false}],"nextToken":null}""")
        assertTrue(useCases.overview(null).ok().members.any { it.id == "m-leo" })
        // The other reads keep using what was read (no extra call to the family service on each of them).
        assertEquals("m-leo", store.healthMembers.viewer().ok().member("m-leo")?.id)
    }

    @Test
    fun `DIV-015 every adult is a guardian of the dependent and every health call carries X-Time-Zone`() = runTest {
        val viewer = store.healthMembers.viewer().ok()
        assertEquals("m-mar", viewer.memberId)
        assertTrue(viewer.member("m-theo")!!.guardedByViewer)
        assertTrue(HealthAccess.canManage(viewer, "m-theo"))
        val workouts = store.workoutRepository.list("m-mar").ok()
        assertEquals(LocalDate.of(2026, 12, 5), workouts.single().lastSessionOn)
        assertEquals(1, store.exercises.workoutsUsing("pull-up").ok())
        assertEquals(setOf("pull-up"), store.exercises.lastUsed("m-mar").ok().keys)
        assertTrue(store.exercises.catalog().ok().exercises.any { it.id == "fam-1" && it.secondaryMuscles == listOf("biceps") })
        // 01:30 UTC on the 6th is still the 5th in São Paulo (B3).
        val history = store.exercises.history("m-mar", "pull-up").ok().single()
        assertEquals(LocalDate.of(2026, 12, 5), history.date)
        assertEquals(listOf(8, 6), history.sets.map { it.reps })
        assertTrue(calls.isNotEmpty() && calls.all { it.request.headers[MfpHeaders.TIME_ZONE] == "America/Sao_Paulo" })
        calls.filter { it.request.method == HttpMethod.Get }.forEach { c ->
            val params = c.request.url.parameters.names().associateWith { c.request.url.parameters[it]!! }
            assertEquals(emptyList(), ContractSchemas.queryParamErrors("health", c.name, params), "${c.name} $params")
        }
    }
}
