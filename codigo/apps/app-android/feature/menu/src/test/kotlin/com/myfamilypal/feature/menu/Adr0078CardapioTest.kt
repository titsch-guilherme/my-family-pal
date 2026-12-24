package com.myfamilypal.feature.menu

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.menu.adapters.outbound.HttpMenuGateway
import com.myfamilypal.feature.menu.adapters.outbound.NutritionReadScopes
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpMethod
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import java.io.File
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlinx.coroutines.test.currentTime
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

/**
 * ADR-0078 in the menu on Android (DEC-900): GenerateWeeklyMenu answers the version of the week it wrote, and the read of
 * the week that follows sends it back in `versions` and reads again while the service answers 409 `projection-behind`.
 * Without it the screen kept the empty week after "Gerar" (journey of RF-ALI-ALIMENTO-019 against dev, 2026-12-24).
 */
class Adr0078CardapioTest {
    private val json = headersOf(HttpHeaders.ContentType, "application/json")
    private val problem = headersOf(HttpHeaders.ContentType, "application/problem+json")
    private val sent = mutableListOf<Pair<String, String?>>()
    private var behind = 0
    private var commandVersions = """[{"aggregateId":"menu/2026-12-21","version":1}]"""

    private val engine = MockEngine { request ->
        val name = request.url.encodedPath.substringAfterLast('/')
        val versions = request.url.parameters["versions"]
        if (request.method == HttpMethod.Get) sent += name to versions
        when {
            request.method == HttpMethod.Post ->
                respond("""{"commandId":"c-1","status":"completed","aggregateId":"m-1","versions":$commandVersions,"result":{"menuId":"m-1","warnings":[]}}""", HttpStatusCode.OK, json)
            versions != null && behind > 0 -> {
                behind -= 1
                respond("""{"title":"Conflict","status":409,"code":"projection-behind"}""", HttpStatusCode.Conflict, problem)
            }
            name == "GetWeeklyMenu" -> respond("""{"menu":null}""", HttpStatusCode.OK, json)
            name == "SearchRecipes" -> respond("""{"items":[],"nextCursor":null}""", HttpStatusCode.OK, json)
            else -> respond("""{"title":"Not found","status":404}""", HttpStatusCode.NotFound, problem)
        }
    }

    private val gateway = HttpMenuGateway(
        ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(), engine, timeZone = { "America/Sao_Paulo" })),
        ReadYourWrites(),
    )
    private val week = LocalDate.parse("2026-12-21")

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 the week read after Gerar carries the version and is read again while behind`() = runTest {
        assertIs<MfpResult.Success<*>>(gateway.generateMenu("f-1", week, replaceExisting = false, includeLateSnack = false))
        behind = 1
        assertIs<MfpResult.Success<*>>(gateway.getWeeklyMenu("f-1", week))
        assertEquals(listOf("menu/2026-12-21:1", "menu/2026-12-21:1"), sent.filter { it.first == "GetWeeklyMenu" }.map { it.second })
        assertEquals(1_000L, currentTime)
        // Read once, it is forgotten: the next read goes out plainly.
        gateway.getWeeklyMenu("f-1", week)
        assertEquals(null, sent.last().second)
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 a query only carries the kinds it reads, and a command without versions changes nothing`() = runTest {
        gateway.approveMenu("f-1", "m-1")
        gateway.listRecipes("f-1")
        assertEquals(listOf<String?>(null), sent.filter { it.first == "SearchRecipes" }.map { it.second })
        commandVersions = "[]"
        gateway.approveMenu("f-1", "m-1")
        sent.clear()
        gateway.getWeeklyMenu("f-1", week)
        // The menu version of the first approval was still pending: this read takes it, then nothing is left.
        gateway.getWeeklyMenu("f-1", week)
        assertEquals(listOf("menu/2026-12-21:1", null), sent.map { it.second })
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 the table of kinds is the one of the contracts`() {
        val file = generateSequence(File(System.getProperty("user.dir")).absoluteFile) { it.parentFile }.map { File(it, "codigo/contratos/nutrition/read-scopes.json") }.first { it.isFile }
        val queries = Json.parseToJsonElement(file.readText()).jsonObject.getValue("queries").jsonObject
        val expected = queries.mapValues { (_, scope) -> scope.jsonObject.getValue("kinds").jsonArray.map { it.jsonPrimitive.content } }
        assertEquals(expected, NutritionReadScopes.kinds)
    }
}
