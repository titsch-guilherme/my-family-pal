package com.myfamilypal.feature.workouts.adapters.inbound.session

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.application.session.PlanPosition
import com.myfamilypal.feature.workouts.application.session.SavedOutcome
import com.myfamilypal.feature.workouts.application.session.SessionContext
import com.myfamilypal.feature.workouts.application.session.SessionUseCases
import com.myfamilypal.feature.workouts.application.session.WorkoutOffer
import com.myfamilypal.feature.workouts.domain.ExerciseCatalog
import com.myfamilypal.feature.workouts.domain.session.SaveOptions
import com.myfamilypal.feature.workouts.domain.session.SessionChanges
import com.myfamilypal.feature.workouts.domain.session.SessionRules
import com.myfamilypal.feature.workouts.domain.session.SessionSummary
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.Job
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import java.time.Duration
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
    /** The set being corrected under its table (RF-SAU-EXECUCAO-007 C06). */
    val editing: SummaryEdit? = null,
    /** What the workout can still take; nothing until it is read. */
    val offer: WorkoutOffer = WorkoutOffer.Nothing,
) {
    val session: WorkoutSession get() = context.session
    val changes: SessionChanges get() = SessionChanges.of(session)
    /** "Atualizar o treino com essas mudanças" has something to take, and the workout did not change since the session started. */
    val offersChanges: Boolean get() = offer.open && changes.any
    /** The same for "Usar as cargas de hoje como alvo". */
    val offersLoads: Boolean get() = offer.open && offer.loadsDiffer
    /** The set being corrected is a time, not repetitions. */
    fun isTime(x: SummaryEdit): Boolean = session.exercises[x.exercise].let { it.isTime(it.sets[x.set]) }
}

