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
import com.myfamilypal.feature.foods.domain.DailyAmount
import com.myfamilypal.feature.foods.domain.DailyFood
import com.myfamilypal.feature.foods.domain.DailyFoods
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.MemberTargets
import com.myfamilypal.feature.foods.domain.NewWeightGoal
import com.myfamilypal.feature.foods.domain.PercentSplit
import com.myfamilypal.feature.foods.domain.ProfileField
import com.myfamilypal.feature.foods.domain.ProfileWrites
import com.myfamilypal.feature.foods.domain.Sex
import com.myfamilypal.feature.foods.domain.Suggestion
import com.myfamilypal.feature.foods.domain.SuggestionHealthWrites
import com.myfamilypal.feature.foods.domain.SuggestionParams
import com.myfamilypal.feature.foods.domain.SuggestionPrefill
import com.myfamilypal.feature.foods.domain.TargetsInput
import com.myfamilypal.feature.foods.domain.WeightGoal
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.content.OutgoingContent
import io.ktor.http.headersOf
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertTrue
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

/**
 * RF-ALI-MACRO-002: the body of SetMemberMacroTargets follows its contract in `codigo/contratos/nutrition`. The
 * contract requires `targets.mode`; the app's client leaves out values equal to the default, and "grams" is the
 * default, so a target in grams went without `mode` and the service answered 400 (review of PR 467, finding 5).
 */
class HttpFoodsGatewayTargetsTest {
    private val json = headersOf(HttpHeaders.ContentType, "application/json")
    private val bodies = mutableMapOf<String, JsonElement>()

    private val locales = mutableListOf<String?>()
    private val queries = mutableListOf<Map<String, String>>()

