package com.myfamilypal.feature.menu

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.menu.adapters.outbound.HttpMenuGateway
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
}
