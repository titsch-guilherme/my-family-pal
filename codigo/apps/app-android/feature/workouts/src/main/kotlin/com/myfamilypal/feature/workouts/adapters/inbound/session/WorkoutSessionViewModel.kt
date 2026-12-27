package com.myfamilypal.feature.workouts.adapters.inbound.session

import com.myfamilypal.feature.workouts.adapters.inbound.shownLoad
import com.myfamilypal.feature.workouts.adapters.inbound.storedLoad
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
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.TimerMode
import com.myfamilypal.feature.workouts.adapters.fieldTime
import com.myfamilypal.feature.workouts.domain.session.LoadSuggestion
import com.myfamilypal.feature.workouts.domain.session.SessionExercise
import com.myfamilypal.feature.workouts.domain.session.SessionSet
import com.myfamilypal.feature.workouts.domain.session.SetTimers
import com.myfamilypal.feature.workouts.domain.session.TimerCue
import com.myfamilypal.feature.workouts.domain.session.TimerReading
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
    data class Permission(val exercise: Int, val set: Int, /** The clock of the set starts after the answer, instead of logging it. */ val clock: Boolean = false) : SessionOverlay
    data object Menu : SessionOverlay
    data class History(val sessions: List<ExerciseSession>) : SessionOverlay
    /** Forgotten session (6 h without activity, RN-SAU-EXECUCAO-010). */
    data object Resume : SessionOverlay
    /** "Iniciar treino" with the session of another workout in progress (RF-SAU-EXECUCAO-001 C04). */
    data class Conflict(val open: WorkoutSession) : SessionOverlay
    /** Rest of the exercise for the next sets of the session (RN-SAU-EXECUCAO-005). */
    data object Rest : SessionOverlay
    /**
     * "Trocar só hoje" (suggestions with the same muscles, then "Buscar outro exercício" opens the search) or "Adicionar
     * exercício depois deste" (the search) — ExecucaoTreino `trocarNaHora` and `adicionarNaHora`.
     */
    data class Picker(val swap: Boolean, val query: String = "", val searching: Boolean = !swap) : SessionOverlay
    data class Note(val text: String) : SessionOverlay
    /** Correct a logged set, or change one still to do (RN-SAU-EXECUCAO-002 C07). */
    data class EditSet(val exercise: Int, val set: Int, val load: String, val reps: String) : SessionOverlay
}

data class TimeUp(val set: Int, val exercise: String)

data class SessionScreenUi(
    val context: SessionContext,
    val now: Instant,
    /** Typed text of the current set's fields (kg, reps), before logging. */
    val load: String = "",
    val reps: String = "",
    val overlay: SessionOverlay? = null,
    /** The exercise the open sheet is about: a set's clock may end meanwhile and take the screen to another one (DIV-2296). */
    val sheetItemId: String? = null,
    val catalog: ExerciseCatalog? = null,
    /** Read when the picker opens, for the order of its search. */
    val lastUsed: Map<String, Instant>? = null,
    /** The workout is only shown, not started: no clock, nothing to log (RF-SAU-EXECUCAO-001 C05). */
    val preview: Boolean = false,
    /** Something was typed in the fields of the current set. */
    val typed: Boolean = false,
    /** The set just added is the current one: its first field takes the focus (RF-SAU-EXECUCAO-003 C01). */
    val focusFields: Boolean = false,
    /** Raise, keep or lower the load of the exercise on screen (RF-SAU-EXECUCAO-012). */
    val suggestion: LoadSuggestion? = null,
    /** "Som do fim do descanso" (RN-SAU-EXECUCAO-013). */
    val sound: Boolean = true,
    /** The set a countdown has just logged by itself, for the screen reader (RF-SAU-EXECUCAO-016 C13). */
    val timeUp: TimeUp? = null,
) {
    /** The clock of the set in progress as it reads now, on whichever exercise it counts. */
    val clock: TimerReading? by lazy { session.timer?.let { SetTimers.read(it, now) } }
    val session: WorkoutSession get() = context.session
    /** The place of the exercise of the open sheet; without a sheet, of the one on screen. */
    val sheetIndex: Int
        get() = session.exercises.indexOfFirst { overlay != null && it.item.id == sheetItemId }.takeIf { it >= 0 } ?: session.current
    val sheetExercise: SessionExercise? get() = session.exercises.getOrNull(sheetIndex)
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
    data class Removed(val setNumber: Int, val itemId: String, val set: SessionSet, val setsChanged: Boolean) : SessionEffect
    /** A time that is not one from 1 s to 6 h was not logged (RN-SAU-EXECUCAO-017). */
    data object TimeInvalid : SessionEffect
    /** The clock of another exercise is counting: only one runs at a time (RF-SAU-EXECUCAO-016 C10). */
    data class OtherClock(val name: String, val exercise: Int) : SessionEffect
    /** Ask the system for the notification permission (and activity recognition for the health foreground service). */
    data object RequestPermission : SessionEffect
}

