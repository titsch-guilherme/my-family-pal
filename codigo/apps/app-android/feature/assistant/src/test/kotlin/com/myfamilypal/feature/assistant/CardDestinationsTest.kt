package com.myfamilypal.feature.assistant

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.assistant.adapters.inbound.routeOf
import com.myfamilypal.feature.assistant.domain.CardLink
import kotlin.test.Test
import kotlin.test.assertEquals

/** Where "Abrir" takes the person, for each destination the service sends (ADR-0056). */
class CardDestinationsTest {
    @Test
    fun `each destination of the service opens its screen`() {
        mapOf(
            CardLink("family") to MfpRoute.Family,
            CardLink("family.navigation") to MfpRoute.NavigationSettings,
            CardLink("family.preferences") to MfpRoute.FamilyPreferences,
            CardLink("family.preferences", "lia") to MfpRoute.FamilyMember("lia"),
            CardLink("nutrition.menu") to MfpRoute.Menu,
            CardLink("nutrition.menu", "2026-12-14") to MfpRoute.MenuWeek("2026-12-14"),
            CardLink("nutrition.menu", "menu-1") to MfpRoute.Menu,
            CardLink("nutrition.shopping") to MfpRoute.ShoppingList,
            CardLink("nutrition.diary", "lia") to MfpRoute.Diary(memberId = "lia"),
            CardLink("nutrition.targets", "lia") to MfpRoute.MacroTargets("lia"),
            CardLink("nutrition.food", "f1") to MfpRoute.FoodDetail("f1"),
            CardLink("nutrition.recipe", "r1") to MfpRoute.RecipeDetail("r1"),
            CardLink("assistant.actions") to MfpRoute.AssistantActions,
            CardLink("health.workout", "w1") to MfpRoute.WorkoutEdit("w1"),
            CardLink("health.workoutSummary", "s1") to MfpRoute.SavedWorkoutSummary("s1"),
            CardLink("health.plan") to MfpRoute.Workouts,
            CardLink("health.plan", "lia") to MfpRoute.WorkoutPlans("lia"),
            CardLink("health.exercise", "e1") to MfpRoute.ExerciseDetail("e1"),
            CardLink("health.goal", "g1") to MfpRoute.GoalDetail("g1"),
            CardLink("health.progress") to MfpRoute.Measurements,
        ).forEach { (link, route) -> assertEquals(route, routeOf(link), link.toString()) }
    }

    @Test
    fun `a destination with no screen in this version has no way to open`() {
        listOf(CardLink("health.progress", "lia"), CardLink("something.new")).forEach { assertEquals(null, routeOf(it), it.toString()) }
    }
}
