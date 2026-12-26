package com.myfamilypal.feature.workouts.adapters.inbound

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.application.PlanReturn
import com.myfamilypal.feature.workouts.application.WorkoutUseCases
import com.myfamilypal.feature.workouts.application.orFail
import com.myfamilypal.feature.workouts.domain.HealthMember
import com.myfamilypal.feature.workouts.domain.HealthViewer
import com.myfamilypal.feature.workouts.domain.PlanShelf
import com.myfamilypal.feature.workouts.domain.PlanSummary
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.time.LocalDate
import javax.inject.Inject

/** What is open over the plans screen, always about one plan. */
sealed interface PlansOverlay {
    val plan: PlanSummary

    data class Archive(override val plan: PlanSummary) : PlansOverlay
    data class Choose(override val plan: PlanSummary) : PlansOverlay
    data class Delete(override val plan: PlanSummary) : PlansOverlay
}

data class PlansUi(val shelf: PlanShelf, val viewer: HealthViewer, val memberId: String, val today: LocalDate, val overlay: PlansOverlay? = null) {
    fun owner(p: PlanSummary): HealthMember? = viewer.member(p.memberId)
    /** The plan is of the member on screen: it comes back as it was, and it can be deleted. */
    fun own(p: PlanSummary): Boolean = p.memberId == memberId
}

/** Planos de treino (RF-SAU-TREINO-018): archive the active plan, choose or delete a saved one, open a free workout. */
@HiltViewModel
class WorkoutPlansViewModel @Inject constructor(private val workouts: WorkoutUseCases) : ViewModel() {
    private val _state = MutableStateFlow<Load<PlansUi>>(Load.Loading)
    val state: StateFlow<Load<PlansUi>> = _state
    private val effects = Channel<HealthEffect>(Channel.BUFFERED)
    val effect = effects.receiveAsFlow()
    private val failures = Channel<Unit>(Channel.BUFFERED)
    /** A command that was not saved. */
    val failure = failures.receiveAsFlow()

    private val ui get() = (_state.value as? Load.Ready)?.value

    fun load(memberId: String?) {
        _state.leaveFailure()
        viewModelScope.launch { _state.value = read(memberId) }
    }

    private suspend fun read(memberId: String?): Load<PlansUi> {
        val viewer = workouts.viewer().orFail { return Load.Failed(it.error) }
        val id = memberId ?: viewer.memberId
        val shelf = workouts.shelf(id).orFail { return Load.Failed(it.error) }
        return Load.Ready(PlansUi(shelf, viewer, id, workouts.today()))
    }

    private fun show(overlay: PlansOverlay?) = _state.update { s -> if (s is Load.Ready) Load.Ready(s.value.copy(overlay = overlay)) else s }

    fun close() = show(null)
    fun askArchive() { ui?.shelf?.active?.let { show(PlansOverlay.Archive(it)) } }
    fun open(plan: PlanSummary) = show(PlansOverlay.Choose(plan))
    fun askDelete() { ui?.overlay?.let { show(PlansOverlay.Delete(it.plan)) } }
    /** "Cancelar" of the deletion goes back to the sheet it was opened from. */
    fun cancelDelete() { ui?.overlay?.let { show(PlansOverlay.Choose(it.plan)) } }

    fun archive() = command { s, plan ->
        workouts.archivePlan(plan.id).also { if (it is MfpResult.Success) back(PlanReturn.Archived(s.memberId, plan.name)) }
    }

    /** Their own plan comes back with its history; someone else's becomes an independent copy (C03, C04). */
    fun choose() = command { s, plan -> workouts.choosePlan(s.memberId, plan.id).also { if (it is MfpResult.Success) back(null) } }

    fun delete() = command { s, plan ->
        workouts.deletePlan(plan.id).also { if (it is MfpResult.Success) _state.value = read(s.memberId) }
    }

    fun library() { ui?.let { effects.trySend(HealthEffect.Navigate(MfpRoute.ExerciseLibrary(memberId = it.memberId))) } }

    fun openWorkout(workoutId: String) { ui?.let { back(PlanReturn.Open(it.memberId, workoutId)) } }

    /** Treinos opens again: it says what was archived, or opens the free workout. */
    private fun back(value: PlanReturn?) {
        value?.let(workouts::returnToPlan)
        effects.trySend(HealthEffect.Back)
    }

    private fun command(block: suspend (PlansUi, PlanSummary) -> MfpResult<Unit>) {
        val s = ui ?: return
        val plan = s.overlay?.plan ?: return
        close()
        viewModelScope.launch { if (block(s, plan) is MfpResult.Failure) failures.send(Unit) }
    }
}
