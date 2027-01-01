package com.myfamilypal.feature.menu

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.menu.adapters.outbound.HttpMenuGateway
import com.myfamilypal.feature.menu.adapters.outbound.appLocale
import com.myfamilypal.feature.menu.domain.AdjustedMeal
import com.myfamilypal.feature.menu.domain.AmountChange
import com.myfamilypal.feature.menu.domain.DayTotal
import com.myfamilypal.feature.menu.domain.Dish
import com.myfamilypal.feature.menu.domain.FlexibleAmount
import com.myfamilypal.feature.menu.domain.FlexibleIngredient
import com.myfamilypal.feature.menu.domain.HandChanges
import com.myfamilypal.feature.menu.domain.IngredientMeasure
import com.myfamilypal.feature.menu.domain.MacroTargets
import com.myfamilypal.feature.menu.domain.Macros
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MealAdjust
import com.myfamilypal.feature.menu.domain.MealChange
import com.myfamilypal.feature.menu.domain.Slot
import com.myfamilypal.feature.menu.domain.WeeklyMenu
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
import kotlin.test.assertNull
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

/** What the app sends to servico-alimentacao, as the contracts of `codigo/contratos/nutrition` ask. */
class HttpMenuGatewayTest {
    /** CMD-GenerateWeeklyMenu names the marked foods of the base catalog in the app's language (DEC-1565). */
    @Test
    fun `(RF-ALI-ALIMENTO-019) o cardápio é gerado com o idioma do app (DEC-1565)`() = runTest {
        var sent = ""
        val engine = MockEngine { request ->
            sent = request.body.toByteArray().decodeToString()
            respond("""{"result":{"menuId":"MENU-1","warnings":[]},"version":1}""", HttpStatusCode.OK, headersOf(HttpHeaders.ContentType, "application/json"))
        }
        val api = ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(), engine, timeZone = { "America/Sao_Paulo" }))
        val before = Locale.getDefault()
        try {
            for (language in listOf("pt-BR", "en-US")) {
                Locale.setDefault(Locale.forLanguageTag(language))
                val result = HttpMenuGateway(api, ReadYourWrites()).generateMenu("FAM-1", LocalDate.of(2026, 12, 21), replaceExisting = false, includeLateSnack = false)
                assertIs<MfpResult.Success<List<String>>>(result)
                assertEquals(language, Json.parseToJsonElement(sent).jsonObject.getValue("locale").jsonPrimitive.content)
            }
        } finally {
            Locale.setDefault(before)
        }
    }

    /** CMD-DismissMenuWarnings names the menu and every warning the banner stands for (RN-ALI-CARDAPIO-015). */
    @Test
    fun `(RF-ALI-CARDAPIO-009) fechar o aviso manda o cardápio e os códigos do aviso`() = runTest {
        var sent = ""
        val engine = MockEngine { request ->
            sent = request.body.toByteArray().decodeToString()
            respond("""{"result":{},"version":1}""", HttpStatusCode.OK, headersOf(HttpHeaders.ContentType, "application/json"))
        }
        val api = ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(), engine, timeZone = { "America/Sao_Paulo" }))
        val result = HttpMenuGateway(api, ReadYourWrites()).dismissWarnings("FAM-1", "MENU-1", listOf("allergen", "calories_low"))
        assertIs<MfpResult.Success<Unit>>(result)
        val body = Json.parseToJsonElement(sent).jsonObject
        assertEquals("MENU-1", body.getValue("menuId").jsonPrimitive.content)
        assertEquals(listOf("allergen", "calories_low"), body.getValue("warnings").jsonArray.map { it.jsonPrimitive.content })
    }

    /** CMD-ClearMenuDay and CMD-DiscardWeeklyMenu. */
    @Test
    fun `(RF-ALI-CARDAPIO-019) limpar o dia manda o cardápio e a data, e descartar só o cardápio`() = runTest {
        val sent = mutableListOf<Pair<String, String>>()
        val engine = MockEngine { request ->
            sent += request.url.encodedPath.substringAfterLast('/') to request.body.toByteArray().decodeToString()
            respond("""{"version":2}""", HttpStatusCode.OK, headersOf(HttpHeaders.ContentType, "application/json"))
        }
        val api = ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(), engine, timeZone = { "America/Sao_Paulo" }))
        val menu = HttpMenuGateway(api, ReadYourWrites())
        assertIs<MfpResult.Success<Unit>>(menu.clearDay("FAM-1", "MENU-1", LocalDate.of(2026, 12, 12)))
        assertIs<MfpResult.Success<Unit>>(menu.discardMenu("FAM-1", "MENU-1"))
        assertEquals(
            listOf(
                "ClearMenuDay" to """{"familyId":"FAM-1","menuId":"MENU-1","date":"2026-12-12"}""",
                "DiscardWeeklyMenu" to """{"familyId":"FAM-1","menuId":"MENU-1"}""",
            ),
            sent,
        )
    }

    /** CMD-UpdateMenuMeal sends only what changed, and QRY-GetWeeklyMenu brings each member's amounts. */
    @Test
    fun `(RF-ALI-CARDAPIO-014) as quantidades dos ingredientes flexíveis seguem o contrato`() = runTest {
        var sent = ""
        val engine = MockEngine { request ->
            sent = request.body.toByteArray().decodeToString()
            val body = if (sent.isNotEmpty()) """{"version":2}""" else """{"menu":{"menuId":"MENU-1","weekStart":"2026-12-07","status":"approved","meals":[{"date":"2026-12-12","meal":"lunch",
                "recipeId":"REC-1","recipeName":"Frango ao curry com arroz","servings":[{"memberId":"M1","servings":1}],"perServing":{"kcal":620,"proteinG":43,"carbsG":65,"fatG":21},
                "flexibleIngredients":[{"foodId":"FOOD-1","name":"Arroz branco cru","unit":"g","amountPerServing":46.25,"members":[{"memberId":"M1","amount":60,"adjusted":true,"manual":false}],"totalAmount":60}],
                "ingredients":[{"foodId":"FOOD-1","name":"Arroz branco cru","unit":"g","flexible":true,"amountPerServing":46.25,"values":{"kcal":167.5,"proteinG":3.2,"carbsG":37,"fatG":0.2}},
                {"foodId":"FOOD-2","name":"Pão","unit":"g","measure":{"measureId":"M-1","measureName":"slice","baseAmount":25},"flexible":false,"amountPerServing":50,"values":{"kcal":135,"proteinG":4.5,"carbsG":27.5,"fatG":1}}]}],
                "dayTotals":[{"memberId":"M1","date":"2026-12-12","values":{"kcal":2094,"proteinG":139,"carbsG":226,"fatG":69}}]}}"""
            respond(body, HttpStatusCode.OK, headersOf(HttpHeaders.ContentType, "application/json"))
        }
        val api = ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(), engine, timeZone = { "America/Sao_Paulo" }))
        val gateway = HttpMenuGateway(api, ReadYourWrites())
        val menu = assertIs<MfpResult.Success<WeeklyMenu?>>(gateway.getWeeklyMenu("FAM-1", LocalDate.of(2026, 12, 7))).value!!
        val rice = FlexibleIngredient("FOOD-1", "Arroz branco cru", liquid = false, 46.25, listOf(FlexibleAmount("M1", 60.0, adjusted = true, manual = false)), 60.0)
        assertEquals(listOf(rice), menu.meals.single().flexibleIngredients)
        assertEquals(listOf(null, IngredientMeasure("M-1", "slice", 25.0)), menu.meals.single().ingredients.map { it.measure })
        assertEquals(Macros(167.5, 3.2, 37.0, 0.2), menu.meals.single().ingredients.first().values)
        assertEquals(listOf(DayTotal("M1", LocalDate.of(2026, 12, 12), Macros(2094.0, 139.0, 226.0, 69.0))), menu.dayTotals)
        assertIs<MfpResult.Success<Unit>>(gateway.updateMeal("FAM-1", "MENU-1", MealChange(Slot(LocalDate.of(2026, 12, 12), Meal.Lunch), byHand = HandChanges(amounts = listOf(AmountChange("M1", "FOOD-1", 50.0))))))
        val expected = """{"familyId":"FAM-1","menuId":"MENU-1","date":"2026-12-12","meal":"lunch","ingredientAmounts":[{"memberId":"M1","foodId":"FOOD-1","amount":50.0}]}"""
        assertEquals(Json.parseToJsonElement(expected), Json.parseToJsonElement(sent))
    }

    private val requests = mutableListOf<Pair<String, String>>()
    private val keys = mutableListOf<String?>()

    /** The gateway over a service that answers [body], keeping each request's path and body. */
    private fun answering(body: String): HttpMenuGateway {
        val engine = MockEngine { request ->
            requests += request.url.encodedPath to request.body.toByteArray().decodeToString()
            keys += request.headers["Idempotency-Key"]
            respond(body, HttpStatusCode.OK, headersOf(HttpHeaders.ContentType, "application/json"))
        }
        return HttpMenuGateway(ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(), engine, timeZone = { "America/Sao_Paulo" })), ReadYourWrites())
    }

    /** QRY-PreviewMenuDay is the only query by POST, and takes no Idempotency-Key (ADR-0092). */
    @Test
    fun `(RF-ALI-CARDAPIO-015) a prévia da troca do prato e da volta ao calculado segue o contrato`() = runTest {
        val gateway = answering(
            """{"date":"2026-12-12","partial":true,"meals":[],"coverage":[],"suggestions":[],"unavailable":[],"adjusted":{"meal":{"date":"2026-12-12","meal":"lunch","recipeId":"REC-2",
            "recipeName":"Salada","itemKind":"recipe","servings":[{"memberId":"M1","servings":1.75,"manual":false}],"perServing":{"kcal":350,"proteinG":16,"carbsG":44,"fatG":12}},
            "dayTotals":[{"memberId":"M1","date":"2026-12-12","values":{"kcal":2100,"proteinG":100,"carbsG":200,"fatG":60}}]}}""",
        )
        val day = LocalDate.of(2026, 12, 12)
        val adjusted = assertIs<MfpResult.Success<AdjustedMeal>>(gateway.previewMeal("FAM-1", day, MealAdjust(Meal.Lunch, "REC-2", listOf("M1")))).value
        assertEquals("Salada" to 1.75, adjusted.meal.recipeName to adjusted.meal.servings.single().servings)
        assertEquals(2100.0, adjusted.dayTotals.single().values.kcal)
        val (path, body) = requests.single()
        assertEquals("/api/nutrition/v1/queries/PreviewMenuDay", path)
        assertEquals(listOf<String?>(null), keys.toList())
        val expected = """{"familyId":"FAM-1","date":"2026-12-12","choices":[],"adjust":{"meal":"lunch","recipeId":"REC-2","recalculate":["M1"]},"locale":"${appLocale()}"}"""
        assertEquals(Json.parseToJsonElement(expected), Json.parseToJsonElement(body))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-015) os pratos da família vêm da mesma consulta, com o que cada um tem de restrição`() = runTest {
        val gateway = answering(
            """{"date":"2026-12-12","partial":true,"meals":[],"coverage":[],"suggestions":[],"unavailable":[],"dishes":[{"recipeId":"FOOD-1","itemKind":"food","name":"Iogurte","meals":["afternoon_snack"],
            "perServing":{"kcal":100,"proteinG":5,"carbsG":10,"fatG":3},"warnings":["allergen:milk"]}]}""",
        )
        val dishes = assertIs<MfpResult.Success<List<Dish>>>(gateway.listDishes("FAM-1", LocalDate.of(2026, 12, 12))).value
        assertEquals(listOf(Dish("FOOD-1", isFood = true, "Iogurte", listOf(Meal.AfternoonSnack), Macros(100.0, 5.0, 10.0, 3.0), listOf("allergen:milk"))), dishes)
        assertEquals("true", Json.parseToJsonElement(requests.single().second).jsonObject.getValue("listDishes").jsonPrimitive.content)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-015) a meta de quem está sendo ajustado, ou nenhuma`() = runTest {
        assertEquals(MacroTargets(2200.0, 138.0, null, 73.0), assertIs<MfpResult.Success<MacroTargets?>>(answering("""{"targets":{"kcal":2200,"proteinG":138,"fatG":73}}""").getTargets("FAM-1", "M1")).value)
        assertNull(assertIs<MfpResult.Success<MacroTargets?>>(answering("""{"targets":null}""").getTargets("FAM-1", "M3")).value)
    }

    /** CMD-UpdateMenuMeal with another dish names a marked food in the app's language (DEC-1565). */
    @Test
    fun `(RF-ALI-CARDAPIO-015) salvar a troca com quem volta ao calculado segue o contrato`() = runTest {
        val gateway = answering("""{"version":2}""")
        assertIs<MfpResult.Success<Unit>>(gateway.updateMeal("FAM-1", "MENU-1", MealChange(Slot(LocalDate.of(2026, 12, 12), Meal.Lunch), "REC-2", recalculate = listOf("M1"))))
        val expected = """{"familyId":"FAM-1","menuId":"MENU-1","date":"2026-12-12","meal":"lunch","recipeId":"REC-2","recalculate":["M1"],"locale":"${appLocale()}"}"""
        assertEquals(Json.parseToJsonElement(expected), Json.parseToJsonElement(requests.single().second))
    }
}
