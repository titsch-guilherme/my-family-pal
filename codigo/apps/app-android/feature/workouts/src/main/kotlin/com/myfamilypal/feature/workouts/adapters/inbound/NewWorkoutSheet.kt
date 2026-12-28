package com.myfamilypal.feature.workouts.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCheckboxCard
import com.myfamilypal.core.designsystem.components.MfpChip
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.feature.workouts.R
import com.myfamilypal.feature.workouts.application.WorkoutsOverview
import com.myfamilypal.feature.workouts.domain.PlanModel
import com.myfamilypal.feature.workouts.domain.Plans
import java.time.DayOfWeek

/** tp-block__hint: 13/1.4 secondary, under a title or a choice. */
@Composable
internal fun HelpText(text: String, modifier: Modifier = Modifier) =
    Text(text, modifier, style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 18.2.sp, fontWeight = FontWeight.Normal), color = MfpTheme.colors.textSecondary)

/** mfp-field__help inside a sheet: the caption, 12/1.45. */
@Composable
internal fun SheetHelp(text: String) = Text(text, style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.sp, lineHeight = 17.4.sp), color = MfpTheme.colors.textSecondary)

/** TreinosPlano · novoTreino, novoTreinoSemanal and novoTreinoSemPlano (RF-SAU-TREINO-003 C05 to C09). */
@OptIn(ExperimentalLayoutApi::class)
@Composable
internal fun NewWorkoutSheet(o: PlanOverlay.NewWorkout, overview: WorkoutsOverview, vm: WorkoutsPlanViewModel) {
    // The name starts focused and selected: typing replaces the suggestion.
    val nameFocus = remember { FocusRequester() }
    LaunchedEffect(Unit) { runCatching { nameFocus.requestFocus() } }
    PlanSheet(vm::close, stringResource(R.string.workouts_new_workout), unsaved = o.name != o.suggested) {
        MfpField(
            label = stringResource(R.string.workouts_workout_name),
            value = o.name,
            onValueChange = vm::setNewWorkoutName,
            modifier = Modifier.focusRequester(nameFocus),
            maxLength = 80,
            error = if (o.tried && o.name.trim().length !in 1..Plans.NAME_MAX) stringResource(R.string.common_name_invalid) else null,
            onSubmit = vm::chooseExercises,
            selectAll = true,
        )
        if (o.weekday != null && !o.free) {
            val title = stringResource(R.string.workouts_new_workout_day)
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(title, style = MaterialTheme.typography.labelLarge.copy(fontSize = 13.sp, fontWeight = FontWeight.Bold), color = MfpTheme.colors.textPrimary)
                FlowRow(
                    Modifier.fillMaxWidth().selectableGroup().semantics { contentDescription = title },
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    DayOfWeek.entries.forEach { d ->
                        // "Seg · A": the workout already on that day, which the new one would replace.
                        val there = if (o.newPlan != null) null else overview.days.firstOrNull { it.weekday == d }?.workout?.name
                        val label = if (there == null) weekdayLong(d) else stringResource(R.string.health_join_dot, weekdayLong(d), there)
                        MfpChip(
                            if (there == null) weekdayShort(d) else stringResource(R.string.health_join_dot, weekdayShort(d), there.take(1)),
                            modifier = Modifier.semantics { contentDescription = label },
                            selected = o.weekday == d,
                            onClick = { vm.setNewWorkoutDay(d) },
                            leading = null,
                        )
                    }
                }
                SheetHelp(stringResource(R.string.workouts_new_workout_day_help))
            }
        }
        if (o.model == PlanModel.Cycle && !o.free) {
            SheetHelp(
                if (o.full) stringResource(R.string.workouts_new_workout_plan_full, Plans.CYCLE_MAX)
                else stringResource(R.string.workouts_new_workout_at_end, stringResource(R.string.workouts_day_n, o.cycleDays + 1)),
            )
        }
        if (o.model == null) SheetHelp(stringResource(R.string.workouts_new_workout_no_plan))
        // The first workout of a plan being created cannot stay out of it.
        if (o.model != null && !o.full && o.newPlan == null) {
            MfpCheckboxCard(
                label = stringResource(R.string.workouts_free_workout_choice),
                checked = o.free,
                onCheckedChange = { vm.setNewWorkoutFree(!o.free) },
                description = stringResource(R.string.workouts_free_workout_choice_hint),
            )
        }
        // tp-form: 8 more below the last action.
        Column(Modifier.padding(bottom = 8.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            MfpButton(stringResource(R.string.workouts_choose_exercises), vm::chooseExercises, large = true, modifier = Modifier.fillMaxWidth())
            // A full cycle has no place for it either, as the text above says (DIV-2176).
            if (o.existing && !o.full) MfpButton(stringResource(R.string.workouts_use_existing_workout), vm::useExisting, style = MfpButtonStyle.Text, modifier = Modifier.fillMaxWidth())
        }
    }
}
