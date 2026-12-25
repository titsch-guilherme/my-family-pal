package com.myfamilypal.feature.recipes

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.testing.ContractSchemas
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.recipes.adapters.outbound.HttpRecipesGateway
import com.myfamilypal.feature.recipes.domain.AppRecipeDetail
import com.myfamilypal.feature.recipes.domain.AppRecipeSummary
import com.myfamilypal.feature.recipes.domain.Macros
import com.myfamilypal.feature.recipes.domain.Meal
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.Url
import io.ktor.http.content.OutgoingContent
import io.ktor.http.headersOf
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertTrue
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonElement

/** RF-ALI-RECEITA-010: the recipes of the app follow their contracts and come in the app's language, as their copy does. */
class HttpRecipesGatewayAppTest {
    private val json = headersOf(HttpHeaders.ContentType, "application/json")
    private val urls = mutableListOf<Url>()
    private var body: JsonElement? = null

    private fun gateway(answer: String) = HttpRecipesGateway(
        ApiClient(
            MfpHttpClient.create(
                AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true),
                FakeSessionProvider(),
                MockEngine { request ->
                    urls += request.url
                    (request.body as? OutgoingContent.ByteArrayContent)?.bytes()?.decodeToString()?.takeIf { it.isNotEmpty() }?.let { body = Json.parseToJsonElement(it) }
                    respond(answer, HttpStatusCode.OK, json)
                },
                timeZone = { "America/Sao_Paulo" },
            ),
        ),
        ReadYourWrites(),
    )

    private fun <T> value(r: MfpResult<T>): T = assertIs<MfpResult.Success<T>>(r).value
    private fun param(name: String) = urls.last().parameters[name]
    private val beans = """"baseRecipeId":"b-1","name":"Feijão caseiro","servings":7,"meals":["lunch","dinner"],"perServing":{"kcal":195,"proteinG":11,"carbsG":32,"fatG":3}"""

    @Test
    fun `(RF-ALI-RECEITA-010) C01 the list says which ones the family has`() = runTest {
        val items = value(gateway("""{"items":[{$beans,"familyRecipeId":null},{$beans,"allergens":["milk"],"familyRecipeId":"r-1"}],"nextCursor":null}""").searchAppRecipes("f-1", "feijao"))
        assertEquals(listOf(null, "r-1"), items.map(AppRecipeSummary::familyRecipeId))
        assertEquals(listOf("milk"), items.last().recipe.allergens)
        assertEquals(listOf(Meal.Lunch, Meal.Dinner) to Macros(195.0, 11.0, 32.0, 3.0), items.first().recipe.let { it.meals to it.perServing })
        assertEquals("feijao", param("text"))
        assertTrue(param("locale") in setOf("pt-BR", "en-US"))
    }

    @Test
    fun `(RF-ALI-RECEITA-010) C02 the detail brings the ingredients`() = runTest {
        val item = """{"foodId":"a-1","name":"Alho","quantity":9,"measureId":"gram","measureName":"gram","values":{"kcal":13,"proteinG":0,"carbsG":0,"fatG":0},"baseAmount":9,"baseUnit":"g"}"""
        val detail: AppRecipeDetail = value(gateway("""{$beans,"ingredients":[$item],"familyRecipeId":null}""").getAppRecipe("f-1", "b-1"))
        assertEquals(listOf("Alho" to 9.0), detail.recipe.ingredients.map { it.name to it.quantity })
        assertEquals("b-1", param("baseRecipeId"))
        assertTrue(param("locale") in setOf("pt-BR", "en-US"))
    }

    @Test
    fun `(RF-ALI-RECEITA-010) C03 the copy is asked in the app's language and answers its id`() = runTest {
        assertEquals("r-9", value(gateway("""{"commandId":"c-1","status":"accepted","aggregateId":"agg-1","result":{"recipeId":"r-9"}}""").addAppRecipeToFamily("f-1", "b-1")))
        val sent = requireNotNull(body)
        assertEquals(emptyList(), ContractSchemas.commandErrors("nutrition", "AddRecipeToFamily", sent).toList())
        assertTrue("locale" in sent.toString())
    }
}
