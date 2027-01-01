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
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Test

/**
 * ADR-0078: right after "Criar família" the service still answers the account without the family. Every module waits for
 * the version of the account that the command wrote; without it Treinos and Objetivos showed "Não foi possível carregar",
 * and the food modules an account without a family (DIV-2346).
 */
class AccountVersionInEveryModuleTest {
    private val json = headersOf(HttpHeaders.ContentType, "application/json")
    private val problem = headersOf(HttpHeaders.ContentType, "application/problem+json")
    private val versions = ReadYourWrites()

    /** How many versioned reads of the account find the projection behind, and the `minVersion` of each read. */
    private var behind = 1
    private val asked = mutableListOf<String?>()

    /** How many reads of the goals come before the health service knows who joined the family. */
    private var refusals = 0

    private val api = ApiClient(
        MfpHttpClient.create(
            AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(),
            MockEngine { request ->
                when (request.url.encodedPath.substringAfterLast('/')) {
                    "GetMyContext" -> {
                        val minVersion = request.url.parameters["minVersion"]
                        asked += minVersion
                        val family = if (behind > 0) "null" else """{"familyId":"f-1","name":"Silva","memberId":"m-1","kind":"adult","role":"admin"}"""
                        if (minVersion != null && behind > 0) {
                            behind--
                            respond("""{"title":"Conflict","status":409,"code":"projection-behind"}""", HttpStatusCode.Conflict, problem)
                        } else {
                            respond("""{"userId":"u-1","displayName":"Guilherme","family":$family}""", HttpStatusCode.OK, json)
                        }
                    }
                    "ListFamilyMembers" -> respond("""{"items":[{"memberId":"m-1","displayName":"Guilherme","kind":"adult","status":"active"}],"nextToken":null}""", HttpStatusCode.OK, json)
                    "ListGoals" -> if (refusals-- > 0) {
                        respond("""{"title":"Forbidden","status":403,"code":"not-a-family-member"}""", HttpStatusCode.Forbidden, problem)
                    } else {
                        respond("""{"items":[],"nextToken":null}""", HttpStatusCode.OK, json)
                    }
                    else -> respond("""{"items":[],"nextToken":null,"targetValue":null}""", HttpStatusCode.OK, json)
                }
            },
        ),
    )

    private fun <T> MfpResult<T>.ok(): T = (this as MfpResult.Success).value

    private fun waits(module: String, read: suspend () -> String?) = runTest {
        versions.record(listOf(AggregateVersion("u-1", 2), AggregateVersion("f-1", 1)))
        assertEquals(module, "m-1", read())
        assertEquals("$module: minVersion", listOf(null, "2", "2"), asked)
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 the Home waits for the family just created`() =
        waits("Home") { HttpHomeGateway(api, versions).myContext().ok().memberId }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 Objetivos and Medidas wait for the family just created`() =
        waits("Goals") { HttpHealthGateway(api, versions).snapshot().ok().viewerId }

    @Test
    fun `(RNF-CQRS-CONS-001) DIV-2761 Objetivos waits for the health service to know who just accepted an invite`() = runTest {
        refusals = 2
        behind = 0
        versions.record(listOf(AggregateVersion("f-1", 4), AggregateVersion("u-1", 2)))
        assertEquals("m-1", HttpHealthGateway(api, versions).snapshot().ok().viewerId)
        assertEquals(-1, refusals)
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 Treinos waits for the family just created`() =
        waits("Workouts") { HttpHealthStore(api, versions).healthMembers.viewer().ok().members.single().id }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 Alimentos and Diario wait for the family just created`() =
        waits("Foods") { HttpFoodsGateway(api, versions).getContext().ok()?.memberId }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 Cardapio waits for the family just created`() =
        waits("Menu") { HttpMenuGateway(api, versions).getContext().ok()?.memberId }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 Receitas waits for the family just created`() =
        waits("Recipes") { HttpRecipesGateway(api, versions).getContext().ok()?.memberId }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 the account one module waited for is read once by the next`() = runTest {
        versions.record(listOf(AggregateVersion("u-1", 2)))
        HttpHomeGateway(api, versions).myContext().ok()
        asked.clear()
        assertEquals("m-1", HttpFoodsGateway(api, versions).getContext().ok()?.memberId)
        assertEquals(listOf<String?>(null), asked)
    }
}
