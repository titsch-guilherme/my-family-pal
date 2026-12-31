package com.myfamilypal.feature.workouts.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.designsystem.components.MfpActionDock
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpGlyphs
import com.myfamilypal.core.designsystem.components.MfpHealthGlyphs
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.R
import com.myfamilypal.feature.workouts.application.WorkoutUseCases
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.WorkoutExercise
import com.myfamilypal.feature.workouts.domain.Workouts
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import javax.inject.Inject

/** The workout being edited: its name and exercises as typed, the open exercise menu and the delete confirmation. */
data class WorkoutEditUi(
    val workout: Workout,
    val name: String = workout.name,
    val exercises: List<WorkoutExercise> = workout.exercises,
    val menuFor: String? = null,
    val deleting: Boolean = false,
    val busy: Boolean = false,
) {
    val valid: Boolean get() = Workouts.validate(workout.copy(name = name.trim(), exercises = exercises)).isEmpty()
}

/** TreinosPlano · editarTreino and excluirTreino (RF-SAU-TREINO-004/-005). */
@HiltViewModel
class WorkoutEditViewModel @Inject constructor(private val workouts: WorkoutUseCases) : ViewModel() {
    private val _state = MutableStateFlow<Load<WorkoutEditUi>>(Load.Loading)
    val state: StateFlow<Load<WorkoutEditUi>> = _state
    private val effects = Channel<HealthEffect>(Channel.BUFFERED)
    val effect = effects.receiveAsFlow()

    private val ui get() = (_state.value as? Load.Ready)?.value

    fun load(workoutId: String) {
        _state.leaveFailure()
        viewModelScope.launch {
            _state.value = when (val r = workouts.workout(workoutId)) {
                // Back from the library ("Adicionar exercício"), the name being typed stays.
                is MfpResult.Success -> Load.Ready(ui?.copy(workout = r.value, exercises = r.value.exercises) ?: WorkoutEditUi(r.value))
                is MfpResult.Failure -> Load.Failed(r.error)
            }
        }
    }

    private fun edit(change: (WorkoutEditUi) -> WorkoutEditUi) = _state.update { s -> if (s is Load.Ready) Load.Ready(change(s.value)) else s }

    fun setName(text: String) = edit { it.copy(name = text) }
    fun openMenu(exerciseId: String) = edit { it.copy(menuFor = exerciseId) }
    fun closeMenu() = edit { it.copy(menuFor = null) }
    fun move(exerciseId: String, up: Boolean) = edit { s -> s.copy(exercises = Workouts.move(s.exercises, exerciseId, up) ?: s.exercises, menuFor = null) }
    /** Dragged by the handle: the exercise, or its whole superset, to another place (RF-SAU-TREINO-012 C01). */
    fun moveTo(from: Int, to: Int) = edit { s -> s.copy(exercises = Workouts.moveBlock(s.exercises, from, to)) }
    fun remove(exerciseId: String) = edit { s -> s.copy(exercises = Workouts.remove(s.exercises, exerciseId) ?: s.exercises, menuFor = null) }
    fun askDelete() = edit { it.copy(deleting = true) }
    fun cancelDelete() = edit { it.copy(deleting = false) }

    fun addExercise() {
        val s = ui ?: return
        effects.trySend(HealthEffect.Navigate(MfpRoute.ExerciseLibrary(mode = "pick", workoutId = s.workout.id, memberId = s.workout.memberId)))
    }

    /** "Salvar": name and exercises; logged sessions keep what they had (RN-SAU-TREINO-006). */
    fun save() {
        val s = ui ?: return
        if (!s.valid) return
        viewModelScope.launch {
            edit { it.copy(busy = true) }
            when (workouts.update(s.workout.id, s.name, s.exercises)) {
                is MfpResult.Success -> effects.send(HealthEffect.Back)
                is MfpResult.Failure -> {
                    edit { it.copy(busy = false) }
                    effects.send(HealthEffect.NotSaved)
                }
            }
        }
    }

    /** The deletion was sent, and it was not refused: another touch must neither send it again nor go back twice. */
    private var deleteSent = false

    /** "Excluir": the workout leaves the plan; its sessions stay (RF-SAU-TREINO-005). */
    fun delete() {
        val s = ui ?: return
        if (deleteSent) return
        deleteSent = true
        viewModelScope.launch {
            val deleted = workouts.delete(s.workout.id) is MfpResult.Success
            deleteSent = deleted
            edit { it.copy(deleting = false) }
            effects.send(if (deleted) HealthEffect.Back else HealthEffect.NotSaved)
        }
    }
}

