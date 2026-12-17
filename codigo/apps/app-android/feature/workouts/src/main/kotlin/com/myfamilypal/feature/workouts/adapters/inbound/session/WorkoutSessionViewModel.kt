package com.myfamilypal.feature.workouts.adapters.inbound.session

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.application.session.SessionContext
import com.myfamilypal.feature.workouts.application.session.SessionUseCases
import com.myfamilypal.feature.workouts.application.session.StartResult
import com.myfamilypal.feature.workouts.domain.Exercise
import com.myfamilypal.feature.workouts.domain.ExerciseCatalog
import com.myfamilypal.feature.workouts.domain.ExerciseSession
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
import java.time.Instant
import javax.inject.Inject

/** Sheets and dialogs over the execution screen (ExecucaoTreino states). */
sealed interface SessionOverlay {
    /** Before the first rest: "Quer um aviso quando o descanso acabar?" (SAU-P-20); the set is logged after the answer. */
    data class Permission(val exercise: Int, val set: Int) : SessionOverlay
    data object Menu : SessionOverlay
    data class History(val sessions: List<ExerciseSession>) : SessionOverlay
    /** Forgotten session (6 h without activity, RN-SAU-EXECUCAO-010). */
    data object Resume : SessionOverlay
    /**
     * "Trocar só hoje" (suggestions with the same muscles, then "Buscar outro exercício" opens the search) or "Adicionar
     * exercício depois deste" (the search) — ExecucaoTreino `trocarNaHora` and `adicionarNaHora`.
     */
    data class Picker(val swap: Boolean, val query: String = "", val searching: Boolean = !swap) : SessionOverlay
    data class Note(val text: String) : SessionOverlay
    /** Correct a logged set, or remove one still to do (RN-SAU-EXECUCAO-002 C07, -003 C02). */
    data class EditSet(val exercise: Int, val set: Int, val load: String, val reps: String) : SessionOverlay
}

data class SessionScreenUi(
    val context: SessionContext,
    val now: Instant,
    /** Typed text of the current set's fields (kg, reps), before logging. */
    val load: String = "",
    val reps: String = "",
    val overlay: SessionOverlay? = null,
    val catalog: ExerciseCatalog? = null,
    /** Read when the picker opens, for the order of its search. */
    val lastUsed: Map<String, Instant>? = null,
) {
    val session: WorkoutSession get() = context.session
}

sealed interface SessionLoad {
    data object Loading : SessionLoad
    data class Ready(val ui: SessionScreenUi) : SessionLoad
    data object Missing : SessionLoad
}

sealed interface SessionEffect {
    data class Navigate(val route: MfpRoute) : SessionEffect
    /** The summary takes the place of the execution (and the other way round, "Voltar ao treino"). */
    data class Replace(val route: MfpRoute) : SessionEffect
    data object Back : SessionEffect
    /** Snackbar with "Desfazer" (a removed set). */
    data class Removed(val setNumber: Int, val undo: WorkoutSession) : SessionEffect
    /** Ask the system for the notification permission (and activity recognition for the health foreground service). */
    data object RequestPermission : SessionEffect
}

/**
 * ExecucaoTreino (RF-SAU-EXECUCAO-001 to -006, -009, -010): the guided session of a member. Opens the member's session
 * (or starts [MfpRoute.WorkoutSession.workoutId] / a free one), keeps a 1 s tick while resting and saves every change
 * on the device.
 */
@HiltViewModel
class WorkoutSessionViewModel @Inject constructor(private val sessions: SessionUseCases) : ViewModel() {
    private val _state = MutableStateFlow<SessionLoad>(SessionLoad.Loading)
    val state: StateFlow<SessionLoad> = _state
    private val _effects = Channel<SessionEffect>(Channel.BUFFERED)
    val effects = _effects.receiveAsFlow()
    private var ticker: Job? = null
    private var countdownFor: Instant? = null
    private var finishedFor: Instant? = null
    private var started = false
    private var route: MfpRoute.WorkoutSession? = null

    /** One change at a time, each over the session the previous one left. */
    private val changes = Mutex()
    private var reading: Job? = null

    val ui: SessionScreenUi? get() = (_state.value as? SessionLoad.Ready)?.ui

