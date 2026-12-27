package com.myfamilypal.feature.recipes

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.recipes.adapters.outbound.HttpRecipesGateway
import com.myfamilypal.feature.recipes.domain.IngredientInput
import com.myfamilypal.feature.recipes.domain.RecipeDetail
import com.myfamilypal.feature.recipes.domain.RecipeInput
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.client.engine.mock.toByteArray
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.boolean
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

/** RF-ALI-RECEITA-012: the mark goes to the service in both commands and comes back in the query. */
class RfAliReceita012GatewayTest {
    private val sent = mutableListOf<String>()

    private fun gateway(response: String) = HttpRecipesGateway(
        ApiClient(
            MfpHttpClient.create(
                AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true),
                FakeSessionProvider(),
                MockEngine { request ->
                    sent += request.body.toByteArray().decodeToString()
                    respond(response, HttpStatusCode.OK, headersOf(HttpHeaders.ContentType, "application/json"))
                },
                timeZone = { "America/Sao_Paulo" },
            ),
        ),
        ReadYourWrites(),
    )

    private val input = RecipeInput(
        "Arroz", 2, emptyList(),
        listOf(IngredientInput("rice", "gram", 100.0, flexible = true), IngredientInput("salt", "gram", 1.0)),
        null, null,
    )

    /** An unmarked ingredient goes as `false`: without the field, UpdateRecipe keeps the mark it had. */
    @Test
    fun `(RF-ALI-RECEITA-012) CreateRecipe and UpdateRecipe say which ingredients are flexible`() = runTest {
        val gateway = gateway("""{"commandId":"c-1","status":"accepted","aggregateId":"recipe/R-1","result":{"recipeId":"R-1"}}""")
        assertIs<MfpResult.Success<String>>(gateway.createRecipe("FAM-1", input))
        assertIs<MfpResult.Success<Unit>>(gateway.updateRecipe("FAM-1", "R-1", input))
        val marks = sent.map { body ->
            Json.parseToJsonElement(body).jsonObject.getValue("ingredients").jsonArray.map { it.jsonObject.getValue("flexible").jsonPrimitive.boolean }
        }
        assertEquals(listOf(listOf(true, false), listOf(true, false)), marks)
    }

    @Test
    fun `(RF-ALI-RECEITA-012) GetRecipe brings the mark, and without it the ingredient is fixed`() = runTest {
        fun ingredient(id: String, mark: String) = """{"foodId":"$id","name":"$id","quantity":1,"measureId":"gram","measureName":"gram","values":{"kcal":1,"proteinG":0,"carbsG":0,"fatG":0}$mark}"""
        val gateway = gateway(
            """{"recipeId":"R-1","name":"Arroz","servings":2,"meals":["lunch"],"perServing":{"kcal":1,"proteinG":0,"carbsG":0,"fatG":0},
               "ingredients":[${ingredient("rice", ""","flexible":true""")},${ingredient("salt", ""","flexible":false""")},${ingredient("oil", "")}]}""",
        )
        val recipe = assertIs<MfpResult.Success<RecipeDetail>>(gateway.getRecipe("FAM-1", "R-1")).value
        assertEquals(listOf(true, false, false), recipe.ingredients.map { it.flexible })
    }
}
