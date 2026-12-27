package com.myfamilypal.feature.foods

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.foods.adapters.outbound.HttpFoodsGateway
import com.myfamilypal.feature.foods.domain.LogItem
import com.myfamilypal.feature.foods.domain.LogResult
import com.myfamilypal.feature.foods.domain.Meal
import java.time.LocalDate
import com.myfamilypal.feature.foods.domain.FoodInput
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.TargetsInput
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.client.engine.mock.toByteArray
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import java.util.Locale
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.double
import kotlinx.serialization.json.doubleOrNull
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

/** What the app sends to servico-alimentacao, as the contracts of `codigo/contratos/nutrition` ask. */
class HttpFoodsGatewayTest {
    private var sent = ""

    private fun gateway(reply: String): HttpFoodsGateway {
        val engine = MockEngine { request ->
            sent = request.body.toByteArray().decodeToString()
            respond(reply, HttpStatusCode.OK, headersOf(HttpHeaders.ContentType, "application/json"))
        }
        return HttpFoodsGateway(ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(), engine, timeZone = { "America/Sao_Paulo" })), ReadYourWrites())
    }

    /** CMD-CreateFood requires the four values: a macro of 0 g goes in the body, it is not left out (DIV-1162). */
    @Test
    fun `(RF-ALI-ALIMENTO-005) C01 Cadastro válido - um macro de 0 g vai no pedido (DIV-1162)`() = runTest {
        val result = gateway("""{"result":{"foodId":"F-1"},"version":1}""").createFood("FAM-1", FoodInput("Filé de frango", liquid = false, values = Macros(kcal = 110.0, proteinG = 23.0, carbsG = 0.0, fatG = 2.0)))

        assertIs<MfpResult.Success<String>>(result)
        val values = Json.parseToJsonElement(sent).jsonObject.getValue("values").jsonObject
        assertEquals(mapOf("kcal" to 110.0, "proteinG" to 23.0, "carbsG" to 0.0, "fatG" to 2.0), values.mapValues { it.value.jsonPrimitive.double })
    }

    /** CMD-LogPlannedMeal: the swapped item goes in `replacement`, and the entry it makes still counts as the menu's. */
    @Test
    fun `(RF-ALI-DIARIO-006) C05 Trocar um item - o pedido leva o alimento no lugar do planejado`() = runTest {
        var sent = ""
        val engine = MockEngine { request ->
            sent = request.body.toByteArray().decodeToString()
            respond("""{"result":{"entryIds":["E-1"]},"version":1}""", HttpStatusCode.OK, headersOf(HttpHeaders.ContentType, "application/json"))
        }
        val api = ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(), engine, timeZone = { "America/Sao_Paulo" }))

        val result = HttpFoodsGateway(api, ReadYourWrites()).logPlannedMeal("FAM-1", "MEM-1", LocalDate.parse("2026-12-12"), Meal.Dinner, null, LogItem.Food("FOOD-1", "skimmer", 3.0))

        assertIs<MfpResult.Success<LogResult>>(result)
        val body = Json.parseToJsonElement(sent).jsonObject
        assertEquals(setOf("familyId", "memberId", "date", "meal", "replacement", "locale"), body.keys)
        assertEquals("""{"kind":"food","foodId":"FOOD-1","measureId":"skimmer","quantity":3.0}""", body.getValue("replacement").toString())
    }

    /** CMD-SetMemberMacroTargets requires the mode: a target in grams says so, it is not left out (DIV-1170). */
    @Test
    fun `(RF-ALI-MACRO-001) C01 Meta completa - a meta em gramas diz o modo no pedido (DIV-1170)`() = runTest {
        val result = gateway("""{"version":1}""").setMemberMacroTargets("FAM-1", "M-1", TargetsInput(kcal = null, proteinG = 160.0, carbsG = 300.0, fatG = 70.0, percentMode = false, percent = null, origin = null))

        assertIs<MfpResult.Success<Unit>>(result)
        assertEquals("grams", Json.parseToJsonElement(sent).jsonObject.getValue("targets").jsonObject["mode"]?.jsonPrimitive?.content)
    }

    /** The three macros are required: the ones left blank go as null (DIV-1170). */
    @Test
    fun `(RF-ALI-MACRO-001) C02 Meta parcial - o macro em branco vai como nulo no pedido (DIV-1170)`() = runTest {
        gateway("""{"version":1}""").setMemberMacroTargets("FAM-1", "M-1", TargetsInput(kcal = null, proteinG = 160.0, carbsG = null, fatG = null, percentMode = false, percent = null, origin = null))

        val targets = Json.parseToJsonElement(sent).jsonObject.getValue("targets").jsonObject
        assertEquals(setOf("proteinG", "carbsG", "fatG", "mode"), targets.keys)
        assertEquals(listOf(160.0, null, null), listOf("proteinG", "carbsG", "fatG").map { targets.getValue(it).jsonPrimitive.doubleOrNull })
    }

    /** QRY-ListRecentAndFavoriteItems names the favorites of the base catalog in the app's language (DEC-347). */
    @Test
    fun `(RF-ALI-DIARIO-009) favoritos vão com o idioma do app (DEC-347)`() = runTest {
        var locale: String? = null
        val engine = MockEngine { request ->
            locale = request.url.parameters["locale"]
            respond("""{"recent":[],"favorites":[]}""", HttpStatusCode.OK, headersOf(HttpHeaders.ContentType, "application/json"))
        }
        val api = ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(), engine, timeZone = { "America/Sao_Paulo" }))
        val before = Locale.getDefault()
        try {
            for ((device, sent) in listOf("pt-BR" to "pt-BR", "en-US" to "en-US")) {
                Locale.setDefault(Locale.forLanguageTag(device))
                HttpFoodsGateway(api, ReadYourWrites()).listRecentAndFavoriteItems("FAM-1", "MEM-1")
                assertEquals(sent, locale)
            }
        } finally {
            Locale.setDefault(before)
        }
    }
}
