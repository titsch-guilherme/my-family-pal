package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.testing.ContractSchemas
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.workouts.adapters.outbound.HttpHealthStore
import com.myfamilypal.feature.workouts.adapters.outbound.session.HttpSavedSessions
import com.myfamilypal.feature.workouts.domain.ExerciseCatalog
import com.myfamilypal.feature.workouts.domain.ExerciseVocabulary
import com.myfamilypal.feature.workouts.domain.session.SavedSession
import com.myfamilypal.feature.workouts.domain.session.SessionChanges
import com.myfamilypal.feature.workouts.domain.session.SessionSet
import com.myfamilypal.feature.workouts.domain.session.TakeResult
import com.myfamilypal.feature.workouts.domain.session.WorkoutTake
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.content.OutgoingContent
import io.ktor.http.headersOf
import java.time.Clock
import java.time.Instant
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertTrue
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonElement

/** RF-SAU-EXECUCAO-017 over HTTP: the summary of a saved session, and what it takes to the workout, by their contracts. */
class HttpSavedSessionsTest {
    private val json = headersOf(HttpHeaders.ContentType, "application/json")
    private var refusal: String? = null
    private var changes = """"other":false"""
    private var note = ""
    private val sent = mutableListOf<JsonElement>()

    private fun engine() = MockEngine { request ->
        when (request.url.encodedPath.substringAfterLast('/')) {
            "GetMyContext" -> respond("""{"userId":"u-1","displayName":"Marina","family":{"familyId":"f-1","name":"Silva","memberId":"m-1","kind":"adult","role":"admin"},"guardianOf":[]}""", HttpStatusCode.OK, json)
            "ListFamilyMembers" -> respond("""{"items":[{"memberId":"m-1","displayName":"Marina","kind":"adult","role":"admin","status":"active"}],"nextToken":null}""", HttpStatusCode.OK, json)
            "GetExercise" -> respond("""{"exerciseId":"fam-1","origin":"family","name":"Remada no banco","primaryMuscles":["back"],"secondaryMuscles":[],"equipment":"dumbbell_single","logType":"weight_reps","status":"active","createdBy":"m-1"}""", HttpStatusCode.OK, json)
            "GetWorkoutSessionSummary" -> respond(
                """{"sessionId":"s-9","memberId":"m-1","workoutName":"Puxar 1","performedAt":"2026-12-08T12:50:00Z","durationMinutes":48,"setCount":2,"volumeKg":380,
                "musclesPrimary":["back"],"musclesSecondary":[],
                "records":[{"exerciseId":"fam-1","exerciseName":"Remada no banco","kind":"max_load","value":20,"unit":"kg","sessionId":"s-9","achievedAt":"2026-12-08T12:50:00Z"},
                  {"exerciseId":"fam-1","exerciseName":"Remada no banco","kind":"max_session_volume","value":380,"unit":"kg","sessionId":"s-9","achievedAt":"2026-12-08T12:50:00Z"}],
                "exercises":[{"exerciseId":"fam-1","exerciseName":"Remada no banco","restSeconds":60,"supersetGroup":null,
                  "sets":[{"setIndex":1,"reps":10,"loadKg":20,"completedAt":"2026-12-08T12:20:00Z"},{"setIndex":0,"reps":10,"loadKg":18,"completedAt":"2026-12-08T12:10:00Z"},{"setIndex":2,"reps":10}]}],
                "workoutChanges":{"swaps":[{"from":"Remada curvada com barra","to":"Remada no banco"}],"rests":[{"exerciseName":"Remada no banco","restSeconds":60}],"supersets":[],$changes,"loadsDiffer":true}$note}""",
                HttpStatusCode.OK, json,
            )
            "UpdateWorkoutFromSession" -> {
                sent += Json.parseToJsonElement((request.body as OutgoingContent.ByteArrayContent).bytes().decodeToString())
                refusal?.let { respond("""{"title":"Conflito","status":409,"code":"$it"}""", HttpStatusCode.Conflict, headersOf(HttpHeaders.ContentType, "application/problem+json")) }
                    ?: respond("""{"commandId":"c-1","status":"completed","aggregateId":"s-9"}""", HttpStatusCode.OK, json)
            }
            else -> respond("{}", HttpStatusCode.NotFound, json)
        }
    }

