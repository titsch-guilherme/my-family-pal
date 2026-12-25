package com.myfamilypal.app

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.contracts.AggregateVersion
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.foods.adapters.outbound.HttpFoodsGateway
import com.myfamilypal.feature.goals.adapters.outbound.HttpHealthGateway
import com.myfamilypal.feature.home.adapters.outbound.HttpHomeGateway
import com.myfamilypal.feature.menu.adapters.outbound.HttpMenuGateway
import com.myfamilypal.feature.recipes.adapters.outbound.HttpRecipesGateway
import com.myfamilypal.feature.workouts.adapters.outbound.HttpHealthStore
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import java.io.IOException
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Test

/**
 * ADR-0078, RN-APP-DADOS-008 (DIV-373): every module that reads the members of the family waits for the version that a
 * command of Família wrote, on the [ReadYourWrites] the app shares. Whoever was just added shows at once.
 */
class FamilyVersionInEveryModuleTest {
    private val json = headersOf(HttpHeaders.ContentType, "application/json")
    private val problem = headersOf(HttpHeaders.ContentType, "application/problem+json")
    private val versions = ReadYourWrites()

    /** The version of the family its projection has, and the `minVersion` of each read of the members. */
    private var projected = 1
    private val asked = mutableListOf<String?>()
    private var offline = false

    private val api = ApiClient(
        MfpHttpClient.create(
            AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(),
            MockEngine { request ->
                if (offline) throw IOException("no network")
                when (request.url.encodedPath.substringAfterLast('/')) {
                    "GetMyContext" -> respond("""{"userId":"u-1","displayName":"Guilherme","family":{"familyId":"f-1","name":"Silva","memberId":"m-1","kind":"adult","role":"admin"}}""", HttpStatusCode.OK, json)
                    "ListFamilyMembers" -> {
                        val minVersion = request.url.parameters["minVersion"]
                        asked += minVersion
                        val has = projected
                        projected = 2 // The projection catches up after this read.
                        if ((minVersion?.toInt() ?: 0) > has) {
                            respond("""{"title":"Conflict","status":409,"code":"projection-behind"}""", HttpStatusCode.Conflict, problem)
                        } else {
                            val leo = if (has < 2) "" else """,{"memberId":"m-2","displayName":"Leo","kind":"dependent","status":"active"}"""
                            respond("""{"items":[{"memberId":"m-1","displayName":"Guilherme","kind":"adult","status":"active"}$leo],"nextToken":null}""", HttpStatusCode.OK, json)
                        }
                    }
                    else -> respond("""{"items":[],"nextToken":null,"targetValue":null}""", HttpStatusCode.OK, json)
                }
            },
        ),
    )

    private fun <T> MfpResult<T>.ok(): T = (this as MfpResult.Success).value

    private fun wrote(version: Int) = versions.record(listOf(AggregateVersion("f-1", version)))

    private fun waits(module: String, read: suspend () -> Any?, expected: Any?) = runTest {
        wrote(2)
        assertEquals(module, expected, read())
        assertEquals("$module: minVersion", listOf("2", "2"), asked)
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 the Home counts whoever was just added`() =
        waits("Home", { HttpHomeGateway(api, versions).otherMembers("f-1", "m-1").ok() }, 1)

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 Objetivos and Medidas show whoever was just added`() =
        waits("Goals", { HttpHealthGateway(api, versions).snapshot().ok().members.map { it.name } }, listOf("Guilherme", "Leo"))

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 Treinos shows whoever was just added`() =
        waits("Workouts", { HttpHealthStore(api, versions).healthMembers.viewer().ok().members.map { it.name } }, listOf("Guilherme", "Leo"))

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 Alimentos and Diario show whoever was just added`() =
        waits("Foods", { HttpFoodsGateway(api, versions).getContext().ok()!!.members.map { it.displayName } }, listOf("Guilherme", "Leo"))

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 Cardapio shows whoever was just added`() =
        waits("Menu", { HttpMenuGateway(api, versions).getContext().ok()!!.members.map { it.displayName } }, listOf("Guilherme", "Leo"))

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 Receitas waits for the family too`() =
        waits("Recipes", { HttpRecipesGateway(api, versions).getContext().ok()!!.displayName }, "Guilherme")

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 the family Treinos keeps in memory is read again after a command of Familia`() = runTest {
        val store = HttpHealthStore(api, versions)
        assertEquals(listOf("Guilherme"), store.healthMembers.viewer().ok().members.map { it.name })
        store.healthMembers.viewer().ok()
        assertEquals("kept in memory", 1, asked.size)
        // Leo is added, and the Home reads the family first, which forgets the version.
        wrote(2)
        HttpHomeGateway(api, versions).otherMembers("f-1", "m-1").ok()
        // Without connection, what is in memory still serves (a workout in progress does not stop).
        offline = true
        assertEquals(listOf("Guilherme"), store.healthMembers.viewer().ok().members.map { it.name })
        offline = false
        assertEquals(listOf("Guilherme", "Leo"), store.healthMembers.viewer().ok().members.map { it.name })
        val reads = asked.size
        store.healthMembers.viewer().ok()
        assertEquals("kept again", reads, asked.size)
    }
}
