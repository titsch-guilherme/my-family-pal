package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.workouts.adapters.outbound.HttpHealthStore
import com.myfamilypal.feature.workouts.adapters.outbound.session.HttpSessionArchive
import com.myfamilypal.feature.workouts.domain.ExerciseCatalog
import com.myfamilypal.feature.workouts.domain.ExerciseVocabulary
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.session.CompletedSession
import com.myfamilypal.feature.workouts.sessao.SessionWorld
import com.myfamilypal.feature.workouts.sessao.ok
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.content.OutgoingContent
import io.ktor.http.headersOf
import java.io.IOException
import java.time.Clock
import java.time.LocalDate
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertTrue
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.CoroutineStart
import kotlinx.coroutines.async
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import org.junit.Test

/**
 * DIV-2090: the store of the workouts lives as long as the app, so what it knows of a person leaves with their account.
 * Before, whoever signed in next on the same phone could be taken for the previous person, with that person's family.
 */
class AccountSwitchTest {
    private var member = "m-ana"
    private var offline = false

    /** Holds the answer to [heldName], with the account that asked, until completed. */
    private var gate: CompletableDeferred<Unit>? = null
    private var heldName = ""
    private val asked = CompletableDeferred<Unit>()
    private val calls = mutableListOf<Pair<String, String?>>()

    /** The family of each finished workout sent. */
    private val finished = mutableListOf<String>()

    /** Each member has a family of their own, with one exercise ("x-<member>") used in one workout ("w-<member>"). */
    private val store = HttpHealthStore(
        ApiClient(
            MfpHttpClient.create(
                AppConfig(Environment.Dev, "https://dev.example.test", "test", debug = true), FakeSessionProvider(),
                MockEngine { request ->
                    if (offline) throw IOException("no network")
                    val id = member
                    val name = request.url.encodedPath.substringAfterLast('/')
                    calls += name to request.url.parameters["familyId"]
                    if (name == heldName) gate?.let { asked.complete(Unit); it.await() }
                    if (name == HttpSessionArchive.NAME) {
                        val body = (request.body as OutgoingContent.ByteArrayContent).bytes().decodeToString()
                        val family = Json.parseToJsonElement(body).jsonObject.getValue("familyId").jsonPrimitive.content
                        finished += family
                        // The service refuses a family the person is not in, and a refusal takes the workout out of the queue.
                        if (family != "f-$id") {
                            return@MockEngine respond(
                                """{"title":"Forbidden","status":403,"code":"not-a-family-member"}""", HttpStatusCode.Forbidden,
                                headersOf(HttpHeaders.ContentType, "application/problem+json"),
                            )
                        }
                    }
                    respond(answer(name, id), HttpStatusCode.OK, headersOf(HttpHeaders.ContentType, "application/json"))
                },
                timeZone = { "America/Sao_Paulo" },
            ),
        ),
        Clock.systemUTC(),
    ) { ExerciseCatalog(ExerciseVocabulary(emptyMap(), emptyMap(), emptyMap()), emptyList()) }

    private fun answer(name: String, id: String): String = when (name) {
        "GetMyContext" -> """{"userId":"u-$id","displayName":"$id","family":{"familyId":"f-$id","name":"F","memberId":"$id","kind":"adult","role":"admin"},"guardianOf":[]}"""
        "ListFamilyMembers" -> """{"items":[{"memberId":"$id","displayName":"$id","kind":"adult","role":"admin","status":"active"}],"nextToken":null}"""
        "SearchExercises" -> """{"items":[{"exerciseId":"x-$id","origin":"family","name":"X","primaryMuscles":["chest"],"equipment":"cable","logType":"weight_reps"}],"nextToken":null}"""
        "GetExercise" -> """{"exerciseId":"x-$id","origin":"family","name":"X","primaryMuscles":["chest"],"secondaryMuscles":[],"equipment":"cable","logType":"weight_reps","status":"active"}"""
        "ListWorkouts" -> """{"items":[],"nextToken":null}"""
        else -> """{"commandId":"c-1","status":"accepted","aggregateId":"w-new"}"""
    }

    private suspend fun viewer() = store.healthMembers.viewer().ok().memberId