    private val saved = HttpSavedSessions(
        HttpHealthStore(ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(), engine(), timeZone = { "America/Sao_Paulo" })), Clock.systemUTC()) {
            ExerciseCatalog(ExerciseVocabulary(emptyMap(), emptyMap(), emptyMap()), emptyList())
        },
    )

    private suspend fun open(): SavedSession = assertIs<MfpResult.Success<SavedSession>>(saved.get("s-9")).value

    @Test
    fun `(RF-SAU-EXECUCAO-017) C01 Abrir o resumo do treino salvo - lido do servico`() = runTest {
        val s = open()
        assertEquals("Puxar 1" to 48, s.workoutName to s.summary.durationMinutes)
        val e = s.exercises.single()
        // In the order they were done; the one left to do stays without the instant.
        assertEquals(listOf(18.0 to true, 20.0 to true, null to false), e.sets.map { it.loadKg to it.done })
        // The mark goes to the heaviest set; the volume of the exercise is of no single set.
        assertEquals(listOf(false, true, false), e.sets.map { it.record })
        assertEquals(1, s.summary.records)
        assertEquals("Remada curvada com barra", e.swappedFrom)
        assertEquals(listOf(SessionChanges.Rest("Remada no banco", 60)), s.changes!!.rests)
        assertTrue(s.loadsDiffer)
        assertFalse(s.canSaveAsWorkout)
        assertEquals(null, s.note)
        note = ""","note":"dormi mal""""
        assertEquals("dormi mal", open().note)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-017) C09 Linhas do que muda no treino salvo - lidas do servico`() = runTest {
        // An answer from before the fields says only that there is more.
        changes = """"other":true"""
        assertEquals(SessionChanges(listOf(SessionChanges.Swap("Remada curvada com barra", "Remada no banco")), listOf(SessionChanges.Rest("Remada no banco", 60)), emptyList(), regrouped = false, other = true), open().changes)
        changes = """"added":["Prancha"],"setCounts":[{"exerciseName":"Pullover com halter","setCount":5}],"supersetsUndone":[["Rosca direta","Rosca martelo"]],"reordered":true,"other":true"""
        val c = open().changes!!
        assertEquals(listOf("Prancha") to listOf(SessionChanges.Sets("Pullover com halter", 5)), c.added to c.sets)
        assertEquals(listOf(listOf("Rosca direta", "Rosca martelo")) to true, c.undone to c.reordered)
        assertTrue(c.any && c.other)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-017) C06 O treino mudou depois - a recusa do servico`() = runTest {
        val s = open()
        assertEquals(TakeResult.Updated, assertIs<MfpResult.Success<TakeResult>>(saved.take(s, WorkoutTake(updateWorkout = true, useTodayLoads = true))).value)
        saved.take(s, WorkoutTake(saveAsNewWorkoutName = "Peito rápido"))
        sent.forEach { body -> assertEquals(emptyList(), ContractSchemas.commandErrors("health", "UpdateWorkoutFromSession", body).toList(), "$body") }
        refusal = "workout-changed"
        assertEquals(TakeResult.WorkoutChanged, assertIs<MfpResult.Success<TakeResult>>(saved.take(s, WorkoutTake(updateWorkout = true))).value)
        refusal = "concurrent-update"
        assertIs<MfpError.Conflict>(assertIs<MfpResult.Failure>(saved.take(s, WorkoutTake(updateWorkout = true))).error)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-017) C01 a marca Recorde vai para a primeira serie de cada recorde`() {
        fun marked(sets: List<SessionSet>, vararg kinds: String) = SavedSession.markRecords(sets, kinds.toList()).withIndex().filter { it.value.record }.map { it.index }
        val sets = listOf(SessionSet(8, 20.0, done = true), SessionSet(12, 18.0, done = true), SessionSet(12, 20.0))
        assertEquals(listOf(0, 1), marked(sets, "max_load", "max_reps"))
        assertEquals(emptyList(), marked(sets, "max_session_volume"))
    }
}
