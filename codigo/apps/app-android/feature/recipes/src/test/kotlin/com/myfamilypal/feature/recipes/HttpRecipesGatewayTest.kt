package com.myfamilypal.feature.recipes

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.recipes.adapters.outbound.HttpRecipesGateway
import com.myfamilypal.feature.recipes.domain.RecipeSummary
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlinx.coroutines.test.runTest

/** The recipe list over HTTP: the service answers 50 recipes a page. */
class HttpRecipesGatewayTest {
    private val cursors = mutableListOf<String?>()

    private fun gateway(failsAt: String? = null) = HttpRecipesGateway(
        ApiClient(
            MfpHttpClient.create(
                AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true),
                FakeSessionProvider(),
                MockEngine { request ->
                    val cursor = request.url.parameters["cursor"]
                    cursors += cursor
                    if (cursor != null && cursor == failsAt) {
                        respond("""{"type":"about:blank","title":"no","status":400,"code":"invalid"}""", HttpStatusCode.BadRequest, headersOf(HttpHeaders.ContentType, "application/problem+json"))
                    } else {
                        val (numbers, next) = if (cursor == null) 1..50 to "\"p-2\"" else 51..60 to "null"
                        val items = numbers.joinToString(",") { """{"recipeId":"R-$it","name":"Receita $it","perServing":{"kcal":100,"proteinG":1,"carbsG":1,"fatG":1}}""" }
                        respond("""{"items":[$items],"nextCursor":$next}""", HttpStatusCode.OK, headersOf(HttpHeaders.ContentType, "application/json"))
                    }
                },
                timeZone = { "America/Sao_Paulo" },
            ),
        ),
        ReadYourWrites(),
    )

    @Test
    fun `(RF-ALI-RECEITA-001) C01 Lista com filtro - a família com mais de 50 receitas vê todas`() = runTest {
        val result = gateway().searchRecipes("FAM-1", null)
        assertEquals((1..60).map { "R-$it" }, assertIs<MfpResult.Success<List<RecipeSummary>>>(result).value.map { it.recipeId })
        assertEquals(listOf(null, "p-2"), cursors)
    }

    @Test
    fun `(RF-ALI-RECEITA-001) uma página que falha não vira uma lista pela metade`() = runTest {
        assertIs<MfpResult.Failure>(gateway(failsAt = "p-2").searchRecipes("FAM-1", null))
    }
}
