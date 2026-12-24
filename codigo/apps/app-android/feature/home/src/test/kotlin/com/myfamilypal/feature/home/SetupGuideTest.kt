package com.myfamilypal.feature.home

import com.myfamilypal.feature.home.domain.GuideFacts
import com.myfamilypal.feature.home.domain.GuideStep
import com.myfamilypal.feature.home.domain.GuideStepId
import com.myfamilypal.feature.home.domain.GuideTabId
import com.myfamilypal.feature.home.domain.HealthSetup
import com.myfamilypal.feature.home.domain.NutritionSetup
import com.myfamilypal.feature.home.domain.setupGuide
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

// Unit cases of the guide per module (RF-INI-PASSOS-004), the same as the web-app's: tabs, steps, counts and when they leave.
class SetupGuideTest {
    private val nutrition = NutritionSetup(adultsWithTargets = 0, adults = 1, recipesReady = 0, recipesRequired = 7, everHadMenu = false, loggedAnyMeal = false)
    private val health = HealthSetup(workouts = 0, hasPlan = false, everHadGoal = false, hasProgress = false)
    private val fresh = GuideFacts(isAdmin = true, otherMembers = 0, ownConversations = 0, assistantLaunched = true, nutrition = nutrition, health = health)

    private fun tabs(facts: GuideFacts) = setupGuide(facts, dismissed = false)?.map { it.id }
    private fun steps(facts: GuideFacts, tab: GuideTabId) = setupGuide(facts, dismissed = false)?.firstOrNull { it.id == tab }?.steps

    @Test fun `RF-INI-PASSOS-004 C01 um guia por módulo na família nova`() {
        assertEquals(listOf(Triple(GuideTabId.Family, 2, 0), Triple(GuideTabId.Nutrition, 4, 0), Triple(GuideTabId.Health, 4, 0)), setupGuide(fresh, false)?.map { Triple(it.id, it.steps.size, it.done) })
        // Only an admin adds members; without the assistant either, there is no Family tab.
        assertEquals(listOf(GuideStep(GuideStepId.TalkToAssistant, 0, 1)), steps(fresh.copy(isAdmin = false), GuideTabId.Family))
        assertEquals(listOf(GuideTabId.Nutrition, GuideTabId.Health), tabs(fresh.copy(isAdmin = false, assistantLaunched = false)))
    }

    @Test fun `RF-INI-PASSOS-004 C02 guia de Alimentação`() {
        assertEquals(
            listOf(GuideStep(GuideStepId.AdultTargets, 1, 2), GuideStep(GuideStepId.RecipesPerMeal, 4, 7), GuideStep(GuideStepId.FirstMenu, 0, 1), GuideStep(GuideStepId.FirstMeal, 0, 1)),
            steps(fresh.copy(nutrition = nutrition.copy(adultsWithTargets = 1, adults = 2, recipesReady = 4)), GuideTabId.Nutrition),
        )
    }

    @Test fun `RF-INI-PASSOS-004 C03 guia de Saúde`() {
        assertEquals(
            listOf(GuideStep(GuideStepId.FirstWorkout, 1, 1), GuideStep(GuideStepId.WorkoutPlan, 1, 1), GuideStep(GuideStepId.FirstGoal, 0, 1), GuideStep(GuideStepId.FirstProgress, 0, 1)),
            steps(fresh.copy(health = health.copy(workouts = 3, hasPlan = true)), GuideTabId.Health),
        )
    }

    @Test fun `RF-INI-PASSOS-004 C05 módulo pronto sai do guia`() {
        val healthy = fresh.copy(health = HealthSetup(1, hasPlan = true, everHadGoal = true, hasProgress = true))
        assertEquals(listOf(GuideTabId.Family, GuideTabId.Nutrition), tabs(healthy))
        assertNull(tabs(healthy.copy(nutrition = NutritionSetup(2, 2, 9, 7, everHadMenu = true, loggedAnyMeal = true), otherMembers = 1, ownConversations = 1)))
    }

    @Test fun `RF-INI-PASSOS-004 C06 vale a contagem do serviço com o cardápio já gerado`() {
        val done = steps(fresh.copy(nutrition = nutrition.copy(recipesReady = 7, everHadMenu = true)), GuideTabId.Nutrition)?.filter { it.done }?.map { it.id }
        assertEquals(listOf(GuideStepId.RecipesPerMeal, GuideStepId.FirstMenu), done)
    }

    @Test fun `RF-INI-PASSOS-003 dispensar esconde o guia inteiro e módulo sem resposta não mostra a aba`() {
        assertNull(setupGuide(fresh, dismissed = true))
        assertEquals(listOf(GuideTabId.Family, GuideTabId.Nutrition), tabs(fresh.copy(health = null)))
    }
}
