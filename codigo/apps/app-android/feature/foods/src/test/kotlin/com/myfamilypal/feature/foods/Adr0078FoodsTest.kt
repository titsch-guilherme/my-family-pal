package com.myfamilypal.feature.foods

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.foods.adapters.outbound.HttpFoodsGateway
import com.myfamilypal.feature.foods.domain.ItemKind
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import java.io.File
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlinx.coroutines.test.runTest

/** RF-APP-DADOS-006, ADR-0078: a food just written is waited for by the reads of the catalog, and only by them. */
class Adr0078FoodsTest {
    /** The query and the `versions` each read sent. */
    private val reads = mutableListOf<Pair<String, String?>>()
    private var behind = 0

    /** A service whose projection is [behind] for that many reads that ask for a version. */
    private fun gateway(command: String, query: String) = HttpFoodsGateway(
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

    private val added = """{"commandId":"c-1","status":"accepted","aggregateId":"food/F-1","result":{"foodId":"F-1"},"versions":[{"aggregateId":"food/F-1","version":1}]}"""
    private val page = """{"items":[],"nextCursor":null}"""

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 the list waits for the food just added to the family, then asks plainly`() = runTest {
        val gateway = gateway(added, page)
        behind = 2
        assertIs<MfpResult.Success<String>>(gateway.addFoodToFamilyCatalog("FAM-1", "B-1", null))
        repeat(2) { assertIs<MfpResult.Success<*>>(gateway.searchFoods("FAM-1", "", null, null)) }
        assertEquals(listOf<Pair<String, String?>>("SearchFoods" to "food/F-1:1", "SearchFoods" to "food/F-1:1", "SearchFoods" to "food/F-1:1", "SearchFoods" to null), reads)
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 a read of other documents does not wait for the food`() = runTest {
        val gateway = gateway(added, """{"diet":null,"restrictions":[],"excludedAllergens":[]}""")
        gateway.addFoodToFamilyCatalog("FAM-1", "B-1", null)
        gateway.getDietaryRestrictions("FAM-1", "MEM-1")
        assertEquals(listOf<Pair<String, String?>>("GetDietaryRestrictions" to null), reads)
    }

    /** DIV-1625: the heart stayed marked because the read after unmarking came from before the write. */
    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 the favorites wait for the item just unmarked`() = runTest {
        val gateway = gateway("""{"commandId":"c-1","status":"accepted","aggregateId":"M-1","versions":[{"aggregateId":"favorite/family#food#F-1","version":2}]}""", """{"recent":[],"favorites":[]}""")
        behind = 1
        assertIs<MfpResult.Success<Unit>>(gateway.setFavoriteItem("FAM-1", "M-1", ItemKind.Food, "F-1", favorite = false))
        assertIs<MfpResult.Success<*>>(gateway.listRecentAndFavoriteItems("FAM-1", "M-1"))
        assertEquals(List(2) { "ListRecentAndFavoriteItems" to "favorite/family#food#F-1:2" }, reads.map { it.first to it.second.orEmpty() })
    }

    /** Every command of the gateway keeps what it wrote: one sent around `NutritionApi` would leave the list behind again. */
    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 no nutrition call goes around the versions`() {
        val source = generateSequence(File(System.getProperty("user.dir")).absoluteFile) { it.parentFile }
            .map { File(it, "src/main/kotlin/com/myfamilypal/feature/foods/adapters/outbound/HttpFoodsGateway.kt") }.first { it.isFile }.readText()
        assertEquals(emptyList(), Regex("""\bapi\.(query|command)<[^\n]*\(\s*N\.\w+""").findAll(source).map { it.value }.toList())
    }
}
