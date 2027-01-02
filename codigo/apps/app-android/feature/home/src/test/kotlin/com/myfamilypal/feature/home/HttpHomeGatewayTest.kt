package com.myfamilypal.feature.home

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.contracts.AggregateVersion
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.networking.NutritionApi
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.home.adapters.outbound.HttpHomeGateway
import com.myfamilypal.feature.home.domain.FailedInvite
import com.myfamilypal.feature.home.domain.McpRequest
import com.myfamilypal.feature.home.domain.MealSlot
import com.myfamilypal.feature.home.domain.SummaryPeriod
import com.myfamilypal.feature.home.domain.WorkoutState
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlinx.coroutines.test.runTest

/** RN-INI-RESUMO-009: the Home reads each card from the owning service's own query, the same calls as the web-app. */
class HttpHomeGatewayTest {
    private val json = headersOf(HttpHeaders.ContentType, "application/json")
    private val calls = mutableListOf<String>()
    private var workout = "done"
    private var mcp = """{"access":"not_granted"}"""
    private val versions = ReadYourWrites()
    private val period = SummaryPeriod.of(LocalDate.of(2026, 12, 8))

    /** How many times GetMyContext says the projection is behind; a read without `minVersion` meanwhile has no family yet. */
    private var behind = 0

    /** Another read of the account catches up, and forgets the version, while the first GetMyContext travels. */
    private var familyReadsMeanwhile = false

    private fun engine() = MockEngine { request ->
        val path = request.url.encodedPath
        val q = request.url.parameters
        calls += path + "?" + q.names().sorted().joinToString("&") { "$it=${q[it]}" }
        if (q["familyId"] == "F-DOWN") return@MockEngine respond("""{"title":"Unavailable","status":503}""", HttpStatusCode.ServiceUnavailable, json)
        if (path.endsWith("/GetMyContext") && familyReadsMeanwhile) {
            familyReadsMeanwhile = false
            // Família asked after this read left, waited for the version and forgot it; this answer is from before the family.
            versions.read("u-1") { MfpResult.Success(Unit) }
            return@MockEngine respond("""{"userId":"u-1","displayName":"Guilherme Titschkoski","family":null}""", HttpStatusCode.OK, json)
        }
        if (path.endsWith("/GetMyContext") && behind > 0) {
            if (q["minVersion"] == null) return@MockEngine respond("""{"userId":"u-1","displayName":"Guilherme Titschkoski","family":null}""", HttpStatusCode.OK, json)
            behind--
            return@MockEngine respond("""{"type":"about:blank","title":"behind","status":409,"code":"projection-behind"}""", HttpStatusCode.Conflict, headersOf(HttpHeaders.ContentType, "application/problem+json"))
        }
        val body = when (path.substringAfterLast('/')) {
            "GetMyContext" -> """{"userId":"u-1","displayName":"Guilherme Titschkoski","family":{"familyId":"F-1","name":"Silva","memberId":"M-GUI","kind":"adult","role":"admin"}}"""
            "GetWeeklyMenu" -> if (q["weekStart"] == "2026-12-07") """{"menu":{"menuId":"MENU-1","weekStart":"2026-12-07","status":"draft","meals":[
                {"date":"2026-12-08","meal":"dinner","recipeId":"R-1","recipeName":"Salada de grão-de-bico","servings":[],"perServing":{"kcal":400,"protein":20,"carbs":40,"fat":10}},
                {"date":"2026-12-08","meal":"brunch","recipeId":"R-2","recipeName":"?","servings":[],"perServing":{"kcal":1,"protein":1,"carbs":1,"fat":1}}]}}""" else """{"menu":null}"""
            "ListPendingInvites" -> """{"items":[{"inviteId":"I-ANA","type":"join","targetMemberId":"M-ANA","invitedName":"Ana","state":"expired","expiresAt":"2026-12-01T00:00:00Z"},
                {"inviteId":"I-BIA","type":"join","targetMemberId":"M-BIA","invitedName":"Bia","state":"open","expiresAt":"2026-12-20T00:00:00Z"}]}"""
            "ListFamilyMembers" -> if (q["nextToken"] == null) """{"items":[{"memberId":"M-GUI","displayName":"G","kind":"adult","status":"active"},{"memberId":"M-ANA","displayName":"Ana","kind":"adult","status":"pending"},
                {"memberId":"M-PET","displayName":"Rex","kind":"pet","status":"active"}],"nextToken":"t-2"}""" else """{"items":[{"memberId":"M-LIA","displayName":"Lia","kind":"dependent","status":"active"}],"nextToken":null}"""
            "GetHomeNutritionSummary" -> NUTRITION
            "GetMyMcpAccess" -> mcp
            "GetHomeHealthSummary" -> HEALTH.replace("STATE", workout)
            else -> return@MockEngine respond("""{"title":"Not found","status":404}""", HttpStatusCode.NotFound, json)
        }
        respond(body, HttpStatusCode.OK, json)
    }