    private fun gateway(answer: String = """{"commandId":"c-1","status":"accepted","aggregateId":"agg-1"}""") = HttpFoodsGateway(
        ApiClient(
            MfpHttpClient.create(
                AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true),
                FakeSessionProvider(),
                MockEngine { request ->
                    val name = request.url.encodedPath.substringAfterLast('/')
                    (request.body as? OutgoingContent.ByteArrayContent)?.bytes()?.decodeToString()?.let { bodies[name] = Json.parseToJsonElement(it) }
                    queries += request.url.parameters.entries().associate { it.key to it.value.first() }
                    locales += request.url.parameters["locale"]
                    respond(answer, HttpStatusCode.OK, json)
                },
                timeZone = { "America/Sao_Paulo" },
            ),
        ),
        ReadYourWrites(),
    )

    private fun assertValid(name: String, service: String = "nutrition"): JsonElement {
        val body = requireNotNull(bodies[name]) { "no body for $name" }
        val errors = ContractSchemas.commandErrors(service, name, body)
        assertTrue(errors.isEmpty(), "$name body $body breaks the contract: $errors")
        return body
    }

    @Test
    fun `RF-ALI-MACRO-002 a target in grams is sent with its mode and an empty macro as null`() = runTest {
        val r = gateway().setMemberMacroTargets("f-1", "m-1", TargetsInput(percentMode = false, kcal = null, proteinG = 120.0, carbsG = null, fatG = 60.0))
        assertIs<MfpResult.Success<Unit>>(r)
        val body = assertValid("SetMemberMacroTargets")
        val targets = body.jsonObject["targets"]!!.jsonObject
        assertEquals("grams", targets["mode"]?.jsonPrimitive?.content)
        // A macro left empty goes as null: the contract requires the key.
        assertEquals(JsonNull, targets["carbsG"])
    }

    @Test
    fun `RF-ALI-MACRO-002 a target in percent is sent with its mode and split`() = runTest {
        val r = gateway().setMemberMacroTargets("f-1", "m-1", TargetsInput(percentMode = true, kcal = 2000.0, proteinG = 100.0, carbsG = 250.0, fatG = 67.0, percent = PercentSplit(50, 20, 30)))
        assertIs<MfpResult.Success<Unit>>(r)
        val body = assertValid("SetMemberMacroTargets")
        assertEquals("percent", body.jsonObject["targets"]!!.jsonObject["mode"]?.jsonPrimitive?.content)
    }

    @Test
    fun `RF-ALI-MACRO-013 a daily food goes with its amount, and null takes it off`() = runTest {
        assertIs<MfpResult.Success<Unit>>(gateway().setDailyFood("f-1", "m-1", "alimento-maca", DailyAmount("gram", 30.5)))
        val amount = assertValid("SetDailyFood").jsonObject["amount"]!!.jsonObject
        assertEquals(listOf("gram", "30.5"), listOf("measureId", "quantity").map { amount[it]!!.jsonPrimitive.content })
        assertIs<MfpResult.Success<Unit>>(gateway().setDailyFood("f-1", "m-1", "alimento-maca", null))
        // The contract requires the key: the app's client leaves out what is null.
        assertEquals(JsonNull, assertValid("SetDailyFood").jsonObject["amount"])
    }

    @Test
    fun `RF-ALI-MACRO-013 the target comes with the daily foods, named in the app's language`() = runTest {
        val item = """{"foodId":"a-1","name":"Café com leite","composite":true,"measureId":"m-9","measureName":"xícara","quantity":1,"baseAmount":210,"baseUnit":"mL","values":{"kcal":72.7,"proteinG":1.8,"carbsG":12.9,"fatG":1.7}}"""
        val r = gateway("""{"targets":{"kcal":2200,"proteinG":138,"carbsG":248,"fatG":73,"mode":"grams"},"staleSuggestion":false,"dailyFoods":{"totals":{"kcal":72.7,"proteinG":1.8,"carbsG":12.9,"fatG":1.7},"items":[$item]}}""")
            .getMemberMacroTargets("f-1", "m-1", includeHistory = false)
        val values = Macros(72.7, 1.8, 12.9, 1.7)
        assertEquals(DailyFoods(values, listOf(DailyFood("a-1", "Café com leite", true, "m-9", "xícara", 1.0, 210.0, true, values))), assertIs<MfpResult.Success<MemberTargets>>(r).value.dailyFoods)
        assertTrue(locales.last() in setOf("pt-BR", "en-US"), "locale ${locales.last()}")
    }

    @Test
    fun `RF-ALI-MACRO-010 the calculation goes with the contract's names and brings the account`() = runTest {
        val prefill = """{"goal":"lose","currentWeightKg":72,"targetWeightKg":68,"hasWeightGoal":true,"activityLevel":"very_active","restingKcal":null}"""
        val answer = """{"suggested":{"kcal":1800,"proteinG":113,"carbsG":203,"fatG":60,"mode":"percent","percent":{"carbs":45,"protein":25,"fat":30},"origin":"suggested"},"explanation":{"bmrKcal":1415,"factor":1.9,"adjustmentKcal":-396,"floorApplied":false},"missingProfile":["height","birthDate"],"prefill":$prefill,"problem":null}"""
        val params = SuggestionParams(WeightGoal.Lose, "very-active", pacePercentPerWeek = 0.75, restingKcal = 1500, weightKg = 72.0, targetWeightKg = 68.0, heightCm = 165.0, sex = Sex.Female, birthDate = LocalDate.parse("1991-03-20"))
        val r = assertIs<MfpResult.Success<Suggestion>>(gateway(answer).calculateSuggestedMacroTargets("f-1", "m-1", params)).value
        val sent = queries.last()
        assertEquals(emptyList(), ContractSchemas.queryParamErrors("nutrition", "CalculateSuggestedMacroTargets", sent))
        assertEquals(listOf("lose", "very_active", "0.75", "1500", "female", "1991-03-20"), listOf("goal", "activityLevel", "pacePercentPerWeek", "restingKcal", "sex", "birthDate").map { sent[it] })
        assertEquals(SuggestionPrefill(WeightGoal.Lose, 72.0, 68.0, true, "very-active", null), r.prefill)
        assertEquals(listOf(ProfileField.Height, ProfileField.BirthDate), r.missingProfile)
        assertEquals(2690, r.explanation?.maintenanceKcal)
        // Without a goal and a level the query only says what is known.
        gateway(answer).calculateSuggestedMacroTargets("f-1", "m-1", null)
        assertEquals(setOf("familyId", "memberId"), queries.last().keys)
    }

    @Test
    fun `RF-ALI-MACRO-010 what the health area did not have goes by its contracts`() = runTest {
        val profile = ProfileWrites(165.0, Sex.Female, LocalDate.parse("1991-03-20"), "very-active", 1500)
        assertIs<MfpResult.Success<Unit>>(gateway().writeSuggestionHealth("f-1", "m-1", SuggestionHealthWrites(profile, NewWeightGoal(72.0, 68.0, "Chegar a 68 kg")), LocalDate.parse("2026-12-12")))
        assertValid("UpdateHealthProfile", "health")
        assertValid("CreateGoal", "health")
        // The new goal already records the weight.
        assertEquals(null, bodies["RecordProgress"])
        assertIs<MfpResult.Success<Unit>>(gateway().writeSuggestionHealth("f-1", "m-1", SuggestionHealthWrites(weightKg = 72.0), LocalDate.parse("2026-12-12")))
        assertValid("RecordProgress", "health")
    }

    @Test
    fun `RF-ALI-MACRO-010 the name of the weight goal comes from the health area`() = runTest {
        val goals = """{"items":[{"type":"performance","title":"Correr 5 km"},{"type":"body_weight","title":"Voltar aos 78 kg"}]}"""
        assertEquals("Voltar aos 78 kg", assertIs<MfpResult.Success<String?>>(gateway(goals).getActiveWeightGoalTitle("f-1", "m-1")).value)
        assertEquals(null, assertIs<MfpResult.Success<String?>>(gateway("""{"items":[]}""").getActiveWeightGoalTitle("f-1", "m-1")).value)
    }

    @Test
    fun `RF-ALI-MACRO-012 the target brings the weight it used and today's`() = runTest {
        val r = gateway("""{"targets":{"kcal":2200,"proteinG":138,"carbsG":248,"fatG":73,"mode":"grams","origin":"suggested"},"staleSuggestion":true,"suggestionWeightKg":84,"currentWeightKg":81.4,"weightGoalTargetKg":78}""")
            .getMemberMacroTargets("f-1", "m-1", includeHistory = false)
        val t = assertIs<MfpResult.Success<MemberTargets>>(r).value
        assertEquals(listOf<Any?>(true, 84.0, 81.4, 78.0), listOf(t.staleSuggestion, t.suggestionWeightKg, t.currentWeightKg, t.weightGoalTargetKg))
    }
}