    fun load(route: MfpRoute.WorkoutSession) {
        if (started) return
        started = true
        this.route = route
        viewModelScope.launch {
            val memberId = route.memberId ?: sessions.viewerId()
            var session = if (memberId != null) sessions.open(memberId) else sessions.openOnDevice()
            if (session == null) {
                if (memberId == null) { _state.value = SessionLoad.Missing; return@launch }
                session = when (val r = sessions.start(memberId, if (route.free) null else route.workoutId)) {
                    is MfpResult.Success -> when (val v = r.value) {
                        is StartResult.Started -> v.session
                        is StartResult.AlreadyOpen -> v.open
                    }
                    is MfpResult.Failure -> { _state.value = SessionLoad.Missing; return@launch }
                }
            }
            show(session, if (sessions.idle(session)) SessionOverlay.Resume else null)
        }
    }

    /** "Tentar de novo" on the error: tries again what the screen was opened for. */
    fun retry() {
        val r = route ?: return
        started = false
        _state.value = SessionLoad.Loading
        load(r)
    }

    /** Opens an existing session directly (tests and captures). */
    fun open(session: WorkoutSession, overlay: SessionOverlay? = null) {
        started = true
        viewModelScope.launch { show(session, overlay) }
    }

    private suspend fun show(session: WorkoutSession, overlay: SessionOverlay?) {
        val ctx = (sessions.context(session) as? MfpResult.Success)?.value ?: run { _state.value = SessionLoad.Missing; return }
        val (load, reps) = fieldsOf(session)
        _state.value = SessionLoad.Ready(SessionScreenUi(ctx, sessions.clock.instant(), load, reps, overlay))
        syncTicker()
        // What comes from the network arrives with the session already on screen (RN-APP-DADOS-007).
        viewModelScope.launch {
            val catalog = sessions.catalog()
            edit { it.copy(catalog = catalog) }
        }
        readHistories()
        followWorkout()
    }

    /** Reads, one after the other, the histories still missing; each one brings its suggested values and records. */
    private fun readHistories() {
        if (reading?.isActive == true) return
        reading = viewModelScope.launch {
            while (true) {
                val s = ui?.session ?: return@launch
                val id = sessions.withoutHistory(s).firstOrNull() ?: return@launch
                // No network: stops here, and the next change of the person tries again.
                if (!sessions.readHistory(s, id)) return@launch
                change { sessions.withHistory(it, id) }
            }
        }
    }

    /** A superset made or undone in the workout shows in the session (DEC-524). */
    private fun followWorkout() {
        val s = ui?.session ?: return
        viewModelScope.launch {
            val workout = sessions.workoutExercises(s) ?: return@launch
            change { sessions.withSupersets(it, workout) }
        }
    }

    private fun fieldsOf(s: WorkoutSession): Pair<String, String> {
        val e = s.currentExercise ?: return "" to ""
        val set = e.pendingSet?.let { e.sets[it] } ?: return "" to ""
        return (set.loadKg?.let(::plain) ?: "") to (set.reps?.toString() ?: set.durationSeconds?.toString() ?: "")
    }

    private fun edit(change: (SessionScreenUi) -> SessionScreenUi) = _state.update { s -> if (s is SessionLoad.Ready) SessionLoad.Ready(change(s.ui)) else s }

    /** Applies a session change and refreshes the screen (the fields follow the new current set). */
    private fun apply(overlay: SessionOverlay? = null, keepFields: Boolean = false, change: suspend (WorkoutSession) -> WorkoutSession) {
        if (ui == null) return
        viewModelScope.launch {
            changes.withLock {
                val next = change(ui?.session ?: return@withLock)
                val fields = fieldsOf(next)
                edit {
                    it.copy(
                        context = it.context.copy(session = next), now = sessions.clock.instant(), overlay = overlay,
                        load = if (keepFields) it.load else fields.first, reps = if (keepFields) it.reps else fields.second,
                    )
                }
            }
            syncTicker()
            // An exercise swapped in or added, or a history that could not be read before.
            ui?.session?.let { if (sessions.withoutHistory(it).isNotEmpty()) readHistories() }
        }
    }

    /** A change that did not come from the person: what is open stays open, and what was typed stays typed. */
    private suspend fun change(change: suspend (WorkoutSession) -> WorkoutSession) = changes.withLock {
        val before = ui ?: return@withLock
        val next = change(before.session)
        val old = fieldsOf(before.session)
        val fields = fieldsOf(next)
        edit {
            it.copy(
                context = it.context.copy(session = next),
                load = if (it.load != old.first) it.load else fields.first,
                reps = if (it.reps != old.second) it.reps else fields.second,
            )
        }
    }

