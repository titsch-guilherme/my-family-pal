package com.myfamilypal.feature.recipes

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.recipes.adapters.outbound.HttpRecipesGateway
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlinx.coroutines.test.runTest

/** RF-APP-DADOS-006, ADR-0078: a recipe just written is waited for by the reads of the recipes. */
class Adr0078RecipesTest {
    /** The query and the `versions` each read sent. */
    private val reads = mutableListOf<Pair<String, String?>>()
    private var behind = 0

    /** A service whose projection is [behind] for that many reads that ask for a version. */
    private fun gateway(command: String, query: String) = HttpRecipesGateway(
        ApiClient(
            MfpHttpClient.create(
                AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true),
                FakeSessionProvider(),
                MockEngine { request ->
                    val name = request.url.encodedPath.substringAfterLast('/')
                    val versions = request.url.parameters["versions"]
                    if ("/queries/" in request.url.encodedPath) reads += name to versions
                    when {
                        "/commands/" in request.url.encodedPath -> respond(command, HttpStatusCode.OK, headersOf(HttpHeaders.ContentType, "application/json"))
                        versions != null && behind-- > 0 ->
                            respond("""{"type":"about:blank","title":"behind","status":409,"code":"projection-behind"}""", HttpStatusCode.Conflict, headersOf(HttpHeaders.ContentType, "application/problem+json"))
                        else -> respond(query, HttpStatusCode.OK, headersOf(HttpHeaders.ContentType, "application/json"))
                    }
                },
                timeZone = { "America/Sao_Paulo" },
            ),
        ),
        ReadYourWrites(),
    )

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 the list waits for the recipe just deleted, then asks plainly`() = runTest {
        val gateway = gateway("""{"commandId":"c-1","status":"accepted","aggregateId":"recipe/R-1","versions":[{"aggregateId":"recipe/R-1","version":3}]}""", """{"items":[],"nextCursor":null}""")
        behind = 1
        assertIs<MfpResult.Success<Unit>>(gateway.deleteRecipe("FAM-1", "R-1"))
        repeat(2) { assertIs<MfpResult.Success<*>>(gateway.searchRecipes("FAM-1", "")) }
        assertEquals(listOf<Pair<String, String?>>("SearchRecipes" to "recipe/R-1:3", "SearchRecipes" to "recipe/R-1:3", "SearchRecipes" to null), reads)
    }
}
