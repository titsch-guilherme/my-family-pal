package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.contracts.MfpHeaders
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.core.testing.ContractSchemas
import com.myfamilypal.core.testing.EN_US
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.core.testing.PT_BR
import com.myfamilypal.feature.workouts.adapters.outbound.ExerciseCatalogSource
import com.myfamilypal.feature.workouts.adapters.outbound.HttpHealthStore
import com.myfamilypal.feature.workouts.adapters.outbound.session.HttpSessionArchive
import com.myfamilypal.feature.workouts.domain.CopyScope
import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.ExerciseCatalog
import com.myfamilypal.feature.workouts.domain.ExerciseDraft
import com.myfamilypal.feature.workouts.domain.FreeWorkout
import com.myfamilypal.feature.workouts.domain.ExerciseVideo
import com.myfamilypal.feature.workouts.domain.HealthAccess
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.Muscles
import com.myfamilypal.feature.workouts.domain.PlanModel
import com.myfamilypal.feature.workouts.domain.PlanPlacement
import com.myfamilypal.feature.workouts.domain.PlanSlot
import com.myfamilypal.feature.workouts.domain.QuickLog
import com.myfamilypal.feature.workouts.domain.SetTarget
import com.myfamilypal.feature.workouts.domain.TimerMode
import com.myfamilypal.feature.workouts.domain.TrainingDefaults
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.WorkoutExercise
import com.myfamilypal.feature.workouts.domain.WorkoutPlan
import com.myfamilypal.feature.workouts.domain.Workouts
import com.myfamilypal.feature.workouts.domain.session.CompletedSession
import com.myfamilypal.feature.workouts.domain.session.SessionExercise
import com.myfamilypal.feature.workouts.domain.session.SessionOrigin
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
import kotlin.test.assertNotEquals
import kotlin.test.assertNull
import kotlin.test.assertTrue
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import java.io.IOException
import java.time.Clock
import java.util.Locale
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

    /** The service does the command, but its answer never arrives. */
    private var answersLost = false

    /** The status FinishWorkoutSession answers with (null: accepted). */
    private var finishRefusal: HttpStatusCode? = null

    /** The `result` FinishWorkoutSession answers with. */
    private var finishResult = "{}"

    /** The queue on the device while the service answers FinishWorkoutSession. */
    private var queuedAtFinish: String? = null

    /** The family read fails without network while the commands still go (contexts are read once). */
    private var contextOffline = false

    private val context = """{"userId":"u-1","displayName":"Marina","family":{"familyId":"f-1","name":"Silva","memberId":"m-mar","kind":"adult","role":"member"},"guardianOf":[]}"""
    private var members = """{"items":[
        {"memberId":"m-gui","displayName":"Guilherme","kind":"adult","role":"admin","status":"active"},
        {"memberId":"m-mar","displayName":"Marina","kind":"adult","role":"member","status":"active"},
        {"memberId":"m-theo","displayName":"Theo","kind":"dependent","status":"active","isGuardianOf":false}],"nextToken":null}"""
    private var workout = """{"workoutId":"w-1","memberId":"m-mar","name":"Pull 1","estimatedMinutes":40,"estimatedMinutesSource":"calculated",
        "exercises":[{"exerciseId":"pull-up","sets":[{"reps":8},{"reps":8}],"restSeconds":90,"supersetGroup":null,"exerciseName":"Barra fixa","logType":"reps","equipment":"bodyweight"}],
        "copiedFrom":null,"updatedAt":"2026-12-01T10:00:00Z"}"""
    private var plan = """{"active":{"planId":"p-1","name":"Ciclo","model":"cycle","cycle":[{"workoutId":"w-1"},{"workoutId":null}]},
        "next":{"position":1,"weekday":null,"workoutId":"w-1","workoutName":"Pull 1","restSuggestedBefore":0},"inactivePlans":[]}"""

    private fun engine() = MockEngine { request ->
        val path = request.url.encodedPath
        val name = path.substringAfterLast('/')
        val body = (request.body as? OutgoingContent.ByteArrayContent)?.bytes()?.decodeToString()?.let(Json::parseToJsonElement)
        if (contextOffline && name == "GetMyContext") throw IOException("no network")
        if (path.startsWith("/api/health/")) {
            if (offline) throw IOException("no network")
            calls += Call(request, name, body)
            if (answersLost && request.method == HttpMethod.Post) throw IOException("the answer was lost")
            if (name == "FinishWorkoutSession") queuedAtFinish = cache.get(HttpSessionArchive.KEY)
        }
        val q = request.url.parameters
        when {
            name == "GetMyContext" -> respond(context, HttpStatusCode.OK, json)
            name == "ListFamilyMembers" -> respond(members, HttpStatusCode.OK, json)
            request.method == HttpMethod.Post && name == "FinishWorkoutSession" && finishRefusal != null ->
                respond("""{"title":"Refused","status":${finishRefusal!!.value},"code":"x"}""", finishRefusal!!, headersOf(HttpHeaders.ContentType, "application/problem+json"))
            request.method == HttpMethod.Post && name == "FinishWorkoutSession" ->
                respond("""{"commandId":"c-1","status":"accepted","aggregateId":"agg-1","result":$finishResult}""", HttpStatusCode.OK, json)
            request.method == HttpMethod.Post && name == "CopyWorkout" ->
                respond("""{"commandId":"c-1","status":"accepted","aggregateId":"w-9","result":{"workoutIds":["w-9"],"planId":null}}""", HttpStatusCode.OK, json)
            request.method == HttpMethod.Post -> respond("""{"commandId":"c-1","status":"accepted","aggregateId":"agg-1"}""", HttpStatusCode.OK, json)
            name == "SearchExercises" -> respond(
                if (q["memberId"] != null) """{"items":[{"exerciseId":"pull-up","origin":"base","name":"Barra fixa","primaryMuscles":["back"],"equipment":"bodyweight","logType":"reps","lastUsedAt":"2026-12-05T18:00:00Z"}],"nextToken":null}"""
                else """{"items":[{"exerciseId":"fam-1","origin":"family","name":"Remada no banco","primaryMuscles":["back"],"equipment":"dumbbell_single","logType":"weight_reps"}],"nextToken":null}""",
                HttpStatusCode.OK, json,
            )
            name == "GetExercise" && q["exerciseId"] == "fam-2" -> respond("""{"exerciseId":"fam-2","origin":"family","name":"Remo na garagem","primaryMuscles":[],"secondaryMuscles":[],"equipment":"machine","logType":"duration","timerMode":"stopwatch","status":"active","createdBy":"m-gui"}""", HttpStatusCode.OK, json)
            name == "GetExercise" -> respond("""{"exerciseId":"fam-1","origin":"family","name":"Remada no banco","primaryMuscles":["back"],"secondaryMuscles":["biceps"],"equipment":"dumbbell_single","logType":"weight_reps","status":"active","createdBy":"m-gui","video":{"url":"https://youtu.be/abc123XYZ_0","addedBy":"m-mar","addedAt":"2026-12-08T01:30:00Z"}}""", HttpStatusCode.OK, json)
            name == "ListWorkouts" -> respond(if (q["memberId"] == "m-mar") """{"items":[{"workoutId":"w-1","name":"Pull 1","exerciseCount":1,"estimatedMinutes":40,"lastSessionAt":"2026-12-05T18:00:00Z","inActivePlan":true}],"nextToken":null}""" else """{"items":[],"nextToken":null}""", HttpStatusCode.OK, json)
            name == "GetWorkout" && q["workoutId"] == "w-1" -> respond(workout, HttpStatusCode.OK, json)
            name == "ListWorkoutPlans" -> respond("""{"active":null,"saved":[{"planId":"p-9","memberId":"m-gui","name":"Corpo todo","model":"weekly","days":7,"workouts":1,"rests":6,
                "updatedAt":"2026-11-02T01:00:00Z","positions":[{"weekday":"mon","workoutId":"w-5","workoutName":"Corpo todo A","exerciseCount":6},{"weekday":"tue","workoutId":null}]}],
                "freeWorkouts":[{"workoutId":"w-1","name":"Pull 1","exerciseCount":1,"estimatedMinutes":40,"lastSessionAt":null}]}""", HttpStatusCode.OK, json)
            name == "GetTrainingDefaults" -> respond("""{"sets":4,"reps":10,"durationSeconds":45,"restSeconds":120,"updatedAt":null}""", HttpStatusCode.OK, json)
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
        override suspend fun clearExcept(keep: Set<String>) { map.keys.retainAll(keep) }
    }

    private var user: String? = "u-1"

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
    fun `(RF-SAU-EXERCICIO-001) C03 Busca no idioma do app depois de trocar o idioma com o app aberto (DIV-2295)`() = runTest {
        val kept = HttpHealthStore(ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(), engine(), timeZone = { "America/Sao_Paulo" })), clock, baseCatalog = ExerciseCatalogSource::load)
        suspend fun row() = kept.exercises.catalog().ok().let { c ->
            assertEquals(c.exercises.first { it.id == "barbell-bent-over-row" }, kept.exercises.get("barbell-bent-over-row").ok(), "the detail follows the list")
            c.exercises.first { it.id == "barbell-bent-over-row" }.name to c.vocabulary.muscles[Muscles.BACK]
        }
        val before = Locale.getDefault()
        try {
            Locale.setDefault(PT_BR)
            val portuguese = row()
            Locale.setDefault(EN_US)
            assertEquals("Barbell bent-over row" to "Back", row())
            Locale.setDefault(PT_BR)
            assertEquals(portuguese, row(), "and back")
            assertTrue(portuguese.first.startsWith("Remada"), portuguese.first)
        } finally {
            Locale.setDefault(before)
        }
    }

    @Test
    fun `(RF-SAU-EXERCICIO-007) the family video is read from the service and changed by its contract`() = runTest {
        val e = store.exercises
        assertEquals(ExerciseVideo("https://youtu.be/abc123XYZ_0", "m-mar", LocalDate.of(2026, 12, 7)), e.video("fam-1").ok(), "the day is the one of the person's time zone")
        val url = "https://youtu.be/zzz123XYZ_9"
        assertEquals(ExerciseVideo(url, "m-mar", LocalDate.of(2026, 12, 8)), e.setVideo("fam-1", url).ok(), "added by whoever is signed in")
        assertValid("SetExerciseVideo")
        assertEquals(JsonPrimitive(url), command("SetExerciseVideo").body!!.jsonObject["url"])
        assertNull(e.setVideo("fam-1", null).ok())
        assertValid("SetExerciseVideo")
        assertEquals(JsonNull, command("SetExerciseVideo").body!!.jsonObject["url"])
    }

    /** What the service answers for w-1 with the exercises in [order]: it keeps their order and no id for them. */
    private fun workoutOf(vararg order: String) = """{"workoutId":"w-1","memberId":"m-mar","name":"Pull 1","estimatedMinutes":40,"estimatedMinutesSource":"calculated",
        "exercises":[${order.joinToString { """{"exerciseId":"$it","sets":[{"reps":12}],"restSeconds":90,"supersetGroup":null,"exerciseName":"$it","logType":"weight_reps","equipment":"barbell"}""" }}],
        "copiedFrom":null,"updatedAt":"2026-12-01T10:00:00Z"}"""

    @Test
    fun `(RF-SAU-TREINO-012) C02 Mover para cima e depois para baixo mexe no mesmo exercicio (DIV-2293)`() = runTest {
        val r = store.workoutRepository
        workout = workoutOf("row", "curl", "pushdown")
        val before = r.get("w-1").ok()
        val curl = before.exercises[1].id
        val up = r.save(before.copy(exercises = Workouts.move(before.exercises, curl, up = true))).ok()
        assertEquals(listOf("curl", "row", "pushdown"), up.exercises.map { it.exerciseId })

        workout = workoutOf("curl", "row", "pushdown")
        val read = r.get("w-1").ok()
        assertEquals(up.exercises.map { it.id }, read.exercises.map { it.id }, "the service reads the same ids the screen kept")
        assertEquals(listOf("row", "curl", "pushdown"), Workouts.move(read.exercises, up.exercises.first().id, up = false).map { it.exerciseId })
    }

    @Test
    fun `(RF-SAU-TREINO-012) C02 O mesmo exercicio duas vezes no treino tem um id para cada vez (DIV-2293)`() = runTest {
        val r = store.workoutRepository
        workout = workoutOf("curl", "row", "curl")
        val before = r.get("w-1").ok()
        assertEquals(3, before.exercises.map { it.id }.toSet().size)
        val moved = r.save(before.copy(exercises = Workouts.move(before.exercises, before.exercises[2].id, up = true))).ok()
        workout = workoutOf("curl", "curl", "row")
        assertEquals(r.get("w-1").ok().exercises.map { it.id }, moved.exercises.map { it.id })
    }

    @Test
    fun `B1 workout and plan commands follow their contracts`() = runTest {
        val r = store.workoutRepository
        // A workout made on the device: CreateWorkout, with the device id as the idempotency key.
        val created = r.save(Workout("device-1", "m-mar", "Push A", listOf(item("barbell-bench-press", 7), item("dumbbell-fly", 7), item("push-up")), manualMinutes = 45)).ok()
        assertValid("CreateWorkout")
        assertEquals("agg-1", created.id)
        assertEquals(listOf(1, 1, null), created.exercises.map { it.supersetGroup }, "the numbers the next read gives (DIV-2297)")
        assertEquals("device-1", command("CreateWorkout").request.headers[MfpHeaders.IDEMPOTENCY_KEY])
        val groups = command("CreateWorkout").body!!.jsonObject["exercises"].toString()
        assertTrue("\"supersetGroup\":1" in groups && "\"loadKg\":22.25" in groups, groups)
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
        // "Registrar como feito" (RF-SAU-TREINO-007 C04): no sets; without a duration the field is left out.
        r.logDone(QuickLog("s-quick", "m-mar", "w-1", Instant.parse("2026-12-08T11:14:00Z"), 62)).ok()
        assertValid("LogWorkoutSession")
        // The key is not the session id: changed and sent again after a lost answer, it would be refused (409).
        assertNotEquals("s-quick", command("LogWorkoutSession").request.headers[MfpHeaders.IDEMPOTENCY_KEY])
        r.logDone(QuickLog("s-quick-2", "m-mar", "w-1", Instant.parse("2026-12-08T11:14:00Z"), null)).ok()
        assertValid("LogWorkoutSession")
    }

    @Test
    fun `DIV-2099 a creation sent again after a lost answer goes with the same key, so nothing is made twice`() = runTest {
        val r = store.workoutRepository
        fun workout() = Workout("device-${System.nanoTime()}", "m-mar", "Push A", listOf(item("push-up")))
        val draft = ExerciseDraft("Remada", listOf("back"), emptyList(), "machine", LogType.WeightReps)
        val creations = mapOf<String, suspend () -> MfpResult<*>>(
            "CreateWorkout" to { r.create(workout(), null) },
            "CreateCustomExercise" to { store.exercises.createCustom(draft) },
            "CopyWorkout" to { r.copy(CopyScope.Workout, "w-1", "m-theo") },
            "SetWorkoutPlan" to { r.savePlan(WorkoutPlan("new-${System.nanoTime()}", "m-mar", "Ciclo novo", PlanModel.Cycle, cycle = listOf("w-1"))) },
        )
        for ((name, create) in creations) {
            fun keys() = calls.filter { it.name == name }.map { it.request.headers[MfpHeaders.IDEMPOTENCY_KEY] }
            answersLost = true
            assertIs<MfpResult.Failure>(create())
            answersLost = false
            create().ok()
            assertEquals(1, keys().toSet().size, "$name again is the same creation")
            create().ok()
            if (name != "SetWorkoutPlan") assertEquals(2, keys().toSet().size, "$name after an answer is a new creation")
        }
    }

    @Test
    fun `DIV-2174 DIV-2175 removing a day and choosing a plan again after a lost answer go with the same key`() = runTest {
        val r = store.workoutRepository
        fun keys(name: String) = calls.filter { it.name == name }.map { it.request.headers[MfpHeaders.IDEMPOTENCY_KEY] }
        val plan = WorkoutPlan("p-1", "m-mar", "Ciclo", PlanModel.Cycle, cycle = listOf("w-1", "w-2", "w-1"))
        answersLost = true
        assertIs<MfpResult.Failure>(r.removeFromPlan(plan, 0))
        assertIs<MfpResult.Failure>(r.removeFromPlan(plan, 0))
        assertIs<MfpResult.Failure>(r.removeFromPlan(plan.copy(cycle = listOf("w-2", "w-1")), 0))
        assertValid("RemoveWorkoutFromPlan")
        val (first, again, nextDay) = keys("RemoveWorkoutFromPlan")
        assertEquals(first, again, "the same day of the same plan")
        assertNotEquals(first, nextDay, "the plan without it: another day")

        val week = WorkoutPlan("p-3", "m-mar", "Semana", PlanModel.Weekly, weekly = mapOf(DayOfWeek.MONDAY to "w-1", DayOfWeek.TUESDAY to "w-2"))
        repeat(2) { assertIs<MfpResult.Failure>(r.removeFromPlan(week, 0)) }
        assertIs<MfpResult.Failure>(r.removeFromPlan(week.copy(weekly = week.weekly + (DayOfWeek.MONDAY to "w-3")), 0))
        val (monday, mondayAgain, newMonday) = keys("RemoveWorkoutFromPlan").drop(3)
        assertEquals(monday, mondayAgain, "the same day of the same week")
        assertNotEquals(monday, newMonday, "another workout was put on that day meanwhile")

        assertIs<MfpResult.Failure>(r.choosePlan("m-mar", "p-2"))
        answersLost = false
        r.choosePlan("m-mar", "p-2").ok()
        r.choosePlan("m-mar", "p-2").ok()
        assertEquals(2, keys("ChooseWorkoutPlan").toSet().size, "one copy for the lost answer, another when asked again")
        assertEquals(keys("ChooseWorkoutPlan")[0], keys("ChooseWorkoutPlan")[1])
    }

    @Test
    fun `(RF-SAU-TREINO-008) C01 the plan says who built it - a member, the team, or nobody`() = runTest {
        val base = plan
        suspend fun builtBy(author: String): String? {
            plan = base.replace(""""model":"cycle",""", """"model":"cycle","createdBy":"$author",""")
            return store.workoutRepository.activePlan("m-mar").ok()!!.builtBy
        }
        assertEquals("Guilherme", builtBy("m-gui"))
        assertEquals("Equipe My Family Pal", builtBy("Equipe My Family Pal"))
        assertNull(builtBy("m-mar"), "their own plan")
        assertNull(builtBy("m-gone"), "no longer in the family: only the id is known")
        assertNull(store.also { plan = base }.workoutRepository.activePlan("m-mar").ok()!!.builtBy, "a service that does not say it yet")
    }

    @Test
    fun `(RF-SAU-TREINO-003) C06 C07 the new workout takes its place in the plan, or none`() = runTest {
        val r = store.workoutRepository
        val workout = Workout("device-2", "m-mar", "Treino D", listOf(item("push-up")))
        fun placement() = command("CreateWorkout").body!!.jsonObject["placement"]?.toString()
        assertEquals("agg-1", r.create(workout, PlanPlacement.CycleEnd).ok().id)
        assertValid("CreateWorkout")
        assertEquals("""{"cycle":"end"}""", placement())
        assertEquals("device-2", command("CreateWorkout").request.headers[MfpHeaders.IDEMPOTENCY_KEY])
        r.create(workout, PlanPlacement.Weekday(DayOfWeek.TUESDAY)).ok()
        assertValid("CreateWorkout")
        assertEquals("""{"weekday":"tue"}""", placement())
        r.create(workout, null).ok()
        assertValid("CreateWorkout")
        assertNull(placement(), "a free workout")
    }

    @Test
    fun `(RF-SAU-TREINO-017) (RF-SAU-TREINO-018) the plan commands follow their contracts`() = runTest {
        val r = store.workoutRepository
        r.removeFromPlan(r.activePlan("m-mar").ok()!!, 0).ok()
        assertValid("RemoveWorkoutFromPlan")
        assertEquals(JsonPrimitive(0), command("RemoveWorkoutFromPlan").body!!.jsonObject["position"])
        r.removeFromPlan(WorkoutPlan("p-2", "m-mar", "Semana", PlanModel.Weekly, weekly = mapOf(DayOfWeek.MONDAY to "w-1", DayOfWeek.WEDNESDAY to "w-2")), 2).ok()
        assertValid("RemoveWorkoutFromPlan")
        assertEquals(JsonPrimitive("wed"), command("RemoveWorkoutFromPlan").body!!.jsonObject["weekday"])
        r.archivePlan("p-1").ok()
        assertValid("ArchiveWorkoutPlan")
        r.choosePlan("m-mar", "p-1").ok()
        assertValid("ChooseWorkoutPlan")
        r.deletePlan("p-1").ok()
        assertValid("DeleteWorkoutPlan")
    }

    @Test
    fun `(RF-SAU-TREINO-018) C01 the plans of the family are read with their days`() = runTest {
        val shelf = store.workoutRepository.shelf("m-mar").ok()
        assertNull(shelf.active)
        val saved = shelf.saved.single()
        assertEquals(PlanModel.Weekly, saved.model)
        assertEquals(LocalDate.of(2026, 11, 1), saved.updatedOn, "the day in the member's time zone")
        assertEquals(listOf(PlanSlot(DayOfWeek.MONDAY, "Corpo todo A", 6), PlanSlot(DayOfWeek.TUESDAY, null)), saved.slots)
        assertEquals(listOf(FreeWorkout("w-1", "Pull 1", 1, 40, null)), shelf.free)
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
    fun `(RF-SAU-EXECUCAO-008) C07 O treino mudou durante a sessão - quando o treino mudou e o que o servico respondeu`() = runTest {
        assertEquals(Instant.parse("2026-12-01T10:00:00Z"), store.workoutRepository.get("w-1").ok().updatedAt)
        val archive = HttpSessionArchive(store, cache) { user }
        assertEquals(null, archive.save(fixtureSession).ok().workoutUpdated, "a service that does not say it yet")
        finishResult = """{"workoutUpdated":false}"""
        assertEquals(false, archive.save(fixtureSession).ok().workoutUpdated)
        finishResult = """{"workoutUpdated":true}"""
        assertEquals(true, archive.save(fixtureSession).ok().workoutUpdated)
    }

    @Test
    fun `B1 a finished session goes with FinishWorkoutSession, once, and waits offline`() = runTest {
        val archive = HttpSessionArchive(store, cache) { user }
        val session = CompletedSession(
            id = "s-42", memberId = "m-theo", loggedBy = "m-mar", workoutId = "w-1", workoutName = "Pull 1", date = LocalDate.of(2026, 12, 8),
            durationMinutes = 38,
            exercises = listOf(
                SessionExercise(item("pull-up", 3), listOf(SessionSet(reps = 8, loadKg = 0.0, done = true, completedAt = Instant.parse("2026-12-08T11:25:00Z")), SessionSet(reps = 6, done = true, completedAt = Instant.parse("2026-12-08T11:30:00Z"))), note = "boa"),
                SessionExercise(item("dumbbell-fly", 3), listOf(SessionSet(reps = 10, loadKg = 12.5, done = true, completedAt = Instant.parse("2026-12-08T11:40:00Z")))),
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
        assertEquals(0, archive.flush().size)
        offline = false
        assertEquals(1, archive.flush().size)
        assertEquals(0, archive.flush().size)
        assertValid("FinishWorkoutSession")
        assertEquals(JsonNull, command("FinishWorkoutSession").body!!.jsonObject["workoutId"])
        assertEquals("s-43", command("FinishWorkoutSession").request.headers[MfpHeaders.IDEMPOTENCY_KEY])
    }

    @Test
    fun `(RF-APP-DADOS-005) C03 Trabalho em andamento previsto em requisito - the sets logged offline wait on the device and go when the connection returns`() = runTest {
        offline = true
        assertFalse(HttpSessionArchive(store, cache) { user }.save(fixtureSession).ok().synced)
        assertTrue(cache.get(HttpSessionArchive.KEY).orEmpty().contains(fixtureSession.id), "the sets are kept on the device")
        assertTrue(calls.none { it.name == "FinishWorkoutSession" })
        // The connection returns after the app was closed: another archive over the same storage sends them.
        offline = false
        assertEquals(1, HttpSessionArchive(store, cache) { user }.flush().size)
        assertValid("FinishWorkoutSession")
        val sent = command("FinishWorkoutSession")
        assertEquals(fixtureSession.id, sent.request.headers[MfpHeaders.IDEMPOTENCY_KEY])
        val sets = sent.body!!.jsonObject["exercises"]!!.jsonArray.sumOf { e -> e.jsonObject["sets"]!!.jsonArray.count { "completedAt" in it.jsonObject } }
        assertEquals(fixtureSession.exercises.sumOf { e -> e.sets.count { it.done } }, sets, "every set logged offline went")
    }

    /** The fixed session of the shared fixture `codigo/contratos/health/fixtures` (cr01 SAU-017). */
    private val fixtureSession = CompletedSession(
        id = "S-FIXTURE-ANDROID", memberId = "guilherme", loggedBy = "guilherme", workoutId = null, workoutName = "Treino livre",
        date = LocalDate.of(2026, 12, 8), durationMinutes = 40,
        exercises = listOf(
            SessionExercise(
                item("barbell-bench-press").copy(restSeconds = 90, supersetGroup = null, note = null, name = ""),
                listOf(
                    SessionSet(reps = 10, loadKg = 60.0, done = true, completedAt = Instant.parse("2026-12-08T10:05:00Z")),
                    SessionSet(reps = 10, loadKg = 60.0),
                    SessionSet(reps = 8, loadKg = 62.5, done = true, completedAt = Instant.parse("2026-12-08T10:12:00Z")),
                ),
            ),
            SessionExercise(
                item("plank").copy(restSeconds = 60, supersetGroup = null, note = null, name = ""),
                listOf(SessionSet(durationSeconds = 45, done = true, completedAt = Instant.parse("2026-12-08T10:20:00Z"))),
            ),
        ),
        note = null,
        startedAt = Instant.parse("2026-12-08T10:00:00Z"),
        finishedAt = Instant.parse("2026-12-08T10:40:00Z"),
    )

    /** Same JSON value whatever the spelling of a number (60, 60.0, 6E+1). */
    private fun canonical(e: JsonElement): Any? = when (e) {
        is kotlinx.serialization.json.JsonObject -> e.mapValues { canonical(it.value) }
        is kotlinx.serialization.json.JsonArray -> e.map(::canonical)
        is JsonNull -> null
        is JsonPrimitive -> if (e.isString) e.content else e.content.toBigDecimalOrNull()?.stripTrailingZeros() ?: e.content
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C07 O treino mudou durante a sessão - a versão do treino vai só quando o serviço a deu (DIV-2349)`() = runTest {
        assertEquals(null, store.workoutRepository.get("w-1").ok().version, "a service of before")
        assertTrue("workoutVersion" !in HttpSessionArchive.body(fixtureSession.copy(workoutId = "w-1")), "which refuses a field it does not know")
        workout = workout.replace("\"updatedAt\"", "\"version\":3,\"updatedAt\"")
        val read = store.workoutRepository.get("w-1").ok()
        assertEquals(3, read.version)
        assertEquals(null, store.workoutRepository.save(read.copy(name = "Pull 1B")).ok().version, "the version read is not of the new content")
        val sent = HttpSessionArchive.body("f-1", fixtureSession.copy(workoutId = "w-1", workoutVersion = 3))
        assertEquals(JsonPrimitive(3), sent["workoutVersion"])
        assertEquals(emptyList(), ContractSchemas.commandErrors("health", "FinishWorkoutSession", sent).toList())
        assertTrue("workoutVersion" !in HttpSessionArchive.body(fixtureSession.copy(workoutVersion = 3)), "a free workout has none")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-009) C02 the Finish body is the shared fixture the service accepts`() {
        val file = java.io.File(ContractSchemas.root, "health/fixtures/FinishWorkoutSession.android.json")
        val fixture = Json.parseToJsonElement(file.readText()).jsonObject["body"]!!.jsonObject
        val body = HttpSessionArchive.body(fixtureSession)
        assertEquals(
            canonical(fixture), canonical(body),
            "The body changed: if the service accepts the new one (rf-sau-execucao-contrato.test.ts), write it to ${file.path}",
        )
        assertTrue(ContractSchemas.commandErrors("health", "FinishWorkoutSession", HttpSessionArchive.body("f-1", fixtureSession)).isEmpty())
    }

    @Test
    fun `cr01 SAU-001 SAU-010 every set goes with its own position, and only the done ones say when they were logged`() {
        val sets = HttpSessionArchive.body(fixtureSession)["exercises"]!!.let { it as kotlinx.serialization.json.JsonArray }[0].jsonObject["sets"].toString()
        assertTrue(listOf(0, 1, 2).all { "\"setIndex\":$it" in sets }, sets)
        assertEquals(2, sets.split("\"completedAt\"").size - 1, "the set not done goes without the time (DIV-165): $sets")
        assertTrue("\"loadKg\":60," in sets && "\"loadKg\":62.5" in sets, sets)
        assertTrue("\"completedAt\":\"2026-12-08T10:12:00Z\"" in sets, sets)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C02 the Finish says which exercise of the workout a swapped one replaces, and that an added one replaces none`() {
        val e = fixtureSession.exercises.first()
        val session = fixtureSession.copy(
            exercises = listOf(e, e.copy(origin = SessionOrigin.Swapped, swappedFrom = "Prancha", swappedFromId = "plank"), e.copy(origin = SessionOrigin.Added)),
        )
        val (same, swapped, added) = HttpSessionArchive.body(session)["exercises"]!!.jsonArray.map { it.jsonObject }
        assertFalse("replacesExerciseId" in same)
        assertEquals(JsonPrimitive("plank"), swapped["replacesExerciseId"])
        assertEquals(JsonNull, added["replacesExerciseId"])
        assertTrue(ContractSchemas.commandErrors("health", "FinishWorkoutSession", HttpSessionArchive.body("f-1", session)).isEmpty())
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C09 the Finish says which exercise gave its place to another with its sets done`() {
        val e = fixtureSession.exercises.first()
        val taker = e.copy(item = item("plank"), placeId = e.place, origin = SessionOrigin.Swapped, swappedFromId = e.item.exerciseId)
        val session = fixtureSession.copy(exercises = listOf(e, taker))
        val (old, new) = HttpSessionArchive.body(session)["exercises"]!!.jsonArray.map { it.jsonObject }
        assertEquals(JsonPrimitive(true), old["replaced"])
        assertFalse("replaced" in new)
        assertEquals(JsonPrimitive(e.item.exerciseId), new["replacesExerciseId"])
        assertTrue(ContractSchemas.commandErrors("health", "FinishWorkoutSession", HttpSessionArchive.body("f-1", session)).isEmpty())
    }

    @Test
    fun `cr01 SAU-005 the options of the summary go in the Finish itself`() = runTest {
        val archive = HttpSessionArchive(store, cache) { user }
        val options = com.myfamilypal.feature.workouts.domain.session.SaveOptions(updateWorkout = true, useTodayLoads = true)
        assertTrue(archive.save(fixtureSession.copy(id = "s-50", workoutId = "w-1", options = options)).ok().synced)
        assertValid("FinishWorkoutSession")
        val body = command("FinishWorkoutSession").body!!.jsonObject
        assertEquals(JsonPrimitive(true), body["updateWorkout"])
        assertEquals(JsonPrimitive(true), body["useTodayLoadsAsTargets"])
        archive.save(fixtureSession.copy(id = "s-51", options = com.myfamilypal.feature.workouts.domain.session.SaveOptions(saveAsNewWorkout = " Peito leve "))).ok()
        assertEquals(JsonPrimitive("Peito leve"), command("FinishWorkoutSession").body!!.jsonObject["saveAsNewWorkoutName"])
        assertTrue(calls.none { it.name == "UpdateWorkout" || it.name == "CreateWorkout" })
    }

    @Test
    fun `cr01 SAU-004 a session saved before the family was read waits with its body`() = runTest {
        contextOffline = true
        val archive = HttpSessionArchive(store, cache) { user }
        assertFalse(archive.save(fixtureSession).ok().synced)
        contextOffline = false
        assertEquals(1, archive.flush().size, "sent once the family is read")
        assertValid("FinishWorkoutSession")
        assertEquals(0, archive.flush().size)
    }

    @Test
    fun `cr01 SAU-004 the queue keeps a session the service could not take now and drops one it refused`() = runTest {
        val archive = HttpSessionArchive(store, cache) { user }
        finishRefusal = HttpStatusCode.ServiceUnavailable
        assertFalse(archive.save(fixtureSession).ok().synced, "a failure of the service waits")
        assertEquals(0, archive.flush().size)
        finishRefusal = HttpStatusCode.UnprocessableEntity
        assertEquals(0, archive.flush().size, "a refusal of the body itself would come back the same")
        finishRefusal = null
        assertEquals(0, archive.flush().size, "and left the queue")
    }

    @Test
    fun `DEC-445 another account on the device does not send the queue, its owner does`() = runTest {
        val archive = HttpSessionArchive(store, cache) { user }
        offline = true
        assertFalse(archive.save(fixtureSession).ok().synced)
        offline = false
        user = "u-2"
        assertEquals(0, archive.flush().size)
        user = "u-1"
        assertEquals(1, archive.flush().size)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-009) C02 the session is in the queue before it is sent and leaves with the answer`() = runTest {
        val archive = HttpSessionArchive(store, cache) { user }
        assertTrue(archive.save(fixtureSession).ok().synced)
        assertTrue(fixtureSession.id in queuedAtFinish.orEmpty(), "an app closed now sends it again")
        assertFalse(fixtureSession.id in cache.get(HttpSessionArchive.KEY).orEmpty())
        finishRefusal = HttpStatusCode.UnprocessableEntity
        assertIs<MfpResult.Failure>(archive.save(fixtureSession))
        assertFalse(fixtureSession.id in cache.get(HttpSessionArchive.KEY).orEmpty(), "a refused save goes back to the person, not to the queue")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-009) C02 a copy older than the open session is dropped, not sent`() = runTest {
        val archive = HttpSessionArchive(store, cache) { user }
        offline = true
        archive.save(fixtureSession).ok()
        offline = false
        calls.clear()
        assertTrue(archive.flush { id, _ -> id == fixtureSession.id }.isEmpty())
        assertTrue(calls.none { it.name == "FinishWorkoutSession" })
        assertEquals(0, archive.flush().size, "and left the queue")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-009) C02 a discarded session leaves the queue and the others stay`() = runTest {
        val archive = HttpSessionArchive(store, cache) { user }
        offline = true
        archive.save(fixtureSession).ok()
        archive.save(fixtureSession.copy(id = "s-other")).ok()
        offline = false
        archive.drop(fixtureSession.id)
        assertEquals(setOf("s-other"), archive.flush())
    }

    @Test
    fun `cr01 SAU-004 a queue kept by an older build is still sent`() = runTest {
        cache.put(HttpSessionArchive.KEY, """{"s-old":${HttpSessionArchive.body("f-1", fixtureSession.copy(id = "s-old"))}}""")
        val archive = HttpSessionArchive(store, cache) { user }
        assertEquals(1, archive.flush().size)
        assertEquals("s-old", command("FinishWorkoutSession").request.headers[MfpHeaders.IDEMPOTENCY_KEY])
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

    @Test
    fun `(RF-SAU-TREINO-019) C04 the defaults are asked for the owner of the workout, as GetTrainingDefaults v1 wants`() = runTest {
        assertEquals(TrainingDefaults(sets = 4, reps = 10, durationSeconds = 45, restSeconds = 120), store.workoutRepository.trainingDefaults("m-mar").ok())
        val params = calls.last { it.name == "GetTrainingDefaults" }.request.url.parameters.entries().associate { it.key to it.value.first() }
        assertEquals("m-mar", params["memberId"])
        assertTrue(ContractSchemas.queryParamErrors("health", "GetTrainingDefaults", params).isEmpty())
    }

    @Test
    fun `(RF-SAU-TREINO-019) C08 a family exercise with the stopwatch enters with 1 x 20 min and the rest of the defaults`() = runTest {
        val exercise = store.exercises.get("fam-2").ok()
        val added = Workouts.newExercise("x", exercise, store.workoutRepository.trainingDefaults("m-mar").ok())
        assertEquals(TimerMode.Stopwatch, added.timer)
        assertEquals(listOf(SetTarget(durationSeconds = 1200)), added.sets)
        assertEquals(120, added.restSeconds)
    }
}
