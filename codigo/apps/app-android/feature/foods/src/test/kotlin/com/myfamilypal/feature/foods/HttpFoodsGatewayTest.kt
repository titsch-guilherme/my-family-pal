package com.myfamilypal.feature.foods

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.foods.adapters.outbound.HttpFoodsGateway
import com.myfamilypal.feature.foods.domain.FoodServing
import com.myfamilypal.feature.foods.domain.PlannedItemLog
import com.myfamilypal.feature.foods.domain.DishIngredient
import com.myfamilypal.feature.foods.domain.FoodDiary
import com.myfamilypal.feature.foods.domain.FoodInput
import com.myfamilypal.feature.foods.domain.IngredientAmount
import com.myfamilypal.feature.foods.domain.IngredientMeasure
import com.myfamilypal.feature.foods.domain.LogItem
import com.myfamilypal.feature.foods.domain.LogResult
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.QuickChanges
import com.myfamilypal.feature.foods.domain.TargetsInput
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.client.engine.mock.toByteArray
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import java.time.LocalDate
import java.util.Locale
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.double
import kotlinx.serialization.json.doubleOrNull
import kotlinx.serialization.json.jsonArray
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

    /** QRY-GetFoodDiary: the ingredients of an entry and of the planned meal (RN-ALI-DIARIO-021, -022). */
    @Test
    fun `(RF-ALI-DIARIO-018) C01 os ingredientes do registro e do planejado chegam com a medida e a quantidade`() = runTest {
        val rice = """{"foodId":"F-1","name":"Arroz","unit":"g","flexible":true,"recipeAmount":46,"amount":80,"recipeValues":{"kcal":166.6,"proteinG":3.2,"carbsG":36.8,"fatG":0.2},"values":{"kcal":290,"proteinG":5.6,"carbsG":64,"fatG":0.3}}"""
        val egg = """{"foodId":"F-2","name":"Ovo","unit":"g","measure":{"measureId":"M-1","measureName":"un","baseAmount":50},"flexible":false,"recipeAmount":100,"amount":100,"recipeValues":{"kcal":155,"proteinG":12,"carbsG":1,"fatG":10},"values":{"kcal":155,"proteinG":12,"carbsG":1,"fatG":10}}"""
        val day = assertIs<MfpResult.Success<FoodDiary>>(
            gateway(
                """{"date":"2026-12-12","entries":[{"entryId":"E-1","meal":"lunch","kind":"recipe","name":"Omelete","values":{"kcal":155,"proteinG":12,"carbsG":1,"fatG":10},"ingredients":[$egg]}],"totals":{"kcal":155,"proteinG":12,"carbsG":1,"fatG":10},"targets":null,"remainingKcal":null,"meals":[],"plannedMeals":[{"meal":"dinner","recipeId":"R-1","recipeName":"Arroz","portion":1,"kcal":290,"ingredients":[$rice]}]}""",
            ).getFoodDiary("FAM-1", "M-1", LocalDate.parse("2026-12-12")),
        ).value

        assertEquals(listOf(DishIngredient("F-2", "Ovo", measure = IngredientMeasure("M-1", "un", 50.0), recipeAmount = 100.0, amount = 100.0, recipeValues = Macros(155.0, 12.0, 1.0, 10.0))), day.entries.single().ingredients)
        assertEquals(listOf(DishIngredient("F-1", "Arroz", flexible = true, recipeAmount = 46.0, amount = 80.0, recipeValues = Macros(166.6, 3.2, 36.8, 0.2))), day.plannedMeals.single().ingredients)
    }

    /** CMD-LogPlannedMeal, CMD-LogFood and CMD-UpdateDiaryEntry take only the ingredients that changed (RN-ALI-DIARIO-022). */
    @Test
    fun `(RF-ALI-DIARIO-019) C01 só o ingrediente mudado vai no pedido, em gramas`() = runTest {
        val changed = listOf(IngredientAmount("F-1", 60.0))
        val expected = """[{"foodId":"F-1","amount":60.0}]"""
        val ids = """{"result":{"entryIds":["E-1"]},"version":1}"""
        fun amounts() = Json.parseToJsonElement(sent).jsonObject["ingredientAmounts"]?.toString()

        gateway(ids).logPlannedMeal("FAM-1", "M-1", LocalDate.parse("2026-12-12"), Meal.Lunch, ingredientAmounts = changed)
        assertEquals(expected, amounts())
        gateway("""{"version":1}""").updateDiaryEntry("FAM-1", "E-1", ingredientAmounts = changed)
        assertEquals(expected, amounts())
        gateway(ids).logFood("FAM-1", "M-1", LocalDate.parse("2026-12-12"), Meal.Lunch, listOf(LogItem.Recipe("R-1", 1.0, changed), LogItem.Recipe("R-2", 1.0)))
        val items = Json.parseToJsonElement(sent).jsonObject.getValue("items").jsonArray.map { it.jsonObject }
        assertEquals(listOf(expected, null), items.map { it["ingredientAmounts"]?.toString() })
    }

    /** A planned meal with several items: what each one is, and only what changed goes back (RN-ALI-CARDAPIO-026). */
    @Test
    fun `(RF-ALI-CARDAPIO-021) C09 os itens do planejado chegam na medida deles, e o registro leva só o que mudou`() = runTest {
        val rice = """{"itemId":"F-1","name":"Arroz","itemKind":"food","quantity":265,"kcal":326,"serving":{"quantity":150,"measureId":"gram","measureName":"gram","baseAmount":150,"baseUnit":"g"}}"""
        val curry = """{"itemId":"R-1","name":"Curry","itemKind":"recipe","quantity":1.25,"kcal":400}"""
        val day = assertIs<MfpResult.Success<FoodDiary>>(
            gateway("""{"date":"2026-12-12","entries":[],"totals":{"kcal":0,"proteinG":0,"carbsG":0,"fatG":0},"targets":null,"remainingKcal":null,"meals":[],"plannedMeals":[{"meal":"lunch","recipeId":"F-1","recipeName":"Arroz","itemKind":"food","portion":1.75,"kcal":726,"items":[$rice,$curry]}]}""")
                .getFoodDiary("FAM-1", "M-1", LocalDate.parse("2026-12-12")),
        ).value
        val (first, second) = day.plannedMeals.single().lines
        assertEquals(listOf("F-1", 265.0, true, FoodServing(1.0, "gram", "gram", 1.0, liquid = false)), listOf(first.itemId, first.portion, first.food, first.serving))
        assertEquals(listOf("R-1", 1.25, false, null), listOf(second.itemId, second.portion, second.food, second.serving))

        val items = listOf(PlannedItemLog("F-1", 200.0), PlannedItemLog("R-1", replacement = LogItem.Food("F-2", "medium", 2.0)), PlannedItemLog("F-3", ingredientAmounts = listOf(IngredientAmount("F-4", 0.0))))
        val saved = gateway("""{"result":{"entryIds":["E-1","E-2","E-3"]},"version":1}""").logPlannedItems("FAM-1", "M-1", LocalDate.parse("2026-12-12"), Meal.Lunch, items)
        assertEquals(listOf("E-1", "E-2", "E-3"), assertIs<MfpResult.Success<LogResult>>(saved).value.entryIds)
        val body = Json.parseToJsonElement(sent).jsonObject
        assertEquals(setOf("familyId", "memberId", "date", "meal", "locale", "items"), body.keys)
        assertEquals("""[{"itemId":"F-1","quantity":200.0},{"itemId":"R-1","replacement":{"kind":"food","foodId":"F-2","measureId":"medium","quantity":2.0}},{"itemId":"F-3","ingredientAmounts":[{"foodId":"F-4","amount":0.0}]}]""", body.getValue("items").toString())
    }

    /** CMD-UpdateDiaryEntry of quick calories: only what changed goes, and a null description goes back to the default. */
    @Test
    fun `(RF-ALI-DIARIO-020) C02 Mudar só um macro - só o que mudou vai no pedido`() = runTest {
        val gateway = gateway("""{"version":1}""")
        gateway.updateDiaryEntry("FAM-1", "E-1", quick = QuickChanges(proteinG = 12.0))
        assertEquals("""{"familyId":"FAM-1","entryId":"E-1","quick":{"proteinG":12.0}}""", sent)
        gateway.updateDiaryEntry("FAM-1", "E-1", quick = QuickChanges(name = ""))
        assertEquals("""{"familyId":"FAM-1","entryId":"E-1","quickName":null}""", sent)
        gateway.updateDiaryEntry("FAM-1", "E-1", quick = QuickChanges(fatG = 0.0, name = "Lanche"))
        assertEquals("""{"familyId":"FAM-1","entryId":"E-1","quickName":"Lanche","quick":{"fatG":0.0}}""", sent)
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
