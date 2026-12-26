package com.myfamilypal.feature.foods

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.testing.ContractSchemas
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.foods.adapters.outbound.HttpFoodsGateway
import com.myfamilypal.feature.foods.domain.CompositeFoodInput
import com.myfamilypal.feature.foods.domain.FoodIngredient
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.Meal
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.content.OutgoingContent
import io.ktor.http.headersOf
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertTrue
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

/**
 * RF-ALI-ALIMENTO-018: CreateCompositeFood and UpdateCompositeFood follow their contracts, and a food read with its
 * composition keeps the ingredients.
 */
class HttpFoodsGatewayCompositeTest {
    private val json = headersOf(HttpHeaders.ContentType, "application/json")
    private val bodies = mutableMapOf<String, JsonElement>()

    private fun gateway(answer: String = """{"commandId":"c-1","status":"accepted","aggregateId":"agg-1","result":{"foodId":"food-1"}}""") = HttpFoodsGateway(
        ApiClient(
            MfpHttpClient.create(
                AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true),
                FakeSessionProvider(),
                MockEngine { request ->
                    val name = request.url.encodedPath.substringAfterLast('/')
                    (request.body as? OutgoingContent.ByteArrayContent)?.bytes()?.decodeToString()?.let { bodies[name] = Json.parseToJsonElement(it) }
                    respond(answer, HttpStatusCode.OK, json)
                },
                timeZone = { "America/Sao_Paulo" },
            ),
        ),
        ReadYourWrites(),
    )

    private fun valid(name: String) = requireNotNull(bodies[name]) { "no body for $name" }.also { body ->
        val errors = ContractSchemas.commandErrors("nutrition", name, body)
        assertTrue(errors.isEmpty(), "$name body $body breaks the contract: $errors")
    }.jsonObject

    private val sugar = FoodIngredient("alimento-acucar", "gram", "Açúcar", "gram", 10.0, Macros(38.7, 0.0, 10.0, 0.0), 10.0)

    @Test
    fun `RF-ALI-ALIMENTO-018 a new composite is sent with its ingredients and menu meals`() = runTest {
        val r = gateway().createCompositeFood("f-1", CompositeFoodInput("Café com leite", "1 xícara", listOf(sugar), "beverages", listOf(Meal.Breakfast), servings = 5))
        assertEquals("food-1", assertIs<MfpResult.Success<String>>(r).value)
        val body = valid("CreateCompositeFood")
        assertEquals(setOf("foodId", "measureId", "quantity"), body["ingredients"]!!.jsonArray[0].jsonObject.keys)
        assertEquals("breakfast", body["menuMeals"]!!.jsonArray[0].jsonPrimitive.content)
        assertEquals("5", body["servings"]!!.jsonPrimitive.content)
    }

    @Test
    fun `RF-ALI-ALIMENTO-018 an edit does not send the menu meals`() = runTest {
        val r = gateway().updateCompositeFood("f-1", "food-1", CompositeFoodInput("Café com leite", "1 xícara", listOf(sugar), menuMeals = listOf(Meal.Lunch), servings = 2))
        assertIs<MfpResult.Success<Unit>>(r)
        val body = valid("UpdateCompositeFood")
        assertTrue("menuMeals" !in body)
        assertEquals("2", body["servings"]!!.jsonPrimitive.content)
    }

    @Test
    fun `RF-ALI-ALIMENTO-018 the composition is read with the food`() = runTest {
        val r = gateway(
            """{"foodId":"food-1","source":"family","name":"Café","state":"solid","per100":{"kcal":35,"proteinG":1,"carbsG":6,"fatG":1},"measures":[],"split":{"carbs":0,"protein":0,"fat":0},"verified":false,"menuMeals":[],
              "composition":{"servingName":"1 xícara","servingAmount":10,"servings":5,"partialNutrients":[],"ingredients":[{"foodId":"alimento-acucar","measureId":"gram","name":"Açúcar","measureName":"gram","quantity":10,"values":{"kcal":38.7,"proteinG":0,"carbsG":10,"fatG":0},"baseAmount":10,"baseUnit":"g"}]}}""",
        ).getFood("f-1", "food-1")
        val composition = assertIs<MfpResult.Success<com.myfamilypal.feature.foods.domain.FoodDetail>>(r).value.composition
        assertEquals("1 xícara", composition?.servingName)
        assertEquals(listOf(sugar), composition?.ingredients)
        assertEquals(5, composition?.servings)
    }

    @Test
    fun `RF-ALI-ALIMENTO-020 a product of Open Food Facts is told apart by its data source`() = runTest {
        fun food(source: String) = """{"foodId":"food-1","source":"family","name":"Bar",$source"state":"solid","per100":{"kcal":450,"proteinG":8,"carbsG":65,"fatG":17.5},"measures":[],"split":{"carbs":0,"protein":0,"fat":0},"verified":false,"menuMeals":[]}"""
        suspend fun branded(source: String) = assertIs<MfpResult.Success<com.myfamilypal.feature.foods.domain.FoodDetail>>(gateway(food(source)).getFood("f-1", "food-1")).value.branded
        assertTrue(branded(""""dataSource":"open-food-facts","""))
        assertEquals(listOf(false, false), listOf(branded(""""dataSource":"usda","""), branded("")))
    }
}
