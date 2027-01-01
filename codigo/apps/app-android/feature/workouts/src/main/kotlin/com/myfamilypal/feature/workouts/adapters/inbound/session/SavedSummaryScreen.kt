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
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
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
        var dockHeight by remember { mutableIntStateOf(0) }
        when (val s = state) {
            is SavedSummaryLoad.Ready -> SavedSummaryContent(s.ui, vm, navigator::back) { dockHeight = it }
            else -> SessionLoadState(failed = s is SavedSummaryLoad.Failed, onRetry = vm::retry, onBack = navigator::back)
        }
        // rs-snack--dock: 24 above the action while there is one, which already has the system bar in it (DIV-2736).
        val offered = (state as? SavedSummaryLoad.Ready)?.ui?.offered == true
        val overDock = with(LocalDensity.current) { dockHeight.toDp() }
        MfpSnackbarHost(
            snackbar,
            Modifier.align(Alignment.BottomCenter).then(if (offered) Modifier.padding(bottom = overDock) else Modifier.navigationBarsPadding()).padding(start = 16.dp, end = 16.dp, bottom = 24.dp),
        )
    }
}

@Composable
private fun SavedSummaryContent(ui: SavedSummaryUi, vm: SavedSummaryViewModel, onBack: () -> Unit, onDockHeight: (Int) -> Unit) {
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
                ui.session.note?.let { NoteCard(it) }
                if (ui.offered) TakeCard(ui, vm)
            }
        }
        if (ui.offered) {
            Row(
                Modifier.fillMaxWidth().onSizeChanged { onDockHeight(it.height) }.background(MfpTheme.colors.bgApp).navigationBarsPadding().padding(start = margin, end = margin, top = 12.dp, bottom = 12.dp),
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

/** "Nota do treino", as it was written (RN-SAU-EXECUCAO-018). */
@Composable
private fun NoteCard(note: String) {
    MfpCard(Modifier.fillMaxWidth()) {
        MfpCardTitle(stringResource(R.string.summary_note_label))
        Text(note, Modifier.padding(top = 8.dp), color = MfpTheme.colors.textPrimary, style = MaterialTheme.typography.bodyLarge)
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