data class SummaryEdit(val exercise: Int, val set: Int, val load: String, val reps: String)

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

    private suspend fun show(opened: WorkoutSession, dialog: SummaryDialog? = null) {
        val s = if (opened.timer == null) opened else sessions.followInSummary(opened)
        val ctx = (sessions.context(s) as? MfpResult.Success)?.value ?: run { _state.value = SummaryLoad.Missing; return }
        val summary = SessionRules.summary(s, sessions.clock.instant())
        _state.value = SummaryLoad.Ready(
            SummaryUi(ctx, summary, s.startedAt.atZone(sessions.clock.zone).toLocalDate(), PlanPosition(null, null), catalog = null, note = s.note.orEmpty(), dialog = dialog),
        )
        viewModelScope.launch { readOffer() }
        syncTicker()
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

    /** One change of the session at a time: the clock of a set may end while the person corrects or saves. */
    private val changes = Mutex()
    private var ticker: Job? = null

    /** The 1 s ticker of a set's clock still running; tests and captures drive [tick] themselves. */
    var tickerEnabled = true

    private val following: Boolean get() = ui?.let { it.session.timer != null && !it.busy && it.saved == null } == true

    private fun syncTicker() {
        if (!tickerEnabled || !following || ticker?.isActive == true) return
        ticker = viewModelScope.launch {
            while (isActive && following) {
                delay(WorkoutSessionViewModel.TICK_MS)
                tick()
            }
        }
    }

    /** One second of the clock, with the time the notification needs to log the set and say so (RF-SAU-EXECUCAO-016 C11). */
    suspend fun tick() = changes.withLock { if (following) follow(NOTICE) }

    /**
     * The summary opened with the clock of a set running (RF-SAU-EXECUCAO-016): the set logged at zero, or from the
     * notification, enters the numbers and what is saved.
     */
    private suspend fun follow(grace: Duration = Duration.ZERO): WorkoutSession? {
        val seen = ui?.session ?: return null
        if (seen.timer == null) return seen
        val now = sessions.followInSummary(seen, grace)
        if (now != seen) {
            edit { it.copy(context = it.context.copy(session = now), summary = SessionRules.summary(now, sessions.clock.instant())) }
            if (now.doneSets != seen.doneSets) readOffer()
        }
        return now
    }

    private suspend fun readOffer() {
        val offer = sessions.offer(ui?.session ?: return)
        edit { it.copy(offer = offer) }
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
    fun askDiscard() = edit { if (it.busy || it.saved != null) it else it.copy(dialog = SummaryDialog.Discard) }

    // ------------------------------------------------------------------------------- correcting a set here

    fun editSet(exercise: Int, set: Int) {
        val u = ui ?: return
        if (u.busy || u.saved != null) return
        val v = u.session.exercises[exercise].sets[set]
        val same = u.editing?.exercise == exercise && u.editing.set == set
        edit { it.copy(editing = if (same) null else SummaryEdit(exercise, set, v.loadKg?.let(WorkoutSessionViewModel::plain).orEmpty(), WorkoutSessionViewModel.shownCount(u.session.exercises[exercise], v))) }
    }

    fun editFields(load: String, reps: String) = edit { u ->
        u.copy(editing = u.editing?.copy(load = load.filter { c -> c.isDigit() || c == ',' || c == '.' }.take(6), reps = WorkoutSessionViewModel.typedCount(null, reps, time = u.editing?.let(u::isTime) == true)))
    }

    /** "Pronto": volume, records and 1RM follow from the corrected set. */
    fun saveEdit() {
        val u = ui ?: return
        val e = u.editing ?: return
        val exercise = u.session.exercises[e.exercise]
        val time = u.isTime(e)
        val reps = WorkoutSessionViewModel.countOf(exercise, e.reps, time)?.takeIf { it > 0 } ?: return
        if (!WorkoutSessionViewModel.accepted(exercise, e.load, e.reps, time)) return
        val load = WorkoutSessionViewModel.parse(e.load, kept = exercise.sets[e.set].loadKg)
        if (load == null && u.session.exercises[e.exercise].sets[e.set].loadKg != null) return
        viewModelScope.launch {
            changes.withLock {
                val next = sessions.correctInSummary(follow() ?: u.session, e.exercise, e.set, reps, load)
                edit { it.copy(context = it.context.copy(session = next), summary = SessionRules.summary(next, sessions.clock.instant()), editing = null) }
            }
            readOffer()
        }
    }

    /** "Voltar ao treino", the swipe to the right and "voltar": the last exercise, with what was written here kept. */
    fun backToWorkout() = toExercise(null)

    /** A segment of the bar: the session at that exercise. */
    fun toExercise(exercise: Int?) {
        val u = ui ?: return
        if (u.busy || u.saved != null) return
        closeDialog()
        viewModelScope.launch {
            changes.withLock { if (u.note != u.session.note.orEmpty()) sessions.sessionNote(follow() ?: u.session, u.note) }
            _effects.send(SummaryEffect.Replace(MfpRoute.WorkoutSession(workoutId = u.session.workoutId, memberId = u.session.memberId, free = u.session.free, exercise = exercise)))
        }
    }

    /** "Salvar treino": with sets still to do, "Concluir com 18 de 21 séries?" comes first (RF-SAU-EXECUCAO-007 C03). */
    fun askSave() {
        val u = ui ?: return
        if (u.summary.canSave && !u.summary.complete) edit { it.copy(dialog = SummaryDialog.Incomplete) } else save()
    }

    fun save() {
        val u = ui ?: return
        if (!u.summary.canSave || u.busy || u.saved != null) return
        edit { it.copy(busy = true, dialog = null, editing = null) }
        viewModelScope.launch {
            val noted = changes.withLock {
                val s = follow() ?: u.session
                if (u.note != s.note.orEmpty()) sessions.sessionNote(s, u.note) else s
            }
            // Only what the screen offers: a correction may have taken the difference away.
            val options = u.options.copy(updateWorkout = u.options.updateWorkout && u.offersChanges, useTodayLoads = u.options.useTodayLoads && u.offersLoads)
            when (val r = sessions.save(noted, options)) {
                is MfpResult.Success -> {
                    edit { it.copy(busy = false, saved = r.value) }
                    _effects.send(SummaryEffect.Saved(r.value))
                }
                is MfpResult.Failure -> {
                    edit { it.copy(busy = false) }
                    syncTicker()
                    _effects.send(SummaryEffect.NotSaved)
                }
            }
        }
    }

    /** "Descartar" confirmed: nothing is kept and the plan does not move. Not while it is being saved: the service keeps it anyway (DIV-2161). */
    fun discard() {
        val u = ui ?: return
        if (u.busy || u.saved != null) return
        edit { it.copy(busy = true, dialog = null) }
        viewModelScope.launch {
            sessions.discard(u.session.id)
            _effects.send(SummaryEffect.Back)
        }
    }

    private companion object {
        /** The notification looks at the clock every second. */
        val NOTICE: Duration = Duration.ofSeconds(3)
    }
}