    /** Back in front: the notification actions may have changed the session meanwhile. */
    fun visible(visible: Boolean) {
        sessions.alerts.appVisible(visible)
        val id = ui?.session?.id ?: return
        if (!visible) return
        viewModelScope.launch {
            changes.withLock {
                val fresh = sessions.session(id) ?: return@withLock
                val ticked = sessions.tick(fresh)
                edit { it.copy(context = it.context.copy(session = ticked), now = sessions.clock.instant()) }
            }
            syncTicker()
            followWorkout()
        }
    }

    // --------------------------------------------------------------------------------------------- logging

    fun setLoad(text: String) = edit { it.copy(load = text.filter { c -> c.isDigit() || c == ',' || c == '.' }.take(6)) }
    fun setReps(text: String) = edit { it.copy(reps = text.filter(Char::isDigit).take(4)) }

    /**
     * "Registrar série", the keyboard send key or the row check (RN-SAU-EXECUCAO-002): logs the current set with the
     * values shown. Before the very first rest, the notification question comes first (SAU-P-20).
     */
    fun logCurrent() {
        val u = ui ?: return
        val e = u.session.currentExercise ?: return
        val set = e.pendingSet ?: return
        if (!sessions.alerts.permissionAsked()) {
            edit { it.copy(overlay = SessionOverlay.Permission(u.session.current, set)) }
            return
        }
        logSet(u.session.current, set)
    }

    fun logSet(exercise: Int, set: Int) {
        val u = ui ?: return
        val reps = u.reps.toIntOrNull()
        val load = parse(u.load)
        apply {
            val typed = if (it.current == exercise) sessions.edit(it, exercise, set, if (it.exercises[exercise].item.logType.key == "duration") null else reps, load) else it
            sessions.log(typed, exercise, set)
        }
    }

    /** "Continuar" (asks the system) or "Agora não": either way the set is logged and the question is not asked again. */
    fun answerPermission(allow: Boolean) {
        val o = ui?.overlay as? SessionOverlay.Permission ?: return
        sessions.alerts.markPermissionAsked()
        if (allow) _effects.trySend(SessionEffect.RequestPermission)
        edit { it.copy(overlay = null) }
        logSet(o.exercise, o.set)
    }

    fun addSet() = ui?.takeIf { it.session.currentExercise != null }?.let { u -> apply(keepFields = true) { sessions.addSet(it, u.session.current) } }

    fun openSet(exercise: Int, set: Int) {
        val s = ui?.session ?: return
        val v = s.exercises[exercise].sets[set]
        edit { it.copy(overlay = SessionOverlay.EditSet(exercise, set, v.loadKg?.let(::plain) ?: "", v.reps?.toString() ?: "")) }
    }

    fun editSetFields(load: String, reps: String) = edit { u ->
        val o = u.overlay as? SessionOverlay.EditSet ?: return@edit u
        u.copy(overlay = o.copy(load = load.filter { c -> c.isDigit() || c == ',' || c == '.' }.take(6), reps = reps.filter(Char::isDigit).take(4)))
    }

    /** Saves the correction of a logged set (volume and records recalculated). */
    fun saveSet() {
        val o = ui?.overlay as? SessionOverlay.EditSet ?: return
        apply { s ->
            if (s.exercises[o.exercise].sets[o.set].done) sessions.correct(s, o.exercise, o.set, o.reps.toIntOrNull(), parse(o.load))
            else sessions.edit(s, o.exercise, o.set, o.reps.toIntOrNull(), parse(o.load))
        }
    }

    /** Removes a set still to do, without confirmation, with "Desfazer" (RN-SAU-EXECUCAO-003). */
    fun removeSet() {
        val o = ui?.overlay as? SessionOverlay.EditSet ?: return
        val before = ui?.session ?: return
        apply { sessions.removeSet(it, o.exercise, o.set) }
        _effects.trySend(SessionEffect.Removed(o.set + 1, before))
    }

    fun undo(session: WorkoutSession) = apply { sessions.update(it) { session } }

    // ------------------------------------------------------------------------------------------------ rest

    fun plus15() = apply(keepFields = true) { sessions.adjustRest(it, 15) }
    fun minus15() = apply(keepFields = true) { sessions.adjustRest(it, -15) }
    fun skipRest() = apply(keepFields = true) { sessions.skipRest(it) }

