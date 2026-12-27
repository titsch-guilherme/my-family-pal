package com.myfamilypal.feature.home.domain

// Guide per module (RN-INI-PASSOS-004 and -005): Family, Nutrition and Health tabs, each step with its count. A tab leaves
// when its steps are done, and the guide when no tab is left or the member dismissed it (RN-INI-PASSOS-003).

enum class GuideTabId { Family, Nutrition, Health }

enum class GuideStepId {
    AddMembers, TalkToAssistant,
    AdultTargets, RecipesPerMeal, FirstMenu, FirstMeal,
    FirstWorkout, WorkoutPlan, FirstGoal, FirstProgress,
}

data class GuideStep(val id: GuideStepId, val count: Int, val total: Int) {
    val done: Boolean get() = count >= total
}

data class GuideTab(val id: GuideTabId, val steps: List<GuideStep>) {
    val done: Int get() = steps.count { it.done }
}

/** A module the environment hides (DEC-330) or whose query did not answer comes `null`: its tab does not show. */
data class GuideFacts(
    val isAdmin: Boolean,
    val otherMembers: Int?,
    /** Own conversations with the assistant; `null` while the service does not serve them: the step stays open (INI-P-10). */
    val ownConversations: Int?,
    val assistantLaunched: Boolean,
    val nutrition: NutritionSetup?,
    val health: HealthSetup?,
)

private fun upTo(id: GuideStepId, count: Int, total: Int) = GuideStep(id, minOf(count, total), total)
private fun once(id: GuideStepId, done: Boolean) = GuideStep(id, if (done) 1 else 0, 1)

fun setupGuide(facts: GuideFacts, dismissed: Boolean): List<GuideTab>? {
    if (dismissed) return null
    val family = buildList {
        if (facts.isAdmin && facts.otherMembers != null) add(once(GuideStepId.AddMembers, facts.otherMembers > 0))
        if (facts.assistantLaunched) add(once(GuideStepId.TalkToAssistant, (facts.ownConversations ?: 0) > 0))
    }
    val nutrition = facts.nutrition?.let {
        listOf(
            upTo(GuideStepId.AdultTargets, it.adultsWithTargets, it.adults),
            upTo(GuideStepId.RecipesPerMeal, it.recipesReady, it.recipesRequired),
            once(GuideStepId.FirstMenu, it.everHadMenu),
            once(GuideStepId.FirstMeal, it.loggedAnyMeal),
        )
    }
    val health = facts.health?.let {
        listOf(
            once(GuideStepId.FirstWorkout, it.workouts > 0),
            once(GuideStepId.WorkoutPlan, it.hasPlan),
            once(GuideStepId.FirstGoal, it.everHadGoal),
            once(GuideStepId.FirstProgress, it.hasProgress),
        )
    }
    return listOf(GuideTab(GuideTabId.Family, family), GuideTab(GuideTabId.Nutrition, nutrition.orEmpty()), GuideTab(GuideTabId.Health, health.orEmpty()))
        .filter { tab -> tab.steps.any { !it.done } }
        .ifEmpty { null }
}
