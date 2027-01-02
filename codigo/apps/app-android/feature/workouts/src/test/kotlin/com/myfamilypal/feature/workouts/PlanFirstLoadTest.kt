package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.workouts.adapters.outbound.ExerciseCatalogSource
import com.myfamilypal.feature.workouts.adapters.outbound.HttpHealthStore
import com.myfamilypal.feature.workouts.domain.Muscles
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import kotlin.test.AfterTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.asCoroutineDispatcher
import kotlinx.coroutines.async
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import java.time.Clock
import java.util.concurrent.Executors

/** DIV-2932: the plan on the phone waited for the whole library, downloaded three times, and then for each workout in turn. */
class PlanFirstLoadTest {
    @get:Rule val portuguese = PortugueseRule()
    private val calls = mutableListOf<String>()
    private var familyExerciseFails: HttpStatusCode? = null
    private val loadedOn = mutableListOf<String>()
    private val background = Executors.newSingleThreadExecutor { Thread(it, "background") }.asCoroutineDispatcher()

    /** With a gate, no workout is answered before all of them were asked. */
    private var allAsked: CompletableDeferred<Unit>? = null

    private val store = HttpHealthStore(
        ApiClient(
            MfpHttpClient.create(
                AppConfig(Environment.Dev, "https://dev.example.test", "test", debug = true), FakeSessionProvider(),
                MockEngine { request ->
                    val name = request.url.encodedPath.substringAfterLast('/')
                    calls += name
                    if (name == "GetWorkout") allAsked?.let { gate -> if (calls.count { it == "GetWorkout" } == 2) gate.complete(Unit) else gate.await() }
                    val failure = familyExerciseFails
                    if (name == "GetExercise" && failure != null) {
                        return@MockEngine respond("""{"title":"No","status":${failure.value},"code":"no"}""", failure, headersOf(HttpHeaders.ContentType, "application/problem+json"))
                    }
                    respond(answer(name, request.url.parameters["workoutId"]), HttpStatusCode.OK, headersOf(HttpHeaders.ContentType, "application/json"))
                },
                timeZone = { "America/Sao_Paulo" },
            ),
        ),
        Clock.systemUTC(),
        background = background,
        baseCatalog = {
            loadedOn += Thread.currentThread().name.substringBefore(' ')
            ExerciseCatalogSource.load(it)
        },
    )

    @AfterTest fun close() = background.close()

    private fun exercise(id: String) = """{"exerciseId":"$id","sets":[{"reps":8}],"restSeconds":90,"supersetGroup":null,"exerciseName":"$id","logType":"weight_reps","equipment":"barbell"}"""

    private fun answer(name: String, workoutId: String?): String = when (name) {
        "GetMyContext" -> """{"userId":"u-1","displayName":"Marina","family":{"familyId":"f-1","name":"F","memberId":"m-1","kind":"adult","role":"admin"},"guardianOf":[]}"""
        "ListFamilyMembers" -> """{"items":[{"memberId":"m-1","displayName":"Marina","kind":"adult","role":"admin","status":"active"}],"nextToken":null}"""
        "GetExercise" -> """{"exerciseId":"x-1","origin":"family","name":"x-1","primaryMuscles":["back"],"secondaryMuscles":["biceps"],"equipment":"cable","logType":"weight_reps","status":"active"}"""
        "ListWorkouts" -> """{"items":[{"workoutId":"w-1","name":"A","exerciseCount":2,"estimatedMinutes":40},{"workoutId":"w-2","name":"B","exerciseCount":1,"estimatedMinutes":40}],"nextToken":null}"""
        "GetWorkout" -> """{"workoutId":"$workoutId","memberId":"m-1","name":"$workoutId","estimatedMinutes":40,"estimatedMinutesSource":"calculated",
            "exercises":[${exercise("barbell-bench-press")},${exercise("x-1")}],"copiedFrom":null,"updatedAt":"2026-12-01T10:00:00Z"}"""
        else -> error("unexpected $name")
    }

    private suspend fun list() = assertIs<MfpResult.Success<List<com.myfamilypal.feature.workouts.domain.Workout>>>(store.workoutRepository.list("m-1")).value

    @Test
    fun `(RF-SAU-TREINO-001) C01 Lista - os musculos dos exercicios base vem do app e so os da familia sao pedidos, uma vez`() = runTest {
        val workouts = list()
        assertEquals(listOf("w-1", "w-2"), workouts.map { it.id })
        assertEquals(listOf(Muscles.CHEST), workouts.first().exercises.first().primaryMuscles)
        assertEquals(listOf(Muscles.BACK), workouts.first().exercises.last().primaryMuscles)
        assertEquals(listOf("biceps"), workouts.last().exercises.last().secondaryMuscles)
        list()
        assertEquals(0, calls.count { it == "SearchExercises" })
        assertEquals(1, calls.count { it == "GetExercise" })
    }

    @Test
    fun `(RF-SAU-TREINO-001) C01 Lista - um exercicio da familia que nao pode ser lido nao segura o plano, e e pedido de novo depois`() = runTest {
        familyExerciseFails = HttpStatusCode.ServiceUnavailable
        assertEquals(emptyList(), list().first().exercises.last().primaryMuscles)
        familyExerciseFails = null
        assertEquals(listOf(Muscles.BACK), list().first().exercises.last().primaryMuscles)
    }

    @Test
    fun `(RF-SAU-TREINO-001) C01 Lista - os treinos sao pedidos juntos, sem um esperar a resposta do outro`() = runTest {
        allAsked = CompletableDeferred()
        assertEquals(2, list().size)
    }

    @Test
    fun `(RF-SAU-TREINO-001) C01 Lista - um exercicio que o servico nao tem nao e pedido de novo a cada leitura`() = runTest {
        familyExerciseFails = HttpStatusCode.NotFound
        list()
        assertEquals(emptyList(), list().first().exercises.last().primaryMuscles)
        assertEquals(1, calls.count { it == "GetExercise" })
    }

    @Test
    fun `(RF-SAU-TREINO-001) C01 Lista - o catalogo do app e lido uma vez, fora da linha de quem pede`() = runTest {
        val names = async { store.exercises.vocabulary() }
        list()
        assertEquals("Costas", names.await().muscles[Muscles.BACK])
        assertEquals(listOf("background"), loadedOn)
    }
}