    private fun gateway(versions: ReadYourWrites = this.versions) = HttpHomeGateway(
        ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(), engine(), timeZone = { "America/Sao_Paulo" })),
        versions,
    )

    private fun <T> MfpResult<T>.ok(): T = (this as MfpResult.Success).value

    @Test fun `(RF-IA-MCP-010) C02 Aviso no Início - the requests as of the answer the person just gave, and none without the access`() = runTest {
        val g = gateway()
        assertEquals(emptyList(), g.mcpRequests().ok())
        g.myContext().ok()
        versions.record(listOf(AggregateVersion("u-1", 5)))
        mcp = """{"access":"granted","serverUrl":"https://my-family-pal.com/mcp","notice":{"currentVersion":1,"acceptedVersion":1,"acceptedAt":"2026-12-05T14:00:00Z"},"clients":[],
            "requests":[{"connectionId":"c-1","name":"Muse","site":"agent.meta.ai","requestedAt":"2026-12-08T12:38:00Z"}]}"""
        assertEquals(listOf(McpRequest("c-1", "Muse")), g.mcpRequests().ok())
        assertEquals("/api/family/v1/queries/GetMyMcpAccess?minVersion=5", calls.last())
    }

    @Test fun `(RNF-CQRS-CONS-001) ADR-0078 the nutrition summary waits for the diary entry just written in Alimentação`() = runTest {
        versions.record(listOf(AggregateVersion(NutritionApi.OWN + "entry/E-1", 1)))
        gateway().nutritionSummary("F-1", period).ok()
        assertEquals(listOf("/api/nutrition/v1/queries/GetHomeNutritionSummary?date=2026-12-08&familyId=F-1&from=2026-09-08&versions=entry/E-1:1"), calls)
    }

    /** DIV-2112: an `entry` is a meal in one service and a measure in the other. */
    @Test fun `(RNF-CQRS-CONS-001) ADR-0078 the health summary waits for the measure just written, not for the meal`() = runTest {
        versions.record(listOf(AggregateVersion(NutritionApi.OWN + "entry/E-1", 1), AggregateVersion("entry/P-1", 3)))
        gateway().healthSummary("F-1", period).ok()
        assertEquals("entry/P-1:3", calls.single().substringAfter("versions="))
    }

    @Test fun `(RF-INI-PASSOS-001) C01 right after the family is created the Home waits for the account to have it`() = runTest {
        behind = 1
        val context = gateway(ReadYourWrites().apply { record(listOf(AggregateVersion("u-1", 2))) }).myContext().ok()
        assertEquals("F-1", context.familyId)
        assertEquals(true, context.isAdmin, "\"Adicionar membros\" is a step of the admin")
        assertEquals(listOf("", "minVersion=2", "minVersion=2"), calls.map { it.substringAfter("GetMyContext?") })
    }

    @Test fun `(RF-INI-PASSOS-004) C01 the Home does not keep an answer without the family when Família already waited for it (DIV-2051)`() = runTest {
        familyReadsMeanwhile = true
        versions.record(listOf(AggregateVersion("u-1", 2)))
        val g = gateway()
        assertEquals("F-1", g.myContext().ok().familyId)
        assertEquals(2, calls.size)
        g.myContext().ok()
        assertEquals(3, calls.size, "the version already read is not asked for again")
    }

    @Test fun `RF-INI-RESUMO-009 cada cartão vem da consulta do serviço dono`() = runTest {
        val g = gateway()
        val ctx = g.myContext().ok()
        assertEquals("F-1", ctx.familyId)
        assertEquals(true, ctx.isAdmin)

        val menu = g.weekMenu("F-1", LocalDate.of(2026, 12, 7)).ok()!!
        assertEquals(true, menu.draft)
        assertEquals(listOf(MealSlot.Dinner), menu.meals.map { it.slot }) // an unknown meal is left out
        assertNull(g.weekMenu("F-1", LocalDate.of(2026, 12, 14)).ok())

        assertEquals(listOf(FailedInvite("I-ANA", "Ana", "M-ANA")), g.failedInvites("F-1").ok())

        // Every page of the members; a kind this version does not know is left out.
        assertEquals(listOf("M-GUI", "M-ANA", "M-LIA"), g.members("F-1").ok().map { it.memberId })
        assertNull(g.ownConversations().ok()) // INI-P-10

        assertEquals(
            listOf(
                "/api/family/v1/queries/GetMyContext?",
                "/api/nutrition/v1/queries/GetWeeklyMenu?familyId=F-1&weekStart=2026-12-07",
                "/api/nutrition/v1/queries/GetWeeklyMenu?familyId=F-1&weekStart=2026-12-14",
                "/api/family/v1/queries/ListPendingInvites?familyId=F-1",
                "/api/family/v1/queries/ListFamilyMembers?familyId=F-1&limit=100",
                "/api/family/v1/queries/ListFamilyMembers?familyId=F-1&limit=100&nextToken=t-2",
            ),
            calls,
        )
    }

    @Test fun `RF-INI-RESUMO-007 um serviço que falha devolve o erro só daquele cartão`() = runTest {
        val g = gateway()
        assertIs<MfpResult.Failure>(g.weekMenu("F-DOWN", LocalDate.of(2026, 12, 7)))
        assertIs<MfpResult.Success<*>>(g.myContext())
    }

    @Test fun `RF-INI-PAINEL-002 o resumo de Alimentação pelo contrato`() = runTest {
        val s = gateway().nutritionSummary("F-1", period).ok()
        assertEquals(listOf("/api/nutrition/v1/queries/GetHomeNutritionSummary?date=2026-12-08&familyId=F-1&from=2026-09-08"), calls)
        val member = s.members.single()
        assertEquals(1240.5, member.today.consumedKcal)
        assertNull(member.today.targetKcal)
        assertEquals(210.0, member.today.carbs.targetG)
        assertEquals(listOf(MealSlot.Breakfast, MealSlot.Dinner), member.days.single().plannedMeals)
        assertEquals(4, s.setup.recipesReady)
    }

    @Test fun `RF-INI-PAINEL-004 o resumo de Saúde pelo contrato, em cada situação do treino`() = runTest {
        val states = mapOf("no_plan" to WorkoutState.NoPlan, "rest" to WorkoutState.Rest, "scheduled" to WorkoutState.Scheduled, "in_progress" to WorkoutState.InProgress, "done" to WorkoutState.Done)
        for ((wire, state) in states) {
            workout = wire
            val s = gateway().healthSummary("F-1", period).ok()
            assertEquals(state, s.members.single().today.state)
            assertEquals(60, s.members.single().topGoal?.percentComplete)
            assertEquals(2, s.setup.workouts)
        }
    }

    @Test fun `ADR-0078 o resumo de Saúde espera o que esta sessão gravou na Saúde`() = runTest {
        versions.record(listOf(AggregateVersion("goal/G-1", 3), AggregateVersion("F-1", 9)))
        gateway().healthSummary("F-1", period).ok()
        assertEquals(listOf("/api/health/v1/queries/GetHomeHealthSummary?date=2026-12-08&familyId=F-1&from=2026-09-08&versions=goal/G-1:3"), calls)
    }

    private companion object {
        const val NUTRITION = """{"date":"2026-12-08","from":"2026-09-08","members":[{"memberId":"M-1",
            "today":{"consumedKcal":1240.5,"targetKcal":null,"carbs":{"consumedG":120.5,"targetG":210},"protein":{"consumedG":80,"targetG":null},"fat":{"consumedG":40,"targetG":70}},
            "days":[{"date":"2026-12-08","plannedMeals":["breakfast","dinner"],"loggedMeals":["breakfast"],"mealsComplete":false}]}],
            "setup":{"adultsWithTargets":1,"adults":2,"recipesReady":4,"recipesRequired":7,"everHadMenu":true,"loggedAnyMeal":false}}"""
        const val HEALTH = """{"date":"2026-12-08","from":"2026-09-08","members":[{"memberId":"M-1",
            "today":{"state":"STATE","workoutId":null,"workoutName":null,"time":"18:00","sessionId":null},
            "days":[{"date":"2026-12-08","sessions":1,"workoutRequired":true,"workoutComplete":true}],"topGoal":{"goalId":"G-1","title":"Chegar a 80 kg","percentComplete":60},"activeGoals":1}],
            "setup":{"workouts":2,"hasPlan":true,"everHadGoal":true,"hasProgress":false}}"""
    }
}
