package com.myfamilypal.core.networking

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.contracts.AggregateVersion
import com.myfamilypal.core.contracts.CommandResult
import com.myfamilypal.core.testing.FakeSessionProvider
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.JsonObject
import kotlin.test.Test
import kotlin.test.assertEquals

/** DIV-2112: `entry` is a meal of the diary in nutrition and a measure in health; each service waits only for its own. */
class NutritionVersionsTest {
    private val asked = mutableListOf<String?>()
    private val versions = ReadYourWrites()
    private val api = ApiClient(
        MfpHttpClient.create(
            AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true),
            FakeSessionProvider(),
            MockEngine { request ->
                val query = "/queries/" in request.url.encodedPath
                if (query) asked += request.url.parameters["versions"]
                val body = if (query) "{}" else """{"result":{},"versions":[{"aggregateId":"entry/E-1","version":1}]}"""
                respond(body, HttpStatusCode.OK, headersOf(HttpHeaders.ContentType, "application/json"))
            },
            timeZone = { "America/Sao_Paulo" },
        ),
    )
    private val nutrition = NutritionApi(api, versions)

    private suspend fun logMeal() = nutrition.command<JsonObject, CommandResult<JsonObject>>("/api/nutrition/v1/commands/LogFood", JsonObject(emptyMap()))

    private suspend fun healthRead(): List<AggregateVersion> {
        var waited = emptyList<AggregateVersion>()
        versions.readMany({ it.startsWith("entry/") }) { waited = it; MfpResult.Success(Unit) }
        return waited
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 a health read does not wait for the meal just logged, and the diary still does`() = runTest {
        logMeal()
        assertEquals(emptyList(), healthRead())
        repeat(2) { nutrition.query<JsonObject>("/api/nutrition/v1/queries/GetFoodDiary", emptyMap()) }
        assertEquals(listOf("entry/E-1:1", null), asked)
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 the diary does not wait for the measure just recorded, and health still does`() = runTest {
        versions.record(listOf(AggregateVersion("entry/P-1", 2)))
        nutrition.query<JsonObject>("/api/nutrition/v1/queries/GetFoodDiary", emptyMap())
        assertEquals(listOf<String?>(null), asked)
        assertEquals(listOf(AggregateVersion("entry/P-1", 2)), healthRead())
    }
}
