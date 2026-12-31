package com.myfamilypal.feature.foods.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.material3.SnackbarHostState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.common.nutrition.NutritionNames
import com.myfamilypal.core.designsystem.components.MfpActionDock
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonSize
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCheckboxCard
import com.myfamilypal.core.designsystem.components.MfpDateField
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.mfpShowAtEach
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.SuggestedTarget
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.ProfileField
import com.myfamilypal.feature.foods.domain.Sex
import com.myfamilypal.feature.foods.domain.Suggestion
import com.myfamilypal.feature.foods.domain.SuggestionProblem
import com.myfamilypal.feature.foods.domain.Targets
import com.myfamilypal.feature.foods.domain.WeightGoal
import java.time.LocalDate
import kotlin.math.abs

// Calcular meta (RF-ALI-MACRO-010; prototype MetaNutricional, state `sugerida`): an adult's suggested target from the
// weight goal, the pace and the activity level, over what the health area knows of the member (DEC-744). The account is
// the service's. "Usar esta meta" writes in the health area only what was missing there and then saves the target.

@Composable
fun TargetsSuggestRoute(memberId: String, viewModel: TargetsSuggestViewModel = hiltViewModel()) {
    LaunchedEffect(memberId) { viewModel.load(memberId, onlyThisMember = true) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val form by viewModel.form.collectAsStateWithLifecycle()
    val result by viewModel.result.collectAsStateWithLifecycle()
    val calculating by viewModel.calculating.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()
    val notice by viewModel.notice.collectAsStateWithLifecycle()
    val navigator = LocalMfpNavigator.current
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(viewModel.effects, snackbar)
    // Saved here or in "Ajustar": back to the target, which says it was saved.
    LaunchedEffect(notice) { if (notice == FoodsNotice.TargetsSaved) navigator.back() }

    OnUnitsChange(WeightFormat.pounds) { viewModel.type { it.copy(weight = "", targetWeight = "") } }

    val start = (state as? Load.Ready)?.value?.data
    val choices = start?.prefill?.let { SuggestionChoices(it, form) }
    val targetName = choices?.targetKg?.let { stringResource(R.string.goals_default_name_reach, WeightFormat.withUnit(it)) }.orEmpty()
    MemberFrame(
        stringResource(R.string.targets_calculate_title),
        state,
        snackbar,
        viewModel::retry,
        dock = if (choices == null) null else ({ _ ->
            MfpActionDock(nutri = true) {
                MfpButton(stringResource(R.string.targets_use_this), { viewModel.use(targetName) }, Modifier.fillMaxWidth(), enabled = result?.suggested != null && !calculating, busy = busy, size = MfpButtonSize.Large)
            }
        }),
    ) { s ->
        if (choices == null) {
            MfpEmptyState(title = stringResource(R.string.targets_dependent_no_suggestion))
            return@MemberFrame
        }
        Stack {
            Note(stringResource(R.string.targets_suggestion_intro))
            GoalChoice(choices.goal) { goal -> viewModel.choose { it.copy(goal = goal, pace = null) } }
            // RF-ALI-MACRO-010 C03 (DIV-232): with the weight goal of the health area, its target is on the screen.
            if (choices.goal != WeightGoal.Maintain && choices.prefill.hasWeightGoal) Note(stringResource(R.string.targets_from_weight_goal, s.data.goalTitle ?: targetName))
            WeightFields(choices, viewModel::type)
            result?.problem?.let { problem ->
                val text = if (problem == SuggestionProblem.TargetNotBelow) R.string.targets_target_not_below else R.string.targets_target_not_above
                MfpBanner(stringResource(text, WeightFormat.text(choices.weightKg ?: 0.0), WeightFormat.unit()), tone = MfpTone.Warning)
            }
            PaceField(choices) { pace -> viewModel.choose { it.copy(pace = pace) } }
            RestingEnergy(choices, viewModel::choose, viewModel::type)
            ProfileFields(choices, result?.missingProfile.orEmpty(), viewModel.today, viewModel::choose, viewModel::type)
            PickerField(
                stringResource(R.string.targets_activity_level),
                choices.activityLevel,
                NutritionNames.activityLevels.map { it.id to it.name() },
                { id -> viewModel.choose { it.copy(activityLevel = id) } },
            )
            val suggested = result?.suggested
            if (suggested != null) {
                SuggestionPanel(result!!, suggested, choices) {
                    val split = splitOf(suggested)
                    navigator.navigate(MfpRoute.MacroTargetsEdit(s.memberId, SuggestedTarget((suggested.kcal ?: 0.0).toInt(), split.carbs, split.protein, split.fat)))
                }
            } else if (calculating && result == null) {
                FoodsLoading()
            }
            error?.let { MfpBanner(commandErrorText(it), Modifier.mfpShowAtEach(), tone = MfpTone.Danger) }
        }
    }
}

@Composable
private fun GoalChoice(goal: WeightGoal, onChoose: (WeightGoal) -> Unit) {
    val label = stringResource(R.string.targets_goal)
    NutriGroup(label)
    Column(Modifier.fillMaxWidth().selectableGroup().semantics { contentDescription = label }, verticalArrangement = Arrangement.spacedBy(12.dp)) {
        WeightGoal.entries.forEach { MfpCheckboxCard(it.catalog.name(), it == goal, { _ -> onChoose(it) }, description = it.catalog.description(), radio = true, roundMark = true) }
    }
}

/** RN-ALI-MACRO-014: the weight and the target come from the health area; asked only when it has none. */
@Composable
private fun WeightFields(choices: SuggestionChoices, onType: ((SuggestionForm) -> SuggestionForm) -> Unit) {
    val unit = WeightFormat.unit()
    if (choices.asksWeight) {
        MfpField(
            label = stringResource(R.string.targets_current_weight_field, unit),
            value = choices.form.weight,
            onValueChange = { v -> onType { it.copy(weight = v) } },
            kind = MfpFieldKind.Decimal,
            unit = unit,
            help = stringResource(R.string.targets_current_weight_hint),
        )
    }
    if (choices.asksTarget) {
        MfpField(
            label = stringResource(R.string.targets_target_weight_field, unit),
            value = choices.form.targetWeight,
            onValueChange = { v -> onType { it.copy(targetWeight = v) } },
            kind = MfpFieldKind.Decimal,
            unit = unit,
            help = stringResource(R.string.targets_target_weight_hint),
        )
    }
}

/** RF-ALI-MACRO-010 C05: the paces of the catalog, with what each one means for this weight. */
@Composable
private fun PaceField(choices: SuggestionChoices, onChoose: (Double) -> Unit) {
    val pace = choices.pace ?: return
    val options = choices.goal.catalog.paces.map { p ->
        val percent = FoodsFormat.num(p, 2)
        p.toString() to (choices.weightKg?.let { stringResource(R.string.targets_pace_option, percent, perWeek(p, it), WeightFormat.unit()) } ?: stringResource(R.string.targets_pace_of_weight, percent))
    }
    PickerField(stringResource(R.string.targets_pace_per_week), pace.toString(), options, { onChoose(it.toDouble()) })
    Note(stringResource(R.string.targets_recommended_pace, FoodsFormat.num(choices.recommendedPace ?: pace, 2)))
}

private fun perWeek(pace: Double, weightKg: Double) = WeightFormat.text(pace / 100 * weightKg, 2)

@Composable
private fun RestingEnergy(choices: SuggestionChoices, onChoose: ((SuggestionForm) -> SuggestionForm) -> Unit, onType: ((SuggestionForm) -> SuggestionForm) -> Unit) {
    val label = stringResource(R.string.targets_resting_energy)
    NutriGroup(label)
    Column(Modifier.fillMaxWidth().selectableGroup().semantics { contentDescription = label }, verticalArrangement = Arrangement.spacedBy(12.dp)) {
        MfpCheckboxCard(stringResource(R.string.targets_from_profile), !choices.informResting, { _ -> onChoose { it.copy(informResting = false) } }, description = stringResource(R.string.targets_from_profile_hint), radio = true, roundMark = true)
        MfpCheckboxCard(stringResource(R.string.targets_enter_resting), choices.informResting, { _ -> onChoose { it.copy(informResting = true) } }, description = stringResource(R.string.targets_enter_resting_hint), radio = true, roundMark = true)
    }
    if (choices.informResting) {
        MfpField(
            label = stringResource(R.string.targets_resting_kcal_field),
            value = choices.restingText,
            onValueChange = { v -> onType { it.copy(informResting = true, resting = v) } },
            kind = MfpFieldKind.Integer,
            unit = "kcal",
        )
    }
}

/** RN-ALI-MACRO-015: height, sex and birth date asked only for the account, saying what for (C08). */
@Composable
private fun ProfileFields(choices: SuggestionChoices, missing: List<ProfileField>, today: LocalDate, onChoose: ((SuggestionForm) -> SuggestionForm) -> Unit, onType: ((SuggestionForm) -> SuggestionForm) -> Unit) {
    val asked = ProfileField.entries.filter { choices.asks(it, missing) }
    if (asked.none { it != ProfileField.Weight }) return
    Note(stringResource(R.string.targets_profile_for_calculation))
    if (ProfileField.Height in asked) {
        MfpField(label = stringResource(R.string.targets_height_field), value = choices.form.height, onValueChange = { v -> onType { it.copy(height = v) } }, kind = MfpFieldKind.Decimal, unit = "cm")
    }
    if (ProfileField.Sex in asked) {
        val names = listOf(Sex.Female.wire to stringResource(R.string.assessment_female), Sex.Male.wire to stringResource(R.string.assessment_male))
        PickerField(stringResource(R.string.assessment_sex), choices.form.sex?.wire.orEmpty(), names, { id -> onChoose { it.copy(sex = Sex.entries.first { s -> s.wire == id }) } })
    }
    if (ProfileField.BirthDate in asked) {
        MfpDateField(
            label = stringResource(R.string.assessment_birth_date),
            value = choices.form.birthDate,
            onValueChange = { d -> onChoose { it.copy(birthDate = d) } },
            dismissLabel = stringResource(R.string.common_cancel),
            max = today,
        )
    }
    if (missing.isNotEmpty()) Note(stringResource(R.string.targets_missing_profile))
}

@Composable
private fun SuggestionPanel(result: Suggestion, suggested: Targets, choices: SuggestionChoices, onAdjust: () -> Unit) {
    val label = stringResource(R.string.targets_suggested)
    Panel(Modifier.semantics { contentDescription = label; liveRegion = LiveRegionMode.Polite }) {
        Estimate(result, choices)
        Note(label)
        BigCalories(suggested.kcal ?: 0.0, stringResource(R.string.targets_kcal_per_day))
        TargetsSplit(suggested)
        if (result.explanation?.floorApplied == true) Note(stringResource(R.string.targets_floor_applied, DiaryFormat.kcal(suggested.kcal ?: 0.0)))
        MfpButton(stringResource(R.string.targets_adjust), onAdjust, style = MfpButtonStyle.Text)
    }
}

/** The account in words (C01, C06): the energy use and what the pace takes off or adds. */
@Composable
private fun Estimate(result: Suggestion, choices: SuggestionChoices) {
    val e = result.explanation ?: return
    val total = DiaryFormat.kcal(e.maintenanceKcal.toDouble())
    val resting = DiaryFormat.kcal(e.bmrKcal.toDouble())
    val factor = FoodsFormat.num(e.factor, 2)
    val level = FoodsFormat.lower(NutritionNames.activityLevels.firstOrNull { it.id == choices.activityLevel }?.name() ?: choices.activityLevel)
    val pace = choices.pace
    val weight = choices.weightKg
    if (pace == null || weight == null) {
        Note(stringResource(R.string.targets_estimate_maintain, total, resting, factor, level))
        return
    }
    val text = if (choices.goal == WeightGoal.Lose) R.string.targets_estimate else R.string.targets_estimate_gain
    val adjustment = DiaryFormat.kcal(abs(e.adjustmentKcal).toDouble())
    Note(stringResource(text, total, resting, factor, level, adjustment, FoodsFormat.num(pace, 2), WeightFormat.text(weight), perWeek(pace, weight), WeightFormat.unit()))
}
