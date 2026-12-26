package com.myfamilypal.feature.workouts.adapters.inbound.session

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.application.session.SavedSessionUseCases
import com.myfamilypal.feature.workouts.domain.session.SavedSession
import com.myfamilypal.feature.workouts.domain.session.SessionOrigin
import com.myfamilypal.feature.workouts.domain.session.TakeResult
import com.myfamilypal.feature.workouts.domain.session.WorkoutTake
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.time.LocalDate
import javax.inject.Inject

data class SavedSummaryUi(
    val session: SavedSession,
    val date: LocalDate,
    /** Whoever uses the app: the praise is for who opens the summary, also of a dependent (C08). */
    val viewerName: String,
    val updateWorkout: Boolean = false,
    val useTodayLoads: Boolean = false,
    /** "Salvar como treino novo" with the name; null: not checked. */
    val newWorkoutName: String? = null,
    val showAll: Boolean = false,
    val busy: Boolean = false,
    /** The options are gone: taken, or the workout changed meanwhile. */
    val settled: TakeResult? = null,
) {
    val offered: Boolean get() = settled == null && session.offers
    val chosen: Boolean get() = if (session.canSaveAsWorkout) !newWorkoutName.isNullOrBlank() else updateWorkout || useTodayLoads
    val exercises get() =
        // Once taken, the exercise of today is the one of the workout.
        if (settled == TakeResult.Updated && updateWorkout) session.exercises.map { it.copy(origin = SessionOrigin.Planned, swappedFrom = null) } else session.exercises
}

sealed interface SavedSummaryLoad {
    data object Loading : SavedSummaryLoad
    data object Failed : SavedSummaryLoad
    data class Ready(val ui: SavedSummaryUi) : SavedSummaryLoad
}

enum class SavedSummaryNews { Updated, WorkoutChanged, Failed }

/** ResumoTreino of a workout already saved (RF-SAU-EXECUCAO-017): only for reading, and what it can still take to the workout. */
@HiltViewModel
class SavedSummaryViewModel @Inject constructor(private val sessions: SavedSessionUseCases) : ViewModel() {
    private val _state = MutableStateFlow<SavedSummaryLoad>(SavedSummaryLoad.Loading)
    val state: StateFlow<SavedSummaryLoad> = _state
    private val _news = Channel<SavedSummaryNews>(Channel.BUFFERED)
    val news = _news.receiveAsFlow()
    private var route: MfpRoute.SavedWorkoutSummary? = null
    private val ui: SavedSummaryUi? get() = (_state.value as? SavedSummaryLoad.Ready)?.ui

    fun load(route: MfpRoute.SavedWorkoutSummary) {
        if (_state.value is SavedSummaryLoad.Ready && this.route == route) return
        this.route = route
        _state.value = SavedSummaryLoad.Loading
        viewModelScope.launch {
            _state.value = when (val r = sessions.open(route.sessionId)) {
                is MfpResult.Failure -> SavedSummaryLoad.Failed
                is MfpResult.Success -> SavedSummaryLoad.Ready(SavedSummaryUi(r.value.session, r.value.date, r.value.viewerName))
            }
        }
    }

    fun retry() { route?.let(::load) }

    private fun edit(change: (SavedSummaryUi) -> SavedSummaryUi) = _state.update { s -> if (s is SavedSummaryLoad.Ready) SavedSummaryLoad.Ready(change(s.ui)) else s }

    fun toggleUpdate(on: Boolean) = edit { it.copy(updateWorkout = on) }
    fun toggleLoads(on: Boolean) = edit { it.copy(useTodayLoads = on) }
    fun toggleSaveAsNew(on: Boolean, defaultName: String) = edit { it.copy(newWorkoutName = if (on) defaultName else null) }
    fun setNewWorkoutName(name: String) = edit { it.copy(newWorkoutName = name) }
    fun showAll() = edit { it.copy(showAll = true) }

    /** "Atualizar treino" or "Salvar treino novo". */
    fun take() {
        val u = ui ?: return
        if (!u.offered || !u.chosen || u.busy) return
        val take = if (u.session.canSaveAsWorkout) WorkoutTake(saveAsNewWorkoutName = u.newWorkoutName?.trim()) else WorkoutTake(u.updateWorkout, u.useTodayLoads)
        edit { it.copy(busy = true) }
        viewModelScope.launch {
            val result = sessions.take(u.session, take)
            edit { it.copy(busy = false, settled = (result as? MfpResult.Success)?.value) }
            _news.send(
                when ((result as? MfpResult.Success)?.value) {
                    TakeResult.Updated -> SavedSummaryNews.Updated
                    TakeResult.WorkoutChanged -> SavedSummaryNews.WorkoutChanged
                    null -> SavedSummaryNews.Failed
                },
            )
        }
    }
}