@Composable
fun WorkoutEditRoute(route: MfpRoute.WorkoutEdit, viewModel: WorkoutEditViewModel = hiltViewModel()) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectHealthEffects(viewModel.effect, snackbar)
    LaunchedEffect(route) { viewModel.load(route.workoutId) }
    val ui = (state as? Load.Ready)?.value
    HealthFrame(
        title = stringResource(R.string.workouts_edit_title),
        overline = ui?.workout?.name,
        snackbar = snackbar,
        snackbarAboveDock = true,
        actions = { MfpIconButton(MfpHealthGlyphs.Search, stringResource(R.string.workouts_library_label), viewModel::addExercise) },
        scrim = ui?.menuFor != null,
        dock = if (ui != null) ({
            MfpActionDock { MfpButton(stringResource(R.string.common_save), viewModel::save, large = true, enabled = ui.valid, busy = ui.busy) }
        }) else null,
    ) {
        LoadBody(state, { viewModel.load(route.workoutId) }) { EditBody(it, viewModel) }
    }
    if (ui != null) {
        ui.menuFor?.let { id -> ui.exercises.firstOrNull { it.id == id } }?.let { e ->
            MfpSheet(onDismiss = viewModel::closeMenu, title = e.name, closeLabel = stringResource(R.string.common_close)) {
                MfpButton(stringResource(R.string.workouts_move_up), { viewModel.move(e.id, up = true) }, style = MfpButtonStyle.Outline, enabled = Workouts.canMove(ui.exercises, e.id, up = true), modifier = Modifier.fillMaxWidth())
                MfpButton(stringResource(R.string.workouts_move_down), { viewModel.move(e.id, up = false) }, style = MfpButtonStyle.Outline, enabled = Workouts.canMove(ui.exercises, e.id, up = false), modifier = Modifier.fillMaxWidth())
                MfpButton(stringResource(R.string.workouts_remove_from_day), { viewModel.remove(e.id) }, style = MfpButtonStyle.Text, modifier = Modifier.fillMaxWidth())
            }
        }
        if (ui.deleting) {
            MfpDialog(
                title = stringResource(R.string.workouts_delete_title, ui.workout.name),
                body = stringResource(R.string.workouts_delete_workout_body),
                confirm = stringResource(R.string.common_delete),
                dismiss = stringResource(R.string.common_cancel),
                danger = true,
                onConfirm = viewModel::delete,
                onDismiss = viewModel::cancelDelete,
            )
        }
    }
}

@Composable
private fun EditBody(ui: WorkoutEditUi, vm: WorkoutEditViewModel) {
    val c = MfpTheme.colors
    MfpField(label = stringResource(R.string.workouts_workout_name), value = ui.name, onValueChange = vm::setName, kind = MfpFieldKind.Text)
    val order = rememberDragOrder()
    val blocks = Workouts.blocks(ui.exercises)
    Column(Modifier.semantics { contentDescription = "" }) {
        blocks.forEachIndexed { i, block -> Column(Modifier.dragItem(order, i, blocks.size, vm::moveTo)) { block.forEach { e ->
            Row(Modifier.fillMaxWidth().padding(vertical = 10.dp), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                Icon(WorkoutGlyphs.Handle, contentDescription = null, tint = c.textSecondary.copy(alpha = .6f), modifier = Modifier.dragHandle(order, i, blocks.size, vm::moveTo).size(20.dp))
                ExerciseArt(exerciseGlyph(e.equipment), size = 52.dp, glyph = 28.dp)
                Column(Modifier.weight(1f)) {
                    Text(e.name, style = MaterialTheme.typography.bodyLarge.copy(fontSize = 15.sp, lineHeight = 19.5.sp, fontWeight = FontWeight.Bold), maxLines = nameLines(), overflow = TextOverflow.Ellipsis)
                    Text(targetText(e), style = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp, lineHeight = 18.9.sp), color = c.textSecondary)
                }
                MfpIconButton(WorkoutGlyphs.MoreHorizontal, stringResource(R.string.workouts_exercise_actions, e.name), { vm.openMenu(e.id) })
            }
            HorizontalDivider(color = c.borderDefault)
        } } }
    }
    // Without exercises "Salvar" is off: this says why (RF-SAU-TREINO-003 C03, DIV-2291).
    if (ui.exercises.isEmpty()) Text(stringResource(R.string.workouts_need_one_exercise), style = bodySm(), color = c.dangerFg, modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite })
    Text(stringResource(R.string.workouts_estimated_duration, duration(Workouts.estimatedMinutes(ui.workout.copy(exercises = ui.exercises)))), style = bodySm(), color = c.textSecondary)
    MfpButton(stringResource(R.string.workouts_add_exercise), vm::addExercise, style = MfpButtonStyle.Outline, icon = MfpGlyphs.Add, modifier = Modifier.fillMaxWidth())
    MfpButton(stringResource(R.string.workouts_delete_workout), vm::askDelete, style = MfpButtonStyle.Text, modifier = Modifier.fillMaxWidth())
}
