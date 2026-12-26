package com.myfamilypal.feature.home

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.contracts.AggregateVersion
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.home.adapters.outbound.HttpHomeGateway
import com.myfamilypal.feature.home.domain.FailedInvite
import com.myfamilypal.feature.home.domain.MealSlot
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import java.time.DayOfWeek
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

    /** How many times GetMyContext says the projection is behind; a read without `minVersion` meanwhile has no family yet. */
    private var behind = 0

    private fun engine() = MockEngine { request ->
        val path = request.url.encodedPath
        val q = request.url.parameters
        calls += path + "?" + q.names().sorted().joinToString("&") { "$it=${q[it]}" }
        if (q["familyId"] == "F-DOWN") return@MockEngine respond("""{"title":"Unavailable","status":503}""", HttpStatusCode.ServiceUnavailable, json)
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
            "GetWorkoutPlan" -> """{"active":{"planId":"P-1","name":"Plano","model":"weekly","days":[{"weekday":"wed","workoutId":"W-A","time":"18:00"},{"weekday":"thu","workoutId":null}]},
                "next":{"weekday":"wed","workoutId":"W-A","workoutName":"Treino A — Peito e tríceps"}}"""
            "ListFamilyMembers" -> """{"items":[{"memberId":"M-GUI","displayName":"G","kind":"adult","status":"active"},{"memberId":"M-ANA","displayName":"Ana","kind":"adult","status":"pending"},
                {"memberId":"M-OLD","displayName":"Old","kind":"adult","status":"removed"}]}"""
            "SearchRecipes" -> """{"items":[{"recipeId":"R-1"},{"recipeId":"R-2"}],"nextToken":null}"""
            "ListWorkouts" -> """{"items":[{"workoutId":"W-A"}],"nextToken":"x"}"""
            else -> return@MockEngine respond("""{"title":"Not found","status":404}""", HttpStatusCode.NotFound, json)
        }
        respond(body, HttpStatusCode.OK, json)
    }

    private fun gateway(versions: ReadYourWrites = ReadYourWrites()) = HttpHomeGateway(
        ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(), engine(), timeZone = { "America/Sao_Paulo" })),
        versions,
    )

    private fun <T> MfpResult<T>.ok(): T = (this as MfpResult.Success).value

    @Test fun `(RNF-CQRS-CONS-001) ADR-0078 the recipes of the Home wait for the recipe just written in Receitas`() = runTest {
        val versions = ReadYourWrites().apply { record(listOf(AggregateVersion("recipe/R-2", 1))) }
        assertEquals(2, gateway(versions).recipes("F-1").ok())
        assertEquals(listOf("/api/nutrition/v1/queries/SearchRecipes?familyId=F-1&versions=recipe/R-2:1"), calls)
    }

    @Test fun `(RF-INI-PASSOS-001) C01 right after the family is created the Home waits for the account to have it`() = runTest {
        behind = 1
        val context = gateway(ReadYourWrites().apply { record(listOf(AggregateVersion("u-1", 2))) }).myContext().ok()
        assertEquals("F-1", context.familyId)
        assertEquals(true, context.isAdmin, "\"Adicionar membros\" is a step of the admin")
        assertEquals(listOf("", "minVersion=2", "minVersion=2"), calls.map { it.substringAfter("GetMyContext?") })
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

        val plan = g.workoutPlan("F-1", "M-GUI").ok()!!
        assertEquals(DayOfWeek.WEDNESDAY, plan.next!!.weekday)
        assertEquals("Treino A — Peito e tríceps", plan.next!!.workoutName)
        assertEquals("18:00", plan.days.first { it.weekday == DayOfWeek.WEDNESDAY }.time)

        assertEquals(1, g.otherMembers("F-1", "M-GUI").ok())
        assertEquals(2, g.recipes("F-1").ok())
        assertEquals(1, g.ownWorkouts("F-1", "M-GUI").ok())
        assertNull(g.ownConversations().ok()) // INI-P-10

        assertEquals(
            listOf(
                "/api/family/v1/queries/GetMyContext?",
                "/api/nutrition/v1/queries/GetWeeklyMenu?familyId=F-1&weekStart=2026-12-07",
                "/api/nutrition/v1/queries/GetWeeklyMenu?familyId=F-1&weekStart=2026-12-14",
                "/api/family/v1/queries/ListPendingInvites?familyId=F-1",
                "/api/health/v1/queries/GetWorkoutPlan?familyId=F-1&memberId=M-GUI",
                "/api/family/v1/queries/ListFamilyMembers?familyId=F-1&limit=10",
                "/api/nutrition/v1/queries/SearchRecipes?familyId=F-1",
                "/api/health/v1/queries/ListWorkouts?familyId=F-1&limit=1&memberId=M-GUI",
            ),
            calls,
        )
    }

    @Test fun `RF-INI-RESUMO-007 um serviço que falha devolve o erro só daquele cartão`() = runTest {
        val g = gateway()
        assertIs<MfpResult.Failure>(g.weekMenu("F-DOWN", LocalDate.of(2026, 12, 7)))
        assertIs<MfpResult.Success<*>>(g.myContext())
    }
}