    /** Ana asks, signs out before the answer arrives, and Bruno enters. */
    private fun lateAnswer(name: String, ask: suspend () -> Unit, then: suspend () -> Unit) = runTest {
        heldName = name
        val answer = CompletableDeferred<Unit>().also { gate = it }
        val late = async(start = CoroutineStart.UNDISPATCHED) { ask() }
        asked.await()
        store.healthMembers.signedOut()
        member = "m-bruno"
        gate = null
        answer.complete(Unit)
        late.await()
        then()
    }

    @Test
    fun `(RF-SAU-TREINO-001) DIV-2090 depois de sair, quem entra e visto como a propria pessoa`() = runTest {
        assertEquals("m-ana", viewer())
        store.healthMembers.signedOut()
        member = "m-bruno"
        assertEquals("m-bruno", viewer())
        store.workoutRepository.list("m-bruno").ok()
        assertEquals("f-m-bruno", calls.last { it.first == "ListWorkouts" }.second)
    }

    @Test
    fun `(RF-SAU-TREINO-001) DIV-2090 sem conexao, quem entra nao recebe a pessoa anterior`() = runTest {
        viewer()
        offline = true
        // The same account still opens with what was read.
        assertEquals("m-ana", viewer())
        store.healthMembers.signedOut()
        assertIs<MfpResult.Failure>(store.healthMembers.viewer())
    }

    @Test
    fun `(RF-SAU-TREINO-001) DIV-2090 a leitura que estava a caminho ao sair nao traz a conta anterior de volta`() =
        lateAnswer("ListFamilyMembers", ask = { viewer() }) { assertEquals("m-bruno", viewer()) }

    @Test
    fun `DIV-2090 os exercicios que chegam depois da saida nao ficam para a conta seguinte`() =
        lateAnswer("GetExercise", ask = { store.exercises.catalog() }) {
            assertIs<MfpResult.Success<*>>(store.exercises.get("x-m-bruno"))
            calls.clear()
            // Ana's exercise is asked again, not answered from what was kept.
            store.exercises.get("x-m-ana")
            assertEquals(listOf<Pair<String, String?>>("GetExercise" to "f-m-bruno"), calls)
        }

    @Test
    fun `DIV-2090 um treino criado pela conta anterior nao e conhecido da seguinte`() = runTest {
        store.workoutRepository.save(Workout("w-new", "m-ana", "A", emptyList())).ok()
        store.healthMembers.signedOut()
        member = "m-bruno"
        calls.clear()
        store.workoutRepository.save(Workout("w-new", "m-bruno", "A", emptyList()))
        assertTrue(calls.any { it.first == "GetWorkout" }, "the store asks whether it exists instead of trusting the previous account: $calls")
    }

    @Test
    fun `DIV-2090 o historico lido na execucao sai com a conta`() = runTest {
        val w = SessionWorld()
        val s = w.start()
        val exercise = s.exercises.first().item.exerciseId
        assertTrue(exercise !in w.sessions.withoutHistory(s))
        w.sessions.signedOut()
        assertTrue(exercise in w.sessions.withoutHistory(s))
    }

    @Test
    fun `DIV-2090 o treino salvo sem conexao vai com a familia de quem o fez, e nao com a da conta anterior`() = runTest {
        // Kept across accounts, as on the device: each entry says whose it is (DEC-445).
        val kept = mutableMapOf<String, String>()
        val cache = object : LocalCache {
            override suspend fun get(key: String) = kept[key]
            override suspend fun put(key: String, json: String) { kept[key] = json }
            override suspend fun clear() = kept.clear()
            override suspend fun clearExcept(keep: Set<String>) { kept.keys.retainAll(keep) }
        }
        val archive = HttpSessionArchive(store, cache) { "u-$member" }
        // Ana's family is in memory when she leaves; Bruno trains without a connection.
        assertEquals("m-ana", viewer())
        store.healthMembers.signedOut()
        member = "m-bruno"
        offline = true
        val workout = CompletedSession(
            id = "s-bruno", memberId = "m-bruno", loggedBy = "m-bruno", workoutId = null, workoutName = "A",
            date = LocalDate.of(2026, 12, 8), durationMinutes = 30, exercises = emptyList(), note = null,
        )
        assertFalse(archive.save(workout).ok().synced)
        // Bruno signs out and in again, now with a connection.
        store.healthMembers.signedOut()
        offline = false
        assertEquals(setOf("s-bruno"), archive.flush(), "the service took it")
        assertEquals(listOf("f-m-bruno"), finished)
        assertFalse("s-bruno" in kept[HttpSessionArchive.KEY].orEmpty())
    }
}