    /** Advances the clock of the screen; plays the 3 pulses at 3 s and shows "Descanso acabou" at zero. */
    fun tick() {
        val u = ui ?: return
        val rest = u.session.rest
        val now = sessions.clock.instant()
        if (rest != null && rest.remainingSeconds(now) in 1..3 && countdownFor != rest.endsAt) {
            countdownFor = rest.endsAt
            sessions.alerts.countdown()
        }
        if (rest != null && rest.remainingSeconds(now) == 0) {
            if (finishedFor != rest.endsAt) {
                finishedFor = rest.endsAt
                sessions.alerts.restFinished()
            }
            apply(overlay = u.overlay, keepFields = true) { sessions.tick(it) }
        } else edit { it.copy(now = now) }
    }

    /** The 1 s ticker of the rest; tests and captures drive [tick] themselves. */
    var tickerEnabled = true

    private fun syncTicker() {
        val resting = ui?.session?.rest != null
        if (tickerEnabled && resting && ticker?.isActive != true) {
            ticker = viewModelScope.launch {
                while (isActive && ui?.session?.rest != null) {
                    delay(TICK_MS)
                    tick()
                }
            }
        }
    }

    // ------------------------------------------------------------------------------------- moving around

    fun goTo(exercise: Int) = apply { sessions.goTo(it, exercise) }
    fun openMenu() = edit { it.copy(overlay = SessionOverlay.Menu) }
    fun close() = edit { it.copy(overlay = null) }

    fun openHistory() {
        val u = ui ?: return
        val e = u.session.currentExercise ?: return
        viewModelScope.launch {
            val list = sessions.history(u.session.memberId, e.item.exerciseId).filter { it.sessionId != u.session.id }
            edit { it.copy(overlay = SessionOverlay.History(list)) }
        }
    }

    fun fullHistory() {
        val u = ui ?: return
        val e = u.session.currentExercise ?: return
        close()
        _effects.trySend(SessionEffect.Navigate(MfpRoute.ExerciseHistory(e.item.exerciseId, u.session.memberId)))
    }

    fun skipExercise() = ui?.let { u -> apply { sessions.skip(it, u.session.current) } }

    fun openPicker(swap: Boolean) {
        val u = ui ?: return
        edit { it.copy(overlay = SessionOverlay.Picker(swap)) }
        if (u.lastUsed == null) viewModelScope.launch {
            val used = sessions.lastUsed(u.session.memberId)
            edit { it.copy(lastUsed = used) }
        }
    }
    fun searchOther() = edit { u -> (u.overlay as? SessionOverlay.Picker)?.let { u.copy(overlay = it.copy(searching = true)) } ?: u }
    fun search(query: String) = edit { u -> (u.overlay as? SessionOverlay.Picker)?.let { u.copy(overlay = it.copy(query = query)) } ?: u }

    /** The exercise chosen in the picker: swapped for today only, or added after the current one (RN-SAU-EXECUCAO-005/-006). */
    fun pick(exercise: Exercise) {
        val u = ui ?: return
        val o = u.overlay as? SessionOverlay.Picker ?: return
        if (o.swap && u.session.currentExercise != null) apply { sessions.swap(it, u.session.current, exercise) }
        else apply { s -> sessions.addAfter(s, s.current, exercise); sessions.session(s.id) ?: s }
    }

    fun openNote() = edit { u -> u.copy(overlay = SessionOverlay.Note(u.session.currentExercise?.note.orEmpty())) }
    fun editNote(text: String) = edit { u -> u.copy(overlay = SessionOverlay.Note(text.take(500))) }
    fun saveNote() {
        val o = ui?.overlay as? SessionOverlay.Note ?: return
        val u = ui ?: return
        apply(keepFields = true) { sessions.exerciseNote(it, u.session.current, o.text) }
    }

    /** "Concluir treino" / "Concluir com o que foi registrado": the summary decides (incomplete, nothing logged). */
    fun finish() {
        val u = ui ?: return
        close()
        _effects.trySend(SessionEffect.Replace(MfpRoute.WorkoutSummary(u.session.id)))
    }

    /** "Descartar" on the forgotten session dialog. */
    fun discardForgotten() {
        val u = ui ?: return
        viewModelScope.launch {
            sessions.discard(u.session.id)
            _effects.send(SessionEffect.Back)
        }
    }

    companion object {
        const val TICK_MS = 1000L

        fun parse(text: String): Double? = text.replace(',', '.').toDoubleOrNull()

        /** 14, 12.5 (the field text; the screen shows it in the app locale). */
        fun plain(v: Double): String = if (v % 1.0 == 0.0) v.toLong().toString() else v.toString()
    }
}
