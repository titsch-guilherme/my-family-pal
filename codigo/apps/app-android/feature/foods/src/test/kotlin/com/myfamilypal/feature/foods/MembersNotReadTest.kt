package com.myfamilypal.feature.foods

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.foods.adapters.outbound.HttpFoodsGateway
import com.myfamilypal.feature.foods.domain.FoodsContext
import com.myfamilypal.feature.foods.domain.FoodsGateway
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNotNull
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.test.runTest

/** DIV-2123: the list of members could not be read, so nobody but the user is known; their data never stands in for another member's. */
class MembersNotReadTest : FoodsScreenTest() {
    private var listFails = true

    /** Holds the next readings of the context until it completes. */
    private var reading: CompletableDeferred<Unit>? = null

    override fun world() = FoodsWorld { real ->
        object : FoodsGateway by real {
            override suspend fun getContext(): MfpResult<FoodsContext?> {
                val held = reading
                held?.await()
                return real.getContext().map { c -> answer(c) }
            }

            private fun answer(c: FoodsContext?) =
                if (listFails) c?.copy(memberNames = emptyMap(), members = emptyList(), membersError = MfpError.Network()) else c
        }
    }

    @Test
    fun `(RF-ALI-MACRO-002) C01 - the target of another member waits for the list of members and never shows the user's own`() {
        s.targets(member = "lia")
        s.exists("Tentar de novo")
        s.absent("Alterar a meta")
        listFails = false
        s.click("Tentar de novo")
        s.absent("Tentar de novo")
        s.exists("Lia")
    }

    @Test
    fun `(RF-ALI-DIARIO-011) C01 - the diary of another member waits for the list of members`() {
        s.diary(member = "lia")
        s.exists("Tentar de novo")
        listFails = false
        s.click("Tentar de novo")
        s.exists("Paçoca", substring = true)
    }

    @Test
    fun `(RF-ALI-DIARIO-011) C01 - logging for another member waits for the list of members`() {
        s.add(member = "lia")
        s.exists("Tentar de novo")
    }

    @Test
    fun `(RF-ALI-DIARIO-011) C01 - going to another member from the own diary reads the list again`() {
        val vm = s.diary()
        listFails = false
        vm.go(memberId = "lia")
        s.idle()
        s.exists("Paçoca", substring = true)
    }

    @Test
    fun `(RF-ALI-DIARIO-011) C01 - while the list is read the diary of another member has no day to change and never becomes the user's own`() {
        listFails = false
        val held = CompletableDeferred<Unit>().also { reading = it }
        val vm = s.diary(member = "lia")
        s.absent("Hoje", substring = true)
        vm.go(date = java.time.LocalDate.parse("2026-12-11"))
        held.complete(Unit)
        s.idle()
        s.exists("Paçoca", substring = true)
    }

    @Test
    fun `(RF-ALI-DIARIO-011) C01 - a late answer for the own diary does not cover the member asked for after it`() {
        listFails = false
        val late = CompletableDeferred<Unit>().also { reading = it }
        val vm = s.diary()
        reading = null
        vm.load("lia", null)
        s.idle()
        late.complete(Unit)
        s.idle()
        s.exists("Paçoca", substring = true)
    }

    @Test
    fun `(RF-ALI-MACRO-002) C01 - the user's own target opens without the list of members`() {
        s.targets()
        s.absent("Tentar de novo")
        s.exists("Alterar a meta")
    }

    @Test
    fun `(RF-ALI-DIARIO-005) C01 - logging a recipe for the user opens without the list of members`() {
        s.add(member = "", date = "", recipe = "receita-frango-ao-curry-com-arroz")
        s.absent("Tentar de novo")
        s.exists("620")
    }

    @Test
    fun `(RF-ALI-MACRO-002) C01 - the context says when the list of members could not be read`() = runTest {
        val engine = MockEngine { request ->
            val json = headersOf(HttpHeaders.ContentType, "application/json")
            if (request.url.encodedPath.endsWith("GetMyContext")) {
                respond("""{"userId":"U-1","displayName":"Guilherme","family":{"familyId":"FAM-1","memberId":"MEM-1","name":"Souza","role":"admin","kind":"adult"}}""", HttpStatusCode.OK, json)
            } else {
                respond("""{"type":"about:blank","title":"down","status":503}""", HttpStatusCode.ServiceUnavailable, json)
            }
        }
        val api = ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(), engine, timeZone = { "America/Sao_Paulo" }))
        val context = assertIs<MfpResult.Success<FoodsContext?>>(HttpFoodsGateway(api, ReadYourWrites()).getContext()).value
        assertEquals("MEM-1", context?.memberId)
        assertNotNull(context?.membersError)
    }
}
