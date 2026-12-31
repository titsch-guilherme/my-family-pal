package com.myfamilypal.feature.workouts.adapters.inbound.session

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.SnackbarHostState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpCard
import com.myfamilypal.core.designsystem.components.MfpCardTitle
import com.myfamilypal.core.designsystem.components.MfpCheckbox
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpSnackbarHost
import com.myfamilypal.core.designsystem.components.MfpSnackbarVisuals
import com.myfamilypal.core.designsystem.components.mfpCompactWindow
import com.myfamilypal.core.designsystem.components.mfpOneColumn
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.R

/** ResumoTreino of a workout already saved (route [MfpRoute.SavedWorkoutSummary], RF-SAU-EXECUCAO-017). */
@Composable
fun SavedSummaryRoute(route: MfpRoute.SavedWorkoutSummary, viewModel: SavedSummaryViewModel = hiltViewModel()) {
    LaunchedEffect(route) { viewModel.load(route) }
    SavedSummaryScreen(viewModel)
}

@Composable
fun SavedSummaryScreen(vm: SavedSummaryViewModel, snackbar: SnackbarHostState = remember { SnackbarHostState() }) {
    val state by vm.state.collectAsStateWithLifecycle()
    val navigator = LocalMfpNavigator.current
    val res = LocalContext.current.resources
    LaunchedEffect(vm) {
        vm.news.collect { news ->
            val text = res.getString(
                when (news) {
                    SavedSummaryNews.Updated -> R.string.summary_workout_updated
                    SavedSummaryNews.WorkoutChanged -> R.string.summary_workout_edited
                    SavedSummaryNews.Failed -> R.string.workouts_error
                },
            )
            snackbar.showSnackbar(MfpSnackbarVisuals(text, error = news != SavedSummaryNews.Updated))
        }
    }
    SessionBox {
        when (val s = state) {
            is SavedSummaryLoad.Ready -> SavedSummaryContent(s.ui, vm, navigator::back)
            else -> SessionLoadState(failed = s is SavedSummaryLoad.Failed, onRetry = vm::retry, onBack = navigator::back)
        }
        // Over the action, while there is one.
        val above = if ((state as? SavedSummaryLoad.Ready)?.ui?.offered == true) 96.dp else 24.dp
        MfpSnackbarHost(snackbar, Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(start = 16.dp, end = 16.dp, bottom = above))
    }
}

@Composable
private fun SavedSummaryContent(ui: SavedSummaryUi, vm: SavedSummaryViewModel, onBack: () -> Unit) {
    val compact = mfpCompactWindow()
    val margin = if (compact) 16.dp else 24.dp
    val sum = ui.session.summary
    Column(Modifier.fillMaxSize().statusBarsPadding()) {
        SummaryTopBar(ui.session.workoutName.orEmpty(), ui.date, stringResource(R.string.common_back), onBack, margin, Modifier.align(Alignment.CenterHorizontally))
        BoxWithConstraints(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.TopCenter) {
            val wide = maxWidth >= 840.dp && !mfpOneColumn()
            Column(
                Modifier.widthIn(max = 720.dp + margin * 2).fillMaxWidth().verticalScroll(rememberScrollState()).padding(start = margin, end = margin, top = 4.dp, bottom = 24.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                Column {
                    SummaryTitle(stringResource(R.string.summary_title))
                    SummarySubtitle(praise(ui.viewerName, sum))
                }
                SummaryNumbers(sum, compact, wide) { m ->
                    WorkedExercises(ui.exercises.withIndex().toList(), ui.showAll, vm::showAll, m) { _, e -> ExerciseCard(e) }
                }
                if (ui.offered) TakeCard(ui, vm)
            }
        }
        if (ui.offered) {
            Row(
                Modifier.fillMaxWidth().background(MfpTheme.colors.bgApp).navigationBarsPadding().padding(start = margin, end = margin, top = 12.dp, bottom = 12.dp),
                horizontalArrangement = if (compact) Arrangement.Start else Arrangement.End,
            ) {
                MfpButton(
                    stringResource(if (ui.session.canSaveAsWorkout) R.string.summary_save_new_action else R.string.summary_update_action),
                    vm::take,
                    if (compact) Modifier.weight(1f) else Modifier.widthIn(min = 280.dp),
                    enabled = ui.chosen,
                    busy = ui.busy,
                    large = true,
                )
            }
        }
    }
}

/** "Levar para o treino": what this session can still take, unchecked (RN-SAU-EXECUCAO-018). */
@Composable
private fun TakeCard(ui: SavedSummaryUi, vm: SavedSummaryViewModel) {
    MfpCard(Modifier.fillMaxWidth()) {
        MfpCardTitle(stringResource(R.string.summary_bring_to_workout))
        Column(Modifier.padding(top = 12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            val changes = ui.session.changes
            if (changes?.any == true) {
                MfpCheckbox(
                    stringResource(R.string.summary_update_workout),
                    ui.updateWorkout,
                    vm::toggleUpdate,
                    description = changeLines(changes, ui.session.workoutName.orEmpty()).joinToString("\n").ifEmpty { null },
                )
            }
            if (ui.session.loadsDiffer) MfpCheckbox(stringResource(R.string.summary_use_today_weights), ui.useTodayLoads, vm::toggleLoads)
            if (ui.session.canSaveAsWorkout) {
                val defaultName = stringResource(R.string.workouts_free_workout)
                MfpCheckbox(stringResource(R.string.summary_save_as_new), ui.newWorkoutName != null, { vm.toggleSaveAsNew(it, defaultName) }, description = stringResource(R.string.summary_save_as_new_help))
                ui.newWorkoutName?.let { name ->
                    MfpField(
                        stringResource(R.string.workouts_workout_name),
                        name,
                        vm::setNewWorkoutName,
                        Modifier.fillMaxWidth(),
                        maxLength = 60,
                        error = if (name.isBlank()) stringResource(R.string.common_name_invalid) else null,
                    )
                }
            }
        }
    }
}
