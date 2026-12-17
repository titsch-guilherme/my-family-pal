package com.myfamilypal.feature.workouts.adapters.inbound.session

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.application.session.PlanPosition
import com.myfamilypal.feature.workouts.application.session.SavedOutcome
import com.myfamilypal.feature.workouts.application.session.SessionContext
import com.myfamilypal.feature.workouts.application.session.SessionUseCases
import com.myfamilypal.feature.workouts.domain.ExerciseCatalog
import com.myfamilypal.feature.workouts.domain.session.SaveOptions
import com.myfamilypal.feature.workouts.domain.session.SessionRules
import com.myfamilypal.feature.workouts.domain.session.SessionSummary
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.time.LocalDate
import javax.inject.Inject

enum class SummaryDialog { Incomplete, Discard }

data class SummaryUi(
    val context: SessionContext,
    val summary: SessionSummary,
    val date: LocalDate,
    val plan: PlanPosition,
    val catalog: ExerciseCatalog?,
    val options: SaveOptions = SaveOptions(),
    val newWorkoutName: String = "",
    val note: String = "",
    val dialog: SummaryDialog? = null,
    val busy: Boolean = false,
    val saved: SavedOutcome? = null,
    val showAll: Boolean = false,
) {
    val session: WorkoutSession get() = context.session
}

sealed interface SummaryLoad {
    data object Loading : SummaryLoad
    data class Ready(val ui: SummaryUi) : SummaryLoad
    data object Missing : SummaryLoad
}

sealed interface SummaryEffect {
    data class Replace(val route: MfpRoute) : SummaryEffect
    data object Back : SummaryEffect
    /** "Treino salvo. Próximo: …", then back to the plan. */
    data class Saved(val outcome: SavedOutcome) : SummaryEffect
    /** The service refused the session: it stays on the device and the person can try again. */
    data object NotSaved : SummaryEffect
}

/**
 * ResumoTreino (RF-SAU-EXECUCAO-007/-008, RF-SAU-TREINO-007): duration, volume, sets, records and muscles; the note and
 * the two options; save (the plan moves on, "feito hoje") or discard with its confirmation.
 */
@HiltViewModel
class WorkoutSummaryViewModel @Inject constructor(private val sessions: SessionUseCases) : ViewModel() {
    private val _state = MutableStateFlow<SummaryLoad>(SummaryLoad.Loading)
    val state: StateFlow<SummaryLoad> = _state
    private val _effects = Channel<SummaryEffect>(Channel.BUFFERED)
    val effects = _effects.receiveAsFlow()
    val ui: SummaryUi? get() = (_state.value as? SummaryLoad.Ready)?.ui

    fun load(route: MfpRoute.WorkoutSummary) {
        if (_state.value is SummaryLoad.Ready) return
        this.route = route
        viewModelScope.launch {
            val s = sessions.session(route.sessionId) ?: run { _state.value = SummaryLoad.Missing; return@launch }
            show(s)
        }
    }

    private var route: MfpRoute.WorkoutSummary? = null

    /** "Tentar de novo" on the error. */
    fun retry() {
        _state.value = SummaryLoad.Loading
        route?.let(::load)
    }

    /** Shows a session directly (tests and captures). */
    fun open(session: WorkoutSession, dialog: SummaryDialog? = null) {
        viewModelScope.launch { show(session, dialog) }
    }

    private suspend fun show(s: WorkoutSession, dialog: SummaryDialog? = null) {
        val ctx = (sessions.context(s) as? MfpResult.Success)?.value ?: run { _state.value = SummaryLoad.Missing; return }
        val summary = SessionRules.summary(s, sessions.clock.instant())
        // Sets still to do: "Concluir com 18 de 24 séries?" before the summary (RN-SAU-EXECUCAO-008).
        val ask = dialog ?: if (summary.canSave && !summary.complete) SummaryDialog.Incomplete else null
        _state.value = SummaryLoad.Ready(
            SummaryUi(ctx, summary, LocalDate.ofInstant(s.startedAt, sessions.clock.zone), PlanPosition(null, null), catalog = null, note = s.note.orEmpty(), dialog = ask),
        )
        // The day of the plan and the catalog arrive with the summary already on screen (RN-APP-DADOS-007).
        viewModelScope.launch {
            val plan = sessions.planPosition(s.memberId)
            edit { it.copy(plan = plan) }
        }
        viewModelScope.launch {
            val catalog = sessions.catalog()
            edit { it.copy(catalog = catalog) }
        }
    }

    private fun edit(change: (SummaryUi) -> SummaryUi) = _state.update { s -> if (s is SummaryLoad.Ready) SummaryLoad.Ready(change(s.ui)) else s }

    fun setNote(text: String) = edit { it.copy(note = text.take(SessionRules.NOTE_MAX)) }
    fun toggleUpdate(on: Boolean) = edit { it.copy(options = it.options.copy(updateWorkout = on)) }
    fun toggleLoads(on: Boolean) = edit { it.copy(options = it.options.copy(useTodayLoads = on)) }
    /** "Salvar como treino novo" asks for the name, prefilled with [defaultName] ("Treino livre", DEC r11 decision 4). */
    fun toggleSaveAsNew(on: Boolean, defaultName: String) = edit {
        it.copy(options = it.options.copy(saveAsNewWorkout = if (on) it.newWorkoutName.ifBlank { defaultName } else null))
    }

    fun setNewWorkoutName(name: String) = edit {
        it.copy(newWorkoutName = name, options = it.options.copy(saveAsNewWorkout = if (it.options.saveAsNewWorkout != null) name else null))
    }
    fun showAll() = edit { it.copy(showAll = true) }

    fun closeDialog() = edit { it.copy(dialog = null) }
    fun askDiscard() = edit { it.copy(dialog = SummaryDialog.Discard) }

    /** "Voltar ao treino". */
    fun backToWorkout() {
        val u = ui ?: return
        closeDialog()
        _effects.trySend(SummaryEffect.Replace(MfpRoute.WorkoutSession(workoutId = u.session.workoutId, memberId = u.session.memberId, free = u.session.free)))
    }

    fun save() {
        val u = ui ?: return
        if (!u.summary.canSave || u.busy || u.saved != null) return
        edit { it.copy(busy = true) }
        viewModelScope.launch {
            val noted = if (u.note != u.session.note.orEmpty()) sessions.sessionNote(u.session, u.note) else u.session
            when (val r = sessions.save(noted, u.options)) {
                is MfpResult.Success -> {
                    edit { it.copy(busy = false, saved = r.value) }
                    _effects.send(SummaryEffect.Saved(r.value))
                }
                is MfpResult.Failure -> {
                    edit { it.copy(busy = false) }
                    _effects.send(SummaryEffect.NotSaved)
                }
            }
        }
    }

    /** "Descartar" confirmed: nothing is kept and the plan does not move. */
    fun discard() {
        val u = ui ?: return
        viewModelScope.launch {
            sessions.discard(u.session.id)
            closeDialog()
            _effects.send(SummaryEffect.Back)
        }
    }
}
