package com.myfamilypal.feature.home.adapters.inbound

import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalResources
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import com.myfamilypal.core.designsystem.components.MfpSegmentedControl
import com.myfamilypal.core.designsystem.components.MfpSetupGuide
import com.myfamilypal.core.designsystem.components.MfpSetupGuideStep
import com.myfamilypal.core.designsystem.components.mfpWidgetSlot
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.home.R
import com.myfamilypal.feature.home.domain.GuideStep
import com.myfamilypal.feature.home.domain.GuideStepId
import com.myfamilypal.feature.home.domain.GuideTab
import com.myfamilypal.feature.home.domain.GuideTabId

/** Guide per module of a new family (RF-INI-PASSOS-004): the design system's SetupGuide, one tab per module with steps to do. */
@Composable
fun GuideCard(tabs: List<GuideTab>, me: String, navigate: (MfpRoute) -> Unit, onDismiss: () -> Unit) {
    var asked by rememberSaveable { mutableStateOf<GuideTabId?>(null) }
    // The first tab with steps to do, until the person picks another; a tab that got done gives way to the first again.
    val current = tabs.firstOrNull { it.id == asked } ?: tabs.firstOrNull() ?: return
    val resources = LocalResources.current
    val guide = stringResource(R.string.home_steps_title)
    MfpSetupGuide(
        overline = guide,
        title = stringResource(titleOf(current.id)),
        steps = current.steps.map { step ->
            val title = stringResource(stepTitle(step.id))
            val action = stringResource(stepAction(step.id))
            MfpSetupGuideStep(
                key = step.id.name,
                title = title,
                meta = stepMeta(step),
                done = step.done,
                actionText = action,
                onAction = { navigate(stepRoute(step.id, me)) },
                actionLabel = "$action: $title",
            )
        },
        progressText = { done, total -> resources.getString(R.string.home_guide_progress, "$done", "$total") },
        doneText = stringResource(R.string.menu_guide_done_step),
        modifier = Modifier.mfpWidgetSlot().testTag(HomeTags.STEPS),
        dismissText = stringResource(R.string.home_dismiss),
        onDismiss = onDismiss,
        displayTitle = true,
        tabs = {
            MfpSegmentedControl(guide, tabs.map { stringResource(tabLabel(it.id)) }, tabs.indexOf(current), onSelect = { asked = tabs[it].id }, inline = true)
        },
    )
}

private fun tabLabel(id: GuideTabId) = when (id) {
    GuideTabId.Family -> R.string.home_guide_tab_family
    GuideTabId.Nutrition -> R.string.home_guide_tab_nutrition
    GuideTabId.Health -> R.string.home_guide_tab_health
}

private fun titleOf(id: GuideTabId) = when (id) {
    GuideTabId.Family -> R.string.home_guide_title_family
    GuideTabId.Nutrition -> R.string.home_guide_title_nutrition
    GuideTabId.Health -> R.string.home_guide_title_health
}

private fun stepTitle(id: GuideStepId) = when (id) {
    GuideStepId.AddMembers -> R.string.home_step_add_members
    GuideStepId.TalkToAssistant -> R.string.home_step_talk_to_assistant
    GuideStepId.AdultTargets -> R.string.home_guide_step_targets
    GuideStepId.RecipesPerMeal -> R.string.home_guide_step_recipes
    GuideStepId.FirstMenu -> R.string.home_guide_step_first_menu
    GuideStepId.FirstMeal -> R.string.home_guide_step_first_meal
    GuideStepId.FirstWorkout -> R.string.home_step_first_workout
    GuideStepId.WorkoutPlan -> R.string.home_guide_step_plan
    GuideStepId.FirstGoal -> R.string.home_guide_step_goal
    GuideStepId.FirstProgress -> R.string.home_guide_step_progress
}

private fun stepAction(id: GuideStepId) = when (id) {
    GuideStepId.AddMembers, GuideStepId.RecipesPerMeal -> R.string.home_guide_action_add
    GuideStepId.TalkToAssistant -> R.string.home_guide_action_talk
    GuideStepId.AdultTargets -> R.string.home_guide_action_calculate
    GuideStepId.FirstMenu -> R.string.home_guide_action_generate
    GuideStepId.FirstMeal, GuideStepId.FirstProgress -> R.string.home_guide_action_log
    GuideStepId.FirstWorkout, GuideStepId.FirstGoal -> R.string.home_guide_action_create
    GuideStepId.WorkoutPlan -> R.string.home_guide_action_build
}

@Composable
private fun stepMeta(step: GuideStep): String {
    fun either(todo: Int, done: Int) = if (step.done) done else todo
    return when (step.id) {
        GuideStepId.AddMembers -> stringResource(R.string.home_guide_members, "${step.count}")
        GuideStepId.TalkToAssistant -> if (step.done) "" else stringResource(R.string.home_guide_no_conversation)
        GuideStepId.AdultTargets -> stringResource(R.string.home_guide_adults, "${step.count}", "${step.total}")
        GuideStepId.RecipesPerMeal -> stringResource(R.string.home_guide_recipes, "${step.count}", "${step.total}")
        GuideStepId.FirstMenu -> stringResource(either(R.string.home_guide_no_menu, R.string.home_guide_menu_ready))
        GuideStepId.FirstMeal -> stringResource(either(R.string.home_guide_no_meal, R.string.home_guide_meal_logged))
        GuideStepId.FirstWorkout -> stringResource(either(R.string.home_guide_no_workout, R.string.home_guide_workout_ready))
        GuideStepId.WorkoutPlan -> stringResource(either(R.string.home_guide_no_plan, R.string.home_guide_plan_ready))
        GuideStepId.FirstGoal -> stringResource(either(R.string.home_guide_no_goal, R.string.home_guide_goal_ready))
        GuideStepId.FirstProgress -> stringResource(either(R.string.home_guide_no_progress, R.string.home_guide_progress_ready))
    }
}

private fun stepRoute(id: GuideStepId, me: String): MfpRoute = when (id) {
    GuideStepId.AddMembers -> MfpRoute.Family
    GuideStepId.TalkToAssistant -> MfpRoute.Assistant
    GuideStepId.AdultTargets -> MfpRoute.MacroTargets(me)
    GuideStepId.RecipesPerMeal -> MfpRoute.Recipes()
    GuideStepId.FirstMenu -> MfpRoute.Menu
    GuideStepId.FirstMeal -> MfpRoute.Diary()
    // Creating a workout or a goal opens from the module's own screen on Android.
    GuideStepId.FirstWorkout, GuideStepId.WorkoutPlan -> MfpRoute.Workouts
    GuideStepId.FirstGoal -> MfpRoute.Goals
    GuideStepId.FirstProgress -> MfpRoute.Measurements
}