/**
 * ExecucaoTreino (RF-SAU-EXECUCAO-001 to -006, -009, -010): the guided session of a member. Opens the member's session
 * (or starts [MfpRoute.WorkoutSession.workoutId] / a free one), keeps a 1 s tick while the workout or the rest runs and
 * saves every change on the device. With [MfpRoute.WorkoutSession.exercise] and no session of that workout, it shows the
 * workout without starting it.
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
    private var starting: Job? = null
    private var inFront = true

    init {
        // "Concluir série", "Pausar" or "Pular descanso" of the notification. Also out of the app: the rest goes on ticking
        // here, and its end would put back the session from before the notification changed it.
        viewModelScope.launch { sessions.kept.collect { id -> if (ui?.session?.id == id) readKept(id, onlyChanged = true) } }
    }

    val ui: SessionScreenUi? get() = (_state.value as? SessionLoad.Ready)?.ui

    fun load(route: MfpRoute.WorkoutSession) {
        if (started) return
        started = true
        this.route = route
        viewModelScope.launch {
            val memberId = route.memberId ?: sessions.viewerId()
            var session = if (memberId != null) sessions.open(memberId) else sessions.openOnDevice()
            val workoutId = route.workoutId
            val exercise = route.exercise
            if (exercise != null && workoutId != null && memberId != null) {
                if (session?.workoutId != workoutId) return@launch showPreview(memberId, workoutId, exercise)
                // A forgotten session asks first: going to the exercise would count the hours it sat open (RF-SAU-EXECUCAO-009 C03).
                if (!sessions.idle(session)) session = sessions.goTo(session, exercise)
            }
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

    private suspend fun showPreview(memberId: String, workoutId: String, exercise: Int) {
        when (val r = sessions.preview(memberId, workoutId, exercise)) {
            is MfpResult.Success -> show(r.value, null, preview = true)
            is MfpResult.Failure -> _state.value = SessionLoad.Missing
        }
    }

    /** "Iniciar treino" of the workout shown without starting: at its first exercise (RF-SAU-EXECUCAO-001 C05). */
    fun startWorkout() {
        val s = ui?.takeIf { it.preview }?.session ?: return
        begin { sessions.start(s.memberId, s.workoutId) }
    }

    /** "Descartar e começar outra". */
    fun discardAndStart() {
        val s = ui?.takeIf { it.preview }?.session ?: return
        begin { sessions.discardAndStart(s.memberId, s.workoutId) }
    }

    /** "Continuar a sessão": the one in progress, of another workout. */
    fun continueOpen() {
        val open = (ui?.overlay as? SessionOverlay.Conflict)?.open ?: return
        viewModelScope.launch { show(open, if (sessions.idle(open)) SessionOverlay.Resume else null) }
    }

    private fun begin(start: suspend () -> MfpResult<StartResult>) {
        if (starting?.isActive == true) return
        starting = viewModelScope.launch {
            when (val r = start()) {
                is MfpResult.Success -> when (val v = r.value) {
                    is StartResult.Started -> show(v.session, null)
                    is StartResult.AlreadyOpen -> edit { it.copy(overlay = SessionOverlay.Conflict(v.open)) }
                }
                is MfpResult.Failure -> _state.value = SessionLoad.Missing
            }
        }
    }

    private suspend fun show(session: WorkoutSession, overlay: SessionOverlay?, preview: Boolean = false) {
        val ctx = (sessions.context(session) as? MfpResult.Success)?.value ?: run { _state.value = SessionLoad.Missing; return }
        reading?.cancel()
        val (load, reps) = fieldsOf(session)
        _state.value = SessionLoad.Ready(
            SessionScreenUi(ctx, sessions.clock.instant(), load, reps, overlay, preview = preview, sound = sessions.alerts.soundOn()).let { it.copy(suggestion = suggestion(it)) },
        )
        // The app may have been closed while the clock counted: the notification comes back with it.
        if (session.timer != null && !preview) {
            val rest = session.rest?.takeIf { it.paused == null && it.remainingSeconds(sessions.clock.instant()) > 0 }
            if (rest != null) sessions.alerts.restStarted(session, rest) else sessions.alerts.timerChanged(session)
        }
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
                val u = ui ?: return@launch
                val s = u.session
                // Not started: only the exercise on screen.
                val id = sessions.withoutHistory(s).firstOrNull { !u.preview || it == s.currentExercise?.item?.exerciseId } ?: return@launch
                // No network: stops here, and the next change of the person tries again.
                if (!sessions.readHistory(s, id)) return@launch
                change { if (u.preview) sessions.withPreviewHistory(it, id) else sessions.withHistory(it, id) }
            }
        }
    }

    /** A superset made or undone in the workout shows in the session (DEC-524). */
    private fun followWorkout() {
        val s = ui?.takeIf { !it.preview }?.session ?: return
        viewModelScope.launch {
            val workout = sessions.workoutExercises(s) ?: return@launch
            change { sessions.withSupersets(it, workout) }
        }
    }

    /** The fields the person typed in a set; null where nothing was typed, so the value of the set goes on showing. */
    private data class TypedFields(val load: String? = null, val reps: String? = null)

    /** What was typed and not logged yet, by exercise and set: going to another exercise and back keeps it. */
    private val typed = mutableMapOf<Pair<String, Int>, TypedFields>()

    private fun keepTyped(change: (TypedFields) -> TypedFields) {
        val e = ui?.session?.currentExercise ?: return
        val key = e.item.id to (e.pendingSet ?: return)
        typed[key] = change(typed[key] ?: TypedFields())
    }

    private fun forgetTyped(itemId: String) { typed.keys.removeAll { it.first == itemId } }

    private fun fieldsOf(s: WorkoutSession): Pair<String, String> {
        val e = s.currentExercise ?: return "" to ""
        val kept = typed[e.item.id to (e.pendingSet ?: return "" to "")]
        val (load, reps) = valuesOf(s)
        return (kept?.load ?: load) to (kept?.reps ?: reps)
    }

    private fun valuesOf(s: WorkoutSession): Pair<String, String> {
        val e = s.currentExercise ?: return "" to ""
        val pending = e.pendingSet ?: return "" to ""
        val set = e.sets[pending]
        return (e.shownLoad(pending)?.let(::plain) ?: "") to shownCount(e, set)
    }

    private fun suggestion(u: SessionScreenUi): LoadSuggestion? =
        if (u.preview) null else sessions.loadSuggestion(u.session, u.session.current, u.context.member.dependent, com.myfamilypal.core.navigation.UnitsInUse.current.trainingLoad == com.myfamilypal.core.navigation.UnitChoice.Mass.Lb)

    private fun edit(change: (SessionScreenUi) -> SessionScreenUi) = _state.update { s -> if (s is SessionLoad.Ready) SessionLoad.Ready(change(s.ui)) else s }

    /** Applies a session change and refreshes the screen (the fields follow the new current set). */
    private fun apply(overlay: SessionOverlay? = null, keepOverlay: Boolean = false, keepFields: Boolean = false, then: (WorkoutSession) -> Unit = {}, change: suspend (WorkoutSession) -> WorkoutSession) {
        // The workout not started has nothing to change.
        if (ui?.preview != false) return
        viewModelScope.launch {
            changes.withLock {
                val next = change(ui?.session ?: return@withLock)
                val fields = fieldsOf(next)
                edit {
                    it.copy(
                        context = it.context.copy(session = next), now = sessions.clock.instant(), overlay = if (keepOverlay) it.overlay else overlay,
                        load = if (keepFields) it.load else fields.first, reps = if (keepFields) it.reps else fields.second,
                        typed = if (keepFields) it.typed else fields != valuesOf(next), focusFields = false,
                    ).let { n -> n.copy(suggestion = suggestion(n)) }
                }
            }
            syncTicker()
            ui?.session?.let(then)
            summaryAfterSheet()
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
            ).let { n -> n.copy(suggestion = suggestion(n)) }
        }
    }

    /** Back in front: the notification actions may have changed the session meanwhile. */
    fun visible(visible: Boolean) {
        sessions.alerts.appVisible(visible)
        inFront = visible
        if (ui?.preview == true) return
        val id = ui?.session?.id ?: return
        if (!visible) return
        viewModelScope.launch {
            readKept(id)
            summaryAfterSheet()
            followWorkout()
        }
    }

    /** Takes the session as the device keeps it; [onlyChanged] leaves the screen alone when it already shows it. */
    private suspend fun readKept(id: String, onlyChanged: Boolean = false) {
        changes.withLock {
            val u = ui?.takeIf { !it.preview } ?: return@withLock
            val fresh = sessions.session(id) ?: return@withLock
            if (onlyChanged && fresh == u.session) return@withLock
            val ticked = sessions.tick(fresh)
            // The clock may have logged its set meanwhile: the fields are of the set to do now, with what was typed in it.
            val fields = fieldsOf(ticked)
            edit {
                it.copy(
                    context = it.context.copy(session = ticked), now = sessions.clock.instant(),
                    load = fields.first, reps = fields.second, typed = fields != valuesOf(ticked),
                ).let { n -> n.copy(suggestion = suggestion(n)) }
            }
        }
        syncTicker()
    }

    // --------------------------------------------------------------------------------------------- logging

    fun setLoad(text: String) = edit { it.copy(load = text.filter { c -> c.isDigit() || c == ',' || c == '.' }.take(6), typed = true) }.also { keepTyped { it.copy(load = ui?.load) } }
    fun setReps(text: String) = edit { it.copy(reps = typedCount(it.session.currentExercise, text), typed = true) }.also { keepTyped { it.copy(reps = ui?.reps) } }

    /**
     * "Registrar série", the keyboard send key or the row check (RN-SAU-EXECUCAO-002): logs the current set with the
     * values shown. Before the very first rest, the notification question comes first (SAU-P-20).
     */
    fun logCurrent() {
        val u = ui?.takeIf { !it.preview } ?: return
        val e = u.session.currentExercise ?: return
        val set = e.pendingSet ?: return
        if (refusesTime(e, u.reps) || !accepted(e, u.load, u.reps)) return
        if (!sessions.alerts.permissionAsked()) {
            edit { it.copy(overlay = SessionOverlay.Permission(u.session.current, set)) }
            return
        }
        logSet(u.session.current, set)
    }

    /**
     * The keyboard was closed on the current set (RF-SAU-EXECUCAO-002 C08, C09): with something typed and every field
     * filled it is "Registrar série"; with an empty field, nothing.
     */
    fun keyboardClosed() {
        val u = ui ?: return
        val e = u.session.currentExercise ?: return
        if (!u.typed || u.overlay != null) return
        if (e.item.logType == LogType.WeightReps && parse(u.load) == null) return
        if ((countOf(e, u.reps) ?: 0) == 0) return
        logCurrent()
    }

    fun logSet(exercise: Int, set: Int) {
        val u = ui ?: return
        val current = u.session.exercises[exercise]
        val reps = countOf(current, u.reps)
        if (u.session.current == exercise && !accepted(current, u.load, u.reps)) return
        val load = parse(u.load, kept = current.shownLoad(set))
        // The last set of the workout: the summary is the next page (RF-SAU-EXECUCAO-007 C01).
        apply(then = { if (it.allDone) openSummary() }) {
            forgetTyped(it.exercises[exercise].item.id)
            val filled = if (it.current == exercise) sessions.edit(it, exercise, set, reps, load) else it
            sessions.log(filled, exercise, set)
        }
    }

    /** "Continuar" (asks the system) or "Agora não": either way the set is logged and the question is not asked again. */
    fun answerPermission(allow: Boolean) {
        val o = ui?.overlay as? SessionOverlay.Permission ?: return
        sessions.alerts.markPermissionAsked()
        if (allow) _effects.trySend(SessionEffect.RequestPermission)
        edit { it.copy(overlay = null) }
        if (o.clock) startClock() else logSet(o.exercise, o.set)
    }

    /** A time outside 1 s to 6 h, or that cannot be read, is said and not logged. */
    private fun refusesTime(e: SessionExercise, text: String): Boolean =
        (e.timed && countOf(e, text) == null).also { if (it) _effects.trySend(SessionEffect.TimeInvalid) }

    // -------------------------------------------------------------------------- clock of a set by time (RF-SAU-EXECUCAO-016)

    /**
     * "Iniciar contagem" or "Iniciar cronômetro": counts the set to do, with the time typed as its target. The clock of
     * another exercise goes on, and the person is taken to it. The notification question comes before the first clock too:
     * a countdown logs its set and starts the rest without another tap.
     */
    fun startClock() {
        val u = ui?.takeIf { !it.preview } ?: return
        val s = u.session
        val e = s.currentExercise ?: return
        val set = e.pendingSet ?: return
        SetTimers.other(s, s.current)?.let { other ->
            _effects.trySend(SessionEffect.OtherClock(other.item.name, s.timer!!.exercise))
            return
        }
        // A stopwatch needs no target: only what was typed has to be a time.
        if ((e.item.timer == TimerMode.Countdown || u.typed) && refusesTime(e, u.reps)) return
        if (!sessions.alerts.permissionAsked()) {
            edit { it.copy(overlay = SessionOverlay.Permission(s.current, set, clock = true)) }
            return
        }
        val target = countOf(e, u.reps)
        apply {
            forgetTyped(e.item.id)
            sessions.startTimer(it, s.current, target)
        }
    }

    /** "Começar agora", "Trocar agora", "Parar e registrar" or "Concluir série". */
    fun nextOfClock() = apply(then = { if (it.allDone) openSummary() }) { sessions.nextOfTimer(it) }
    fun toggleClock() = apply(keepFields = true) { sessions.toggleTimer(it) }
    /** "Cancelar": nothing is logged and the set shows its target again. */
    fun cancelClock() = apply { sessions.cancelTimer(it) }

    private var cued: String? = null

    /** The sound of the last 3 s of a countdown, the vibration at zero, and both at the target of a stopwatch. */
    private fun signal(cue: TimerCue?) {
        if (cue != null && cue.id != cued) {
            if (cue.kind != TimerCue.Kind.Zero) sessions.alerts.countdown()
            if (cue.kind != TimerCue.Kind.Ending) sessions.alerts.restFinished()
        }
        cued = cue?.id
    }

    fun addSet() {
        val e = ui?.session?.currentExercise ?: return
        val current = e.pendingSet == null
        apply(keepFields = !current, then = { if (current) edit { it.copy(focusFields = true) } }) { sessions.addSet(it, it.current) }
    }

    fun openSet(exercise: Int, set: Int) {
        val s = ui?.session ?: return
        val v = s.exercises[exercise].sets[set]
        edit { it.copy(overlay = SessionOverlay.EditSet(exercise, set, v.loadKg?.let(::plain) ?: "", shownCount(s.exercises[exercise], v))) }
    }

    fun editSetFields(load: String, reps: String) = edit { u ->
        val o = u.overlay as? SessionOverlay.EditSet ?: return@edit u
        u.copy(overlay = o.copy(load = load.filter { c -> c.isDigit() || c == ',' || c == '.' }.take(6), reps = typedCount(u.session.exercises[o.exercise], reps)))
    }

    /** Saves the correction of a logged set (volume and records recalculated). */
    fun saveSet() {
        val u = ui ?: return
        val o = u.overlay as? SessionOverlay.EditSet ?: return
        val e = u.session.exercises[o.exercise]
        if (refusesTime(e, o.reps) || !accepted(e, o.load, o.reps)) return
        val reps = countOf(e, o.reps)
        apply { s ->
            val set = s.exercises[o.exercise].sets[o.set]
            val load = parse(o.load, kept = set.loadKg)
            if (set.done) sessions.correct(s, o.exercise, o.set, reps, load)
            else sessions.edit(s, o.exercise, o.set, reps, load)
        }
    }

    /** "Remover série": the last set still to do goes, without confirmation, with "Desfazer" (RF-SAU-EXECUCAO-003 C02). */
    fun removeSet() {
        val s = ui?.takeIf { !it.preview }?.session ?: return
        val e = s.currentExercise ?: return
        val set = e.removableSet ?: return
        apply(keepFields = set != e.pendingSet) { sessions.removeSet(it, s.current, set) }
        _effects.trySend(SessionEffect.Removed(set + 1, e.item.id, e.sets[set], e.setsChanged))
    }

    fun undo(removed: SessionEffect.Removed) = apply { sessions.restoreSet(it, removed.itemId, removed.set, removed.setsChanged) }

    /** "Usar" of the load suggestion: the sets still to do take the load, and the person goes on changing it (C05). */
    fun useSuggestion() {
        val load = ui?.suggestion?.loadKg ?: return
        // Only the load is the suggested one: the repetitions typed stay.
        typed.entries.filter { it.key.first == ui?.session?.currentExercise?.item?.id }.forEach { it.setValue(it.value.copy(load = null)) }
        apply { sessions.applyLoad(it, it.current, load) }
    }

    // ------------------------------------------------------------------------------------------------ rest

    fun plus15() = apply(keepFields = true) { sessions.adjustRest(it, 15) }
    fun minus15() = apply(keepFields = true) { sessions.adjustRest(it, -15) }
    fun skipRest() = apply(keepFields = true) { sessions.skipRest(it) }
    fun toggleRest() = apply(keepFields = true) { sessions.toggleRest(it) }
    /** "Usar 1:15 sempre": the next sets of the exercise rest as this one (RF-SAU-EXECUCAO-004 C10). */
    fun keepRest() = apply(keepFields = true) { sessions.keepRest(it) }
    /** The clock of the workout: pauses or resumes it, with the rest (RF-SAU-EXECUCAO-011). */
    fun toggleWorkout() = apply(keepFields = true) { sessions.toggleWorkout(it) }

    fun openRest() = openSheet { SessionOverlay.Rest }
    fun changeRest(delta: Int) = onSheet(overlay = SessionOverlay.Rest) { s, exercise ->
        s.exercises.getOrNull(exercise)?.let { sessions.setExerciseRest(s, exercise, it.item.restSeconds + delta) } ?: s
    }

    /** "Som do fim do descanso": the vibration goes on (RN-SAU-EXECUCAO-013). */
    fun toggleSound() {
        val on = !(ui ?: return).sound
        sessions.alerts.setSound(on)
        edit { it.copy(sound = on) }
    }

    /** Advances the clock of the screen; plays the 3 pulses at 3 s and shows "Descanso acabou" at zero. */
    fun tick() {
        val u = ui ?: return
        // A paused rest makes no sound and gives no notice (RN-SAU-EXECUCAO-014).
        val rest = u.session.rest?.takeIf { it.paused == null }
        val now = sessions.clock.instant()
        val timer = u.session.timer
        signal(timer?.let { SetTimers.cue(it, now) })
        // Out of the app the notification logs it, and says so.
        if (inFront && timer != null && SetTimers.read(timer, now).finished != null) {
            // Zero: the set is logged by itself and the rest starts (C02); after the last set, the summary.
            val done = TimeUp(timer.set + 1, u.session.exercises[timer.exercise].item.name)
            return apply(keepOverlay = true, then = {
                edit { x -> x.copy(timeUp = done) }
                // With a sheet open, what is being written there comes first: the summary opens when it closes.
                if (it.allDone) if (ui?.overlay == null) openSummary() else summaryDue = true
            }) { sessions.tick(it) }
        }
        if (rest != null && rest.remainingSeconds(now) in 1..3 && countdownFor != rest.endsAt) {
            countdownFor = rest.endsAt
            sessions.alerts.countdown()
        }
        if (rest != null && rest.remainingSeconds(now) == 0) {
            if (finishedFor != rest.endsAt) {
                finishedFor = rest.endsAt
                sessions.alerts.restFinished()
            }
            apply(keepOverlay = true, keepFields = true) { sessions.tick(it) }
        } else edit { it.copy(now = now) }
    }

    /** The 1 s ticker of the two clocks; tests and captures drive [tick] themselves. */
    var tickerEnabled = true

    /** Outside the screen only the rest needs the count: the clock of the workout is read when the person comes back. */
    private val ticking: Boolean get() = ui?.let { !it.preview && !it.session.paused && (inFront || it.session.rest != null) } == true

    /** Often enough for the digits of a set's clock to follow the time closely. */
    private val tickMs: Long get() = if (ui?.session?.timer?.let { it.paused == null } == true) CLOCK_TICK_MS else TICK_MS

    private fun syncTicker() {
        if (tickerEnabled && ticking && ticker?.isActive != true) {
            ticker = viewModelScope.launch {
                while (isActive && ticking) {
                    delay(tickMs)
                    if (ticking) tick()
                }
            }
        }
    }

    // ------------------------------------------------------------------------------------- moving around

    /** A segment of the bar; the one after the last exercise is the summary. */
    fun goTo(exercise: Int) {
        val u = ui ?: return
        val s = u.session
        when {
            exercise == s.exercises.size -> openSummary()
            exercise !in s.exercises.indices -> Unit
            u.preview -> {
                edit { it.copy(context = it.context.copy(session = s.copy(current = exercise))) }
                readHistories()
            }
            else -> apply { sessions.goTo(it, exercise) }
        }
    }

    /** "Exercício anterior", "Próximo exercício" and the swipe (RF-SAU-EXECUCAO-005 C05). */
    fun previousExercise() { ui?.session?.let { if (it.current > 0) goTo(it.current - 1) } }
    fun nextExercise() { ui?.session?.let { if (it.exercises.isNotEmpty()) goTo(it.current + 1) } }

    /** The main action when the exercise on screen has nothing left: the next one with a set to do. */
    fun goToPending() {
        val s = ui?.session ?: return
        val pending = s.exercises.indices.filter { s.exercises[it].pendingSet != null }
        (pending.firstOrNull { it > s.current } ?: pending.firstOrNull())?.let(::goTo)
    }

    /** The name of the exercise: its detail, over the session, which goes on (RF-SAU-EXECUCAO-005 C08). */
    fun openDetail() {
        val s = ui?.session ?: return
        val e = s.currentExercise ?: return
        _effects.trySend(SessionEffect.Navigate(MfpRoute.ExerciseDetail(e.item.exerciseId, s.memberId)))
    }

    /** Opens a sheet about the exercise on screen; from "Mais ações", about the one its menu was opened for. */
    private fun openSheet(sheet: (SessionScreenUi) -> SessionOverlay) = edit { u ->
        val over = if (u.overlay == null) u.copy(sheetItemId = u.session.currentExercise?.item?.id) else u
        over.copy(overlay = sheet(over))
    }

    /** A change made in a sheet: to the exercise it was opened for, whichever is on screen now. */
    private fun onSheet(overlay: SessionOverlay? = null, change: suspend (WorkoutSession, Int) -> WorkoutSession) {
        val exercise = ui?.sheetIndex ?: return
        apply(overlay = overlay, keepFields = true) { change(it, exercise) }
    }

    /** The last set ended with a sheet open: the summary waits for it (RF-SAU-EXECUCAO-016 C02). */
    private var summaryDue = false

    private fun summaryAfterSheet() {
        val u = ui ?: return
        if (!summaryDue || u.overlay != null) return
        summaryDue = false
        if (u.session.allDone) openSummary()
    }

    fun openMenu() = openSheet { SessionOverlay.Menu }
    fun close() {
        edit { it.copy(overlay = null) }
        summaryAfterSheet()
    }

    fun openHistory() {
        val u = ui ?: return
        val e = u.sheetExercise ?: return
        viewModelScope.launch {
            val list = sessions.history(u.session.memberId, e.item.exerciseId).filter { it.sessionId != u.session.id }
            edit { it.copy(overlay = SessionOverlay.History(list), sheetItemId = e.item.id) }
        }
    }

    fun fullHistory() {
        val u = ui ?: return
        val e = u.sheetExercise ?: return
        // Not close(): a summary that is due would take the place of the history. It opens when the person comes back.
        edit { it.copy(overlay = null) }
        _effects.trySend(SessionEffect.Navigate(MfpRoute.ExerciseHistory(e.item.exerciseId, u.session.memberId)))
    }

    fun skipExercise() {
        val s = ui?.takeIf { !it.preview }?.session ?: return
        // A finished exercise has nothing to skip: only the next one opens.
        if (s.currentExercise?.finished == true) return nextExercise()
        apply(then = { if (it.allDone) openSummary() }) { sessions.skip(it, s.current) }
    }

    fun toggleSuperset() = onSheet { s, exercise -> sessions.toggleSuperset(s, exercise) }

    fun openPicker(swap: Boolean) {
        val u = ui ?: return
        openSheet { SessionOverlay.Picker(swap) }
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
        val at = u.sheetIndex
        if (o.swap && at in u.session.exercises.indices) apply { forgetTyped(it.exercises[at].item.id); sessions.swap(it, at, exercise) }
        else apply { s -> sessions.addAfter(s, at, exercise); sessions.session(s.id) ?: s }
    }

    fun openNote() = openSheet { SessionOverlay.Note(it.sheetExercise?.note.orEmpty()) }
    fun editNote(text: String) = edit { u -> u.copy(overlay = SessionOverlay.Note(text.take(500))) }
    fun saveNote() {
        val o = ui?.overlay as? SessionOverlay.Note ?: return
        onSheet { s, exercise -> sessions.exerciseNote(s, exercise, o.text) }
    }

    /** "Concluir treino", the last page and "Concluir com o que foi registrado": the summary, over the session as it is. */
    fun openSummary() {
        if (ui?.preview != false) return
        viewModelScope.launch {
            changes.withLock {
                val next = sessions.reachSummary(ui?.session ?: return@launch)
                edit { it.copy(context = it.context.copy(session = next), overlay = null) }
                _effects.send(SessionEffect.Replace(MfpRoute.WorkoutSummary(next.id)))
            }
        }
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
        const val CLOCK_TICK_MS = 250L

        /**
         * A load typed in the unit of whoever uses the app, kept in kg with two decimals (RF-SAU-EXECUCAO-002 C11,
         * RN-SAU-EXECUCAO-016): 135 (lb) → 61,23.
         */
        fun parse(text: String): Double? = text.replace(',', '.').toDoubleOrNull()?.let { storedLoad(it) }

        /**
         * The load of a field that opened with [kept]: with the text as it came, the load stays the one stored. Reading it
         * back from lb would turn 14 kg into 14,02 and give a false record.
         */
        fun parse(text: String, kept: Double?): Double? = if (kept != null && text == plain(kept)) kept else parse(text)

        /**
         * The number of a set as its field shows it: repetitions, or the time as RN-SAU-EXECUCAO-017 writes it.
         */
        fun shownCount(e: SessionExercise, set: SessionSet): String =
            if (e.isTime(set)) set.durationSeconds?.let(::fieldTime).orEmpty() else set.reps?.toString().orEmpty()

        /** What the field takes: digits, and in a time the colon and the unit. */
        fun typedCount(e: SessionExercise?, text: String, time: Boolean = e?.timed == true): String =
            if (time) text.filter { it.isDigit() || it in ": s" }.take(8) else text.filter(Char::isDigit).take(4)

        /** The number typed: the seconds of a time ("45", "1:30"), or the repetitions. */
        fun countOf(e: SessionExercise, text: String, time: Boolean = e.timed): Int? = if (time) SetTimers.parse(text) else text.toIntOrNull()

        /** What the service takes in a set (FinishWorkoutSession): outside it, saving would refuse the whole workout. */
        fun accepted(e: SessionExercise, load: String, reps: String, time: Boolean = e.timed): Boolean {
            val count = countOf(e, reps, time)
            val kg = if (e.weighted) parse(load) else null
            return (count == null || time || count in 1..200) && (kg == null || kg in 0.0..999.0)
        }

        /** 14, 12.5, or 135 for 61,23 kg in lb (the field text; the screen shows it in the app locale). */
        fun plain(kg: Double): String = shownLoad(kg).let { v -> if (v % 1.0 == 0.0) v.toLong().toString() else v.toString() }
    }
}
