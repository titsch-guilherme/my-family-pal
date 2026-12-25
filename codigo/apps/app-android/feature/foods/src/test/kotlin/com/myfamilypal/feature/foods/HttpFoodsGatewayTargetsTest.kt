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
import com.myfamilypal.feature.foods.domain.PercentSplit
import com.myfamilypal.feature.foods.domain.TargetsInput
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

    private fun gateway() = HttpFoodsGateway(
        ApiClient(
            MfpHttpClient.create(
                AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true),
                FakeSessionProvider(),
                MockEngine { request ->
                    val name = request.url.encodedPath.substringAfterLast('/')
                    (request.body as? OutgoingContent.ByteArrayContent)?.bytes()?.decodeToString()?.let { bodies[name] = Json.parseToJsonElement(it) }
                    respond("""{"commandId":"c-1","status":"accepted","aggregateId":"agg-1"}""", HttpStatusCode.OK, json)
                },
                timeZone = { "America/Sao_Paulo" },
            ),
        ),
        ReadYourWrites(),
    )

    private fun assertValid(name: String): JsonElement {
        val body = requireNotNull(bodies[name]) { "no body for $name" }
        val errors = ContractSchemas.commandErrors("nutrition", name, body)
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
}
