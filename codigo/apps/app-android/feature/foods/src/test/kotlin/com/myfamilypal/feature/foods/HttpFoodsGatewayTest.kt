package com.myfamilypal.feature.foods

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.testing.ContractSchemas
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.foods.adapters.outbound.HttpFoodsGateway
import com.myfamilypal.feature.foods.domain.FoodInput
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.PlannedReplacement
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.client.engine.mock.toByteArray
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertTrue
import java.time.LocalDate
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.double
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

/** What the app sends to servico-alimentacao, as the contracts of `codigo/contratos/nutrition` ask. */
class HttpFoodsGatewayTest {
    /** CMD-CreateFood requires the four values: a macro of 0 g goes in the body, it is not left out (DIV-1162). */
    @Test
    fun `(RF-ALI-ALIMENTO-005) C01 Cadastro válido - um macro de 0 g vai no pedido (DIV-1162)`() = runTest {
        var sent = ""
        val engine = MockEngine { request ->
            sent = request.body.toByteArray().decodeToString()
            respond("""{"result":{"foodId":"F-1"},"version":1}""", HttpStatusCode.OK, headersOf(HttpHeaders.ContentType, "application/json"))
        }
        val api = ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(), engine, timeZone = { "America/Sao_Paulo" }))

        val result = HttpFoodsGateway(api).createFood("FAM-1", FoodInput("Filé de frango", liquid = false, values = Macros(kcal = 110.0, proteinG = 23.0, carbsG = 0.0, fatG = 2.0)))

        assertIs<MfpResult.Success<String>>(result)
        val values = Json.parseToJsonElement(sent).jsonObject.getValue("values").jsonObject
        assertEquals(mapOf("kcal" to 110.0, "proteinG" to 23.0, "carbsG" to 0.0, "fatG" to 2.0), values.mapValues { it.value.jsonPrimitive.double })
    }

    /** CMD-LogPlannedMeal with `servings` or `replacement` (RN-ALI-DIARIO-020): never both, and as the schema asks. */
    @Test
    fun `(RF-ALI-DIARIO-006) C02 e C05 - a porção e a troca vão no LogPlannedMeal como o contrato pede`() = runTest {
        val sent = mutableListOf<String>()
        val engine = MockEngine { request ->
            sent += request.body.toByteArray().decodeToString()
            respond("""{"result":{"entryIds":["E-1"]},"version":1}""", HttpStatusCode.OK, headersOf(HttpHeaders.ContentType, "application/json"))
        }
        val api = ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(), engine, timeZone = { "America/Sao_Paulo" }))
        val g = HttpFoodsGateway(api)
        val day = LocalDate.parse("2026-12-12")

        assertIs<MfpResult.Success<*>>(g.logPlannedMeal("FAM-1", "M-1", day, Meal.Dinner))
        assertIs<MfpResult.Success<*>>(g.logPlannedMeal("FAM-1", "M-1", day, Meal.Dinner, servings = 1.0))
        assertIs<MfpResult.Success<*>>(g.logPlannedMeal("FAM-1", "M-1", day, Meal.Dinner, servings = 1.0, replacement = PlannedReplacement.Food("alimento-arroz-branco-cozido", "medida-escumadeira", 4.0)))
        assertIs<MfpResult.Success<*>>(g.logPlannedMeal("FAM-1", "M-1", day, Meal.Dinner, replacement = PlannedReplacement.Recipe("receita-1", 1.5)))

        val bodies = sent.map { Json.parseToJsonElement(it).jsonObject }
        bodies.forEach { b ->
            val errors = ContractSchemas.commandErrors("nutrition", "LogPlannedMeal", b)
            assertTrue(errors.isEmpty(), "$b breaks the contract: $errors")
        }
        assertEquals(setOf("familyId", "memberId", "date", "meal"), bodies[0].keys)
        assertEquals(1.0, bodies[1].getValue("servings").jsonPrimitive.double)
        // With a replacement the servings are not sent.
        assertEquals(setOf("familyId", "memberId", "date", "meal", "replacement"), bodies[2].keys)
        val food = bodies[2].getValue("replacement").jsonObject
        assertEquals(setOf("kind", "foodId", "measureId", "quantity"), food.keys)
        val recipe = bodies[3].getValue("replacement").jsonObject
        assertEquals("recipe", recipe.getValue("kind").jsonPrimitive.content)
        assertEquals(setOf("kind", "recipeId", "quantity"), recipe.keys)
    }
}
