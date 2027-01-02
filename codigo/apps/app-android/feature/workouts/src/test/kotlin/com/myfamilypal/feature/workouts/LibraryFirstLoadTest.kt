package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.workouts.adapters.outbound.ExerciseCatalogSource
import com.myfamilypal.feature.workouts.adapters.outbound.HttpHealthStore
import com.myfamilypal.feature.workouts.application.ExerciseUseCases
import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.ExerciseOrigin
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.Parameters
import io.ktor.http.headersOf
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.test.runTest
import java.time.Clock
import java.util.Collections
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

/** DIV-2933: the library was downloaded twice, each page after the other (28 requests in a row), and once more in the detail. */
class LibraryFirstLoadTest {
    private val calls = Collections.synchronizedList(mutableListOf<Pair<String, Parameters>>())
    private var failing: String? = null

    /** With a gate, no first page of a kind of equipment is answered before all of them were asked. */
    private var allAsked: CompletableDeferred<Unit>? = null

    private val store = HttpHealthStore(
        ApiClient(
            MfpHttpClient.create(
                AppConfig(Environment.Dev, "https://dev.example.test", "test", debug = true), FakeSessionProvider(),
                MockEngine { request ->
                    val name = request.url.encodedPath.substringAfterLast('/')
                    val q = request.url.parameters
                    calls += name to q
                    if (name == "SearchExercises" && q["equipment"] != null) allAsked?.let { gate -> if (searches("equipment").size == Equipment.ALL.size) gate.complete(Unit) else gate.await() }
                    val status = if (failing != null && q["equipment"] == failing) HttpStatusCode.ServiceUnavailable else HttpStatusCode.OK
                    respond(if (status == HttpStatusCode.OK) answer(name, q) else "{}", status, headersOf(HttpHeaders.ContentType, "application/json"))
                },
                timeZone = { "America/Sao_Paulo" },
            ),
        ),
        Clock.systemUTC(),
        baseCatalog = ExerciseCatalogSource::load,
    )
    private val useCases = ExerciseUseCases(store.exercises, store.healthMembers)

    private fun searches(param: String) = synchronized(calls) { calls.filter { (name, q) -> name == "SearchExercises" && q[param] != null } }

    private fun item(id: String, origin: String, usedAt: String? = null) =
        """{"exerciseId":"$id","origin":"$origin","name":"$id","primaryMuscles":["back"],"equipment":"cable","logType":"weight_reps","lastUsedAt":${usedAt?.let { "\"$it\"" }}}"""

    private fun answer(name: String, q: Parameters): String = when (name) {
        "GetMyContext" -> """{"userId":"u-1","displayName":"Marina","family":{"familyId":"f-1","name":"F","memberId":"m-1","kind":"adult","role":"admin"},"guardianOf":[]}"""
        "ListFamilyMembers" -> """{"items":[{"memberId":"m-1","displayName":"Marina","kind":"adult","role":"admin","status":"active"}],"nextToken":null}"""
        "GetExercise" -> """{"exerciseId":"${q["exerciseId"]}","origin":"family","name":"${q["exerciseId"]}","primaryMuscles":["back"],"secondaryMuscles":["biceps"],"equipment":"cable","logType":"weight_reps","status":"active"}"""
        "GetExerciseHistory" -> """{"items":[],"nextToken":null}"""
        "SearchExercises" -> when {
            // The used ones first, over two pages; the third one has nothing of interest.
            q["memberId"] != null -> when (q["nextToken"]) {
                null -> """{"items":[${item("pull-up", "base", "2026-12-05T18:00:00Z")}],"nextToken":"2"}"""
                "2" -> """{"items":[${item("barbell-bench-press", "base", "2026-12-04T18:00:00Z")},${item("crunch", "base")}],"nextToken":"3"}"""
                else -> error("asked for a page without used exercises")
            }
            q["equipment"] == Equipment.CABLE -> if (q["nextToken"] == null) """{"items":[${item("x-1", "family")}],"nextToken":"2"}""" else """{"items":[${item("x-2", "family")}],"nextToken":null}"""
            else -> """{"items":[],"nextToken":null}"""
        }
        else -> error("unexpected $name")
    }

    private fun <T> MfpResult<T>.ok(): T = assertIs<MfpResult.Success<T>>(this).value

    @Test
    fun `(RF-SAU-EXERCICIO-001) C01 Busca - a biblioteca e pedida por equipamento, ao mesmo tempo, e traz todas as paginas`() = runTest {
        allAsked = CompletableDeferred()
        val library = useCases.library(null).ok()
        assertEquals(listOf("x-1", "x-2"), library.catalog.exercises.filter { it.origin == ExerciseOrigin.Family }.map { it.id }.sorted())
        assertEquals(setOf("pull-up", "barbell-bench-press"), library.lastUsed.keys)
        assertEquals(Equipment.ALL.size + 1, searches("equipment").size)
        assertEquals(2, searches("memberId").size)
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C01 Busca - sem uma das partes a biblioteca nao abre incompleta`() = runTest {
        failing = Equipment.BAND
        assertIs<MfpResult.Failure>(useCases.library(null))
        failing = null
        useCases.library(null).ok()
    }

    @Test
    fun `(RF-SAU-EXERCICIO-002) C01 Detalhe - abre sem pedir a biblioteca`() = runTest {
        val detail = useCases.overview("pull-up", null).ok()
        assertEquals("pull-up", detail.exercise.id)
        assertEquals(0, calls.count { it.first == "SearchExercises" })
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C01 Busca - nenhum equipamento do catalogo fica fora do que e pedido`() =
        assertEquals(ExerciseCatalogSource.load().vocabulary.equipment.keys, Equipment.ALL)
}
