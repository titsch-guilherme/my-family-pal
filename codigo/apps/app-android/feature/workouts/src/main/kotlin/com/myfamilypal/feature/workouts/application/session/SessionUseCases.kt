package com.myfamilypal.feature.workouts.application.session

import com.myfamilypal.core.common.IdGenerator
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.workouts.domain.ActiveSessionInfo
import com.myfamilypal.feature.workouts.domain.ActiveSessionProbe
import com.myfamilypal.feature.workouts.domain.Exercise
import com.myfamilypal.feature.workouts.domain.ExerciseCatalog
import com.myfamilypal.feature.workouts.domain.ExerciseRepository
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.HealthMember
import com.myfamilypal.feature.workouts.domain.HealthMembers
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.Plans
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.WorkoutExercise
import com.myfamilypal.feature.workouts.domain.WorkoutRepository
import com.myfamilypal.feature.workouts.domain.Workouts
import com.myfamilypal.feature.workouts.domain.session.CompletedSession
import com.myfamilypal.feature.workouts.domain.session.LoadChange
import com.myfamilypal.feature.workouts.domain.session.LoadSuggestion
import com.myfamilypal.feature.workouts.domain.session.RestAlerts
import com.myfamilypal.feature.workouts.domain.session.SaveOptions
import com.myfamilypal.feature.workouts.domain.session.RestState
import com.myfamilypal.feature.workouts.domain.session.SessionArchive
import com.myfamilypal.feature.workouts.domain.session.SessionDrafts
import com.myfamilypal.feature.workouts.domain.session.SessionMember
import com.myfamilypal.feature.workouts.domain.session.SessionPause
import com.myfamilypal.feature.workouts.domain.session.SessionRecord
import com.myfamilypal.feature.workouts.domain.session.SessionRest
import com.myfamilypal.feature.workouts.domain.session.SessionRules
import com.myfamilypal.feature.workouts.domain.session.SessionSet
import com.myfamilypal.feature.workouts.domain.session.SetTimers
import com.myfamilypal.feature.workouts.domain.session.TimerCue
import com.myfamilypal.feature.workouts.domain.session.TimerPhase
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import java.time.Clock
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId
import java.time.temporal.ChronoUnit
import java.util.concurrent.ConcurrentHashMap
import kotlinx.coroutines.NonCancellable
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.channels.BufferOverflow
import kotlinx.coroutines.withContext

/** Starting a session: it began, or the member already has one open (RN-SAU-EXECUCAO-001: one at a time). */
sealed interface StartResult {
    data class Started(val session: WorkoutSession) : StartResult
    data class AlreadyOpen(val open: WorkoutSession) : StartResult
}

/** The session as the screen needs it: the member it belongs to and who is logging (RN-SAU-EXECUCAO-011). */
data class SessionContext(val session: WorkoutSession, val member: HealthMember, val loggedBy: HealthMember, val guardian: Boolean)

/** After saving: whether it went to the service and the next day of the plan ("Próximo: Dia 3, Pernas 1"). */
data class SavedOutcome(
    val synced: Boolean,
    val nextDay: Int?,
    val nextWorkout: String?,
    /** An option was checked, but the workout changed after the session started: it stayed as it was (RF-SAU-EXECUCAO-008 C07). */
    val workoutChanged: Boolean = false,
)

/** What the summary may take to the workout: [open] is false in a free workout and when the workout changed after the session started. */
data class WorkoutOffer(val open: Boolean, val loadsDiffer: Boolean) {
    companion object {
        val Nothing = WorkoutOffer(open = false, loadsDiffer = false)
    }
}

/** The day the plan stays on when the session is discarded ("o plano continua no Dia 2"). */
data class PlanPosition(val day: Int?, val workoutName: String?)

/**
 * The guided session (RF-SAU-EXECUCAO-001 to -010 and RF-SAU-TREINO-007): start, log, rest, changes on the spot, summary,
 * save and discard. Every change is kept as a draft on the device (RN-SAU-EXECUCAO-010).
 */
class SessionUseCases(
    private val workouts: WorkoutRepository,
    private val exercises: ExerciseRepository,
    private val members: HealthMembers,
    private val drafts: SessionDrafts,
    private val archive: SessionArchive,
    val alerts: RestAlerts,
    val clock: Clock,
    private val ids: IdGenerator,
) : ActiveSessionProbe {
    /** The exercise histories read for the open sessions: session and exercise. */
    private val histories = ConcurrentHashMap<Pair<String, String>, List<ExerciseSession>>()

    /** Sessions saved or discarded here: nothing puts them back. */
    private val ended: MutableSet<String> = ConcurrentHashMap.newKeySet()

    private val _changes = MutableStateFlow(0)

    /** Moves on every time a session on the device starts, changes or ends: whoever shows it reads it again. */
    val changes: StateFlow<Int> = _changes.asStateFlow()

    private val _sent = MutableSharedFlow<String>(extraBufferCapacity = 16)

    /** The finished workouts that waited on the device and just went to the service, by id. */
    val sent: SharedFlow<String> = _sent.asSharedFlow()

    /** The rests whose last seconds and end were already announced here, by when they end. */
    private var countdownOf: Instant? = null
    private var endOf: Instant? = null

    /**
     * The 3 pulses of the last seconds of the rest and the warning at its end, once each: the workout screen and the panel of
     * the assistant may both be following it (RN-SAU-EXECUCAO-013).
     */
    fun soundRest(rest: RestState) {
        val left = rest.takeIf { it.paused == null }?.remainingSeconds(now()) ?: return
        if (left in 1..3 && countdownOf != rest.endsAt) {
            countdownOf = rest.endsAt
            alerts.countdown()
        }
        if (left == 0 && endOf != rest.endsAt) {
            endOf = rest.endsAt
            alerts.restFinished()
        }
    }

    /** The records of the workout, for the summary of the conversation (RF-IA-TREINO-007). */
    fun records(s: WorkoutSession): List<SessionRecord> = SessionRules.records(s) { knownHistory(s, it).orEmpty() }

    /** The session ended or another account signed in: nothing read for the previous one stays in memory (DIV-2090). */
    fun signedOut() {
        histories.clear()
        members.signedOut()
    }

    /**
     * The sessions changed on the device, by id: an action of the notification with the app in front changes the session
     * under the screen, which reads it again. Only the id: the session is of whoever is signed in.
     */
    val kept: SharedFlow<String> get() = _kept
    private val _kept = MutableSharedFlow<String>(extraBufferCapacity = 16, onBufferOverflow = BufferOverflow.DROP_OLDEST)

    private fun now() = clock.instant()
    private fun today() = LocalDate.now(clock)

    /**
     * Starts the workout [workoutId] (or a free one when null) for [memberId] (RN-SAU-EXECUCAO-001): the next day of the
     * plan or any other workout. With a session already open, nothing starts. The history is not waited for: each
     * exercise receives it with [withHistory].
     */
    suspend fun start(memberId: String, workoutId: String?, sessionId: String = ids.newId()): MfpResult<StartResult> {
        drafts.get(memberId)?.let { return MfpResult.Success(StartResult.AlreadyOpen(it)) }
        val viewer = when (val v = members.viewer()) {
            is MfpResult.Success -> v.value
            is MfpResult.Failure -> return v
        }
        val workout: Workout? = workoutId?.let { id ->
            when (val w = workouts.get(id)) {
                is MfpResult.Success -> w.value
                is MfpResult.Failure -> return w
            }
        }
        val session = SessionRules.start(
            id = sessionId, memberId = memberId, loggedBy = viewer.memberId, workoutId = workout?.id,
            workoutName = workout?.name.orEmpty(), exercises = workout?.exercises.orEmpty(), history = emptyMap(), now = now(),
            member = viewer.member(memberId)?.let { SessionMember(it.name, it.tone, it.dependent) },
            workoutVersion = workout?.version,
        )
        drafts.put(session)
        _changes.update { it + 1 }
        return MfpResult.Success(StartResult.Started(session))
    }

    /**
     * The workout before it starts (RF-SAU-EXECUCAO-001 C05): its sets and targets, with nothing kept on the device. The
     * last loads come with [withPreviewHistory].
     */
    suspend fun preview(memberId: String, workoutId: String, exercise: Int): MfpResult<WorkoutSession> {
        val viewer = when (val v = members.viewer()) {
            is MfpResult.Success -> v.value
            is MfpResult.Failure -> return v
        }
        val workout = when (val w = workouts.get(workoutId)) {
            is MfpResult.Success -> w.value
            is MfpResult.Failure -> return w
        }
        val session = SessionRules.start("preview-$workoutId", memberId, viewer.memberId, workout.id, workout.name, workout.exercises, emptyMap(), now())
        return MfpResult.Success(session.copy(current = exercise.coerceIn(0, maxOf(0, workout.exercises.lastIndex))))
    }

    suspend fun withPreviewHistory(s: WorkoutSession, exerciseId: String): WorkoutSession =
        histories[s.id to exerciseId]?.let { SessionRules.withHistory(s, exerciseId, it) } ?: s

    /** "Descartar e começar outra" (RN-SAU-EXECUCAO-001). */
    suspend fun discardAndStart(memberId: String, workoutId: String?): MfpResult<StartResult> {
        drafts.get(memberId)?.let { discard(it.id) }
        return start(memberId, workoutId)
    }

    suspend fun open(memberId: String): WorkoutSession? = drafts.get(memberId)

    /** The session on the device, the person's own first, when [viewerId] is not known: enough to go on (RN-SAU-EXECUCAO-010). */
    suspend fun openOnDevice(): WorkoutSession? = drafts.onDevice()

    /** The member who is looking (the session of "Iniciar treino" without a member is theirs). */
    suspend fun viewerId(): String? = (members.viewer() as? MfpResult.Success)?.value?.memberId

    suspend fun session(sessionId: String): WorkoutSession? = drafts.byId(sessionId)

    suspend fun context(session: WorkoutSession): MfpResult<SessionContext> {
        val viewer = when (val v = members.viewer()) {
            is MfpResult.Success -> v.value
            // Without network after a restart the family is not known: the session opens with what was kept with it.
            is MfpResult.Failure -> return contextOnDevice(session)?.let { MfpResult.Success(it) } ?: v
        }
        val member = viewer.member(session.memberId) ?: return MfpResult.Failure(MfpError.NotFound())
        val by = viewer.member(session.loggedBy) ?: viewer.self
        return MfpResult.Success(SessionContext(session, member, by, guardian = member.dependent && member.id != viewer.memberId))
    }

    /** Whoever is signed in logged the session (signing out erases it); null for another member in a draft of an older build. */
    private fun contextOnDevice(s: WorkoutSession): SessionContext? {
        val known = s.member
        if (known == null && s.memberId != s.loggedBy) return null
        val member = HealthMember(s.memberId, known?.name.orEmpty(), known?.tone ?: 1, known?.dependent ?: false)
        val by = if (s.memberId == s.loggedBy) member else HealthMember(s.loggedBy, "", tone = 1, dependent = false)
        return SessionContext(s, member, by, guardian = member.dependent && by.id != member.id)
    }

    /** No activity for 6 hours: ask to finish or discard (RN-SAU-EXECUCAO-010). */
    fun idle(session: WorkoutSession): Boolean = SessionRules.idle(session, now())

    suspend fun history(memberId: String, exerciseId: String): List<ExerciseSession> =
        (exercises.history(memberId, exerciseId) as? MfpResult.Success)?.value.orEmpty()

    /** Applies a change and keeps the draft (every set is saved on the device, RN-SAU-EXECUCAO-010). */
    suspend fun update(session: WorkoutSession, change: suspend (WorkoutSession) -> WorkoutSession): WorkoutSession {
        val next = change(session)
        // A tick or a notification action that arrives after the session was saved or discarded does not reopen it.
        if (session.id in ended) return next
        drafts.put(next)
        _changes.update { it + 1 }
        _kept.tryEmit(next.id)
        when {
            next.timer != session.timer && next.rest == null -> alerts.timerChanged(next)
            next.paused != session.paused -> alerts.paused(next)
            next.rest != null && (next.rest != session.rest || next.timer != session.timer) -> alerts.restStarted(next, next.rest)
            next.rest == null && session.rest != null -> alerts.restCleared()
        }
        val now = now()
        if (!endings(next, now).containsAll(endings(session, now))) alerts.silence()
        return next
    }

    /** What is in its last 3 s, with the sound playing. What got to zero by itself is not here: its sound goes to the end. */
    private fun endings(s: WorkoutSession, now: Instant): Set<Any> = buildSet {
        s.rest?.takeIf { it.paused == null && it.remainingSeconds(now) in 1..3 }?.let { add(it.endsAt) }
        s.timer?.let { timer -> SetTimers.cue(timer, now)?.takeIf { it.kind == TimerCue.Kind.Ending }?.let { add(timer.exercise to it.id) } }
    }

    suspend fun log(s: WorkoutSession, exercise: Int, set: Int) =
        update(s) { SessionRules.log(it, exercise, set, now(), knownHistory(s, exercise)) }

    suspend fun edit(s: WorkoutSession, exercise: Int, set: Int, reps: Int?, loadKg: Double?) =
        update(s) { SessionRules.edit(it, exercise, set, reps, loadKg, now()) }

    suspend fun correct(s: WorkoutSession, exercise: Int, set: Int, reps: Int?, loadKg: Double?) =
        update(s) { SessionRules.correct(it, exercise, set, reps, loadKg, now(), knownHistory(s, exercise)) }

    /** A correction made in the summary (RF-SAU-EXECUCAO-007 C06): the workout was over, so its duration stays. */
    suspend fun correctInSummary(s: WorkoutSession, exercise: Int, set: Int, reps: Int?, loadKg: Double?) =
        update(s) { SessionRules.correct(it, exercise, set, reps, loadKg, it.lastActivityAt, knownHistory(s, exercise)) }

    /**
     * Raise, keep or lower the load, from the sessions already read (RF-SAU-EXECUCAO-012): before the first set of the
     * exercise, and none for a dependent (RN-SAU-EXECUCAO-015) or without load.
     */
    fun loadSuggestion(s: WorkoutSession, exercise: Int, dependent: Boolean, inPounds: Boolean = false): LoadSuggestion? {
        val e = s.exercises.getOrNull(exercise) ?: return null
        if (dependent || e.skipped || e.doneSets > 0 || e.item.logType != LogType.WeightReps) return null
        val found = LoadSuggestion.of(knownHistory(s, exercise).orEmpty(), e.sets.map { it.reps }, e.item.equipment, inPounds) ?: return null
        // With the suggested load already in every set there is nothing to raise or lower.
        return found.takeIf { it.change == LoadChange.Keep || e.sets.any { set -> set.loadKg != it.loadKg } }
    }

    /**
     * What the summary offers to take to the workout (RN-SAU-EXECUCAO-006): the loads count when one done today is not the
     * target of the workout. Everything when the workout cannot be read: the person decides, and the service refuses a stale one.
     */
    suspend fun offer(s: WorkoutSession): WorkoutOffer {
        if (s.workoutId == null) return WorkoutOffer.Nothing
        val workout = (workouts.get(s.workoutId) as? MfpResult.Success)?.value ?: return WorkoutOffer(open = true, loadsDiffer = true)
        // An edit made during the session is not undone by it (RN-SAU-EXECUCAO-006).
        if (SessionRules.editedSince(workout, s.workoutVersion, s.startedAt)) return WorkoutOffer.Nothing
        return WorkoutOffer(open = true, loadsDiffer = loadsDiffer(s, workout.exercises))
    }

    private fun loadsDiffer(s: WorkoutSession, workout: List<WorkoutExercise>): Boolean =
        s.exercises.any { e ->
            val target = workout.firstOrNull { it.exerciseId == e.item.exerciseId }
            e.sets.withIndex().any { (i, set) -> set.done && set.loadKg != null && set.loadKg != target?.sets?.getOrNull(i)?.loadKg }
        }

    /** The history already read for the exercise, null when it was not: logging never waits for the network (the records follow it). */
    private fun knownHistory(s: WorkoutSession, exercise: Int): List<ExerciseSession>? =
        histories[s.id to s.exercises[exercise].item.exerciseId]

    /** The exercises of the session whose history was not read yet, the one on screen first. */
    fun withoutHistory(s: WorkoutSession): List<String> =
        (listOfNotNull(s.currentExercise) + s.exercises).map { it.item.exerciseId }.distinct().filter { !histories.containsKey(s.id to it) }

    /** Reads the history of an exercise for the session; false when it could not be read (tried again later). */
    suspend fun readHistory(s: WorkoutSession, exerciseId: String): Boolean {
        val read = (exercises.history(s.memberId, exerciseId) as? MfpResult.Success)?.value ?: return false
        histories[s.id to exerciseId] = read.filter { it.sessionId != s.id }
        return true
    }

    /** The suggested values, the last note and the records that the history read brings to the session. */
    suspend fun withHistory(s: WorkoutSession, exerciseId: String): WorkoutSession {
        val known = histories[s.id to exerciseId] ?: return s
        return update(s) { SessionRules.withHistory(it, exerciseId, known) }
    }

    /** The exercises of the session's workout as they are now; null for a free one or when they cannot be read. */
    suspend fun workoutExercises(s: WorkoutSession): List<WorkoutExercise>? =
        s.workoutId?.let { (workouts.get(it) as? MfpResult.Success)?.value?.exercises }

    /** The supersets made or undone in the workout while the session is open (DEC-524). */
    suspend fun withSupersets(s: WorkoutSession, workout: List<WorkoutExercise>): WorkoutSession {
        val next = SessionRules.withWorkoutSupersets(s, workout)
        return if (next === s) s else update(s) { next }
    }

    suspend fun addSet(s: WorkoutSession, exercise: Int) = update(s) { SessionRules.addSet(it, exercise, now()) }
    suspend fun removeSet(s: WorkoutSession, exercise: Int, set: Int) = update(s) { SessionRules.removeSet(it, exercise, set, now()) }
    suspend fun restoreSet(s: WorkoutSession, itemId: String, set: SessionSet, setsChanged: Boolean) = update(s) { SessionRules.restoreSet(it, itemId, set, setsChanged, now()) }
    suspend fun applyLoad(s: WorkoutSession, exercise: Int, loadKg: Double) = update(s) { SessionRules.applyLoad(it, exercise, loadKg, now()) }
    suspend fun adjustRest(s: WorkoutSession, delta: Int) = update(s) { SessionRest.adjust(it, delta, now()) }
    suspend fun keepRest(s: WorkoutSession) = update(s) { SessionRest.keep(it, now()) }
    suspend fun setExerciseRest(s: WorkoutSession, exercise: Int, seconds: Int) = update(s) { SessionRest.setExerciseRest(it, exercise, seconds, now()) }
    /** Pauses or resumes the workout, with its rest (RF-SAU-EXECUCAO-011). */
    suspend fun toggleWorkout(s: WorkoutSession) = update(s) { if (it.paused) SessionPause.resume(it, now()) else SessionPause.pause(it, now()) }
    /** "Pausar" and "Retomar" of the rest panel (RF-SAU-EXECUCAO-004 C09). */
    suspend fun toggleRest(s: WorkoutSession) = update(s) { SessionPause.toggleRest(it, now()) }
    /** Makes or undoes the superset of the exercise, for this session (RF-SAU-EXECUCAO-005 C07). */
    suspend fun toggleSuperset(s: WorkoutSession, exercise: Int) = update(s) {
        if (SessionRules.inSuperset(it, exercise)) SessionRules.unlinkSuperset(it, exercise, now()) else SessionRules.linkSuperset(it, exercise, now())
    }
    suspend fun reachSummary(s: WorkoutSession) = update(s) { SessionRules.reachSummary(it, now()) }
    suspend fun skipRest(s: WorkoutSession) = update(s) { SessionRules.skipRest(it, now()) }
    /** What ended by itself: a countdown that got to zero logs its set, from the moment it did, and a rest gives way to its end. */
    suspend fun tick(s: WorkoutSession) = update(s) {
        val end = it.timer?.let { timer -> SetTimers.read(timer, now()).finished }
        SessionRules.tick(if (end == null) it else logTimer(it, end.seconds, end.at), now())
    }

    /**
     * The session as the device keeps it, for the summary opened with the clock of a set running: the notification may
     * have logged the set, and a countdown that got to zero logs it here. No rest starts, and the workout lasts until
     * the end of that set. The set that ended less than [grace] ago is left to the notification, which logs it and says so.
     */
    suspend fun followInSummary(s: WorkoutSession, grace: Duration = Duration.ZERO): WorkoutSession {
        val kept = drafts.byId(s.id) ?: return s
        val end = kept.timer?.let { SetTimers.read(it, now()).finished }?.takeIf { !it.at.plus(grace).isAfter(now()) }
        if (end == null && kept.rest == null && kept.restDone == null) return kept
        return update(kept) {
            val logged = if (end == null) it else logTimer(it, end.seconds, end.at).copy(lastActivityAt = maxOf(it.lastActivityAt, end.at))
            logged.copy(rest = null, restDone = null)
        }
    }

    private fun logTimer(s: WorkoutSession, seconds: Int, at: Instant): WorkoutSession =
        s.timer?.let { SessionRules.logTimer(s, seconds, now(), knownHistory(s, it.exercise), at) } ?: s

    /** Starts the clock of the set to do of the exercise (RF-SAU-EXECUCAO-016), with the target typed or the set's. */
    suspend fun startTimer(s: WorkoutSession, exercise: Int, targetSeconds: Int?) = update(s) { SetTimers.start(it, exercise, targetSeconds, now()) }

    /** The main action while the clock runs: "Começar agora", "Trocar agora", "Parar e registrar" or "Concluir série". */
    suspend fun nextOfTimer(s: WorkoutSession) = update(s) {
        val reading = SetTimers.read(it.timer ?: return@update it, now())
        when {
            reading.finished != null -> logTimer(it, reading.finished.seconds, reading.finished.at)
            reading.phase != TimerPhase.Run -> SetTimers.skipPrepare(it, now())
            reading.onFirstSide -> SetTimers.endFirstSide(it, now())
            else -> logTimer(it, reading.secondsToLog, now())
        }
    }

    /** "Pausar" and "Retomar" of the clock of the set: the workout's goes on (C07). */
    suspend fun toggleTimer(s: WorkoutSession) = update(s) { SetTimers.toggle(it, now()) }
    suspend fun cancelTimer(s: WorkoutSession) = update(s) { SetTimers.cancel(it, now()) }
    suspend fun goTo(s: WorkoutSession, exercise: Int) = update(s) { SessionRules.goTo(it, exercise, now()) }
    suspend fun skip(s: WorkoutSession, exercise: Int) = update(s) { SessionRules.skip(it, exercise, now()) }
    suspend fun unskip(s: WorkoutSession, itemId: String) = update(s) { SessionRules.unskip(it, itemId, now()) }

    /** A set said in the conversation with the assistant, and its "Desfazer" (RF-IA-TREINO-003). */
    suspend fun logSaid(s: WorkoutSession, exercise: Int, set: Int, said: SessionSet) = update(s) { SessionRules.logSaid(it, exercise, set, said, now(), knownHistory(s, exercise)) }
    suspend fun undoSaid(s: WorkoutSession, itemId: String, set: Int, before: SessionSet?) = update(s) { session ->
        val known = session.exercises.indexOfFirst { it.item.id == itemId }.takeIf { it >= 0 }?.let { knownHistory(session, it) }
        SessionRules.undoSaid(session, itemId, set, before, now(), known)
    }
    suspend fun exerciseNote(s: WorkoutSession, exercise: Int, note: String) = update(s) { SessionRules.exerciseNote(it, exercise, note, now()) }
    suspend fun sessionNote(s: WorkoutSession, note: String) = update(s) { SessionRules.sessionNote(it, note) }

    /** "Trocar só hoje" (RN-SAU-EXECUCAO-006): the workout does not change. */
    suspend fun swap(s: WorkoutSession, exercise: Int, replacement: Exercise): WorkoutSession {
        val old = s.exercises[exercise].item
        val item = Workouts.swap(old, replacement)
        return update(s) { SessionRules.swap(it, exercise, item, ids.newId(), histories[s.id to replacement.id].orEmpty(), now()) }
    }

    /** "Adicionar exercício" (after the current one; the first one of a free workout), with 3 sets. */
    suspend fun addAfter(s: WorkoutSession, exercise: Int, added: Exercise): WorkoutExercise {
        val item = Workouts.newSessionExercise(ids.newId(), added)
        update(s) { SessionRules.addAfter(it, exercise, item, histories[s.id to added.id].orEmpty(), now()) }
        return item
    }

    /** Exercises to swap in or add (the library of the family) and the names of muscles and equipment. */
    suspend fun catalog(): ExerciseCatalog? = (exercises.catalog() as? MfpResult.Success)?.value

    /** When the member last used each exercise: the search puts them a little above (ADR-0076). Empty when it cannot be read. */
    suspend fun lastUsed(memberId: String): Map<String, Instant> = (exercises.lastUsed(memberId) as? MfpResult.Success)?.value.orEmpty()

    /**
     * Saves the session (RN-SAU-EXECUCAO-008, RN-SAU-TREINO-006): it is kept with the workout, the date, the duration and
     * who logged; the workout shows "feito hoje" and the plan moves to the next day. The options (RN-SAU-EXECUCAO-006)
     * go in the same FinishWorkoutSession, so the service applies them with the session, once, even after a save
     * offline (cr01 SAU-005). Nothing logged: nothing to save.
     */
    suspend fun save(s: WorkoutSession, options: SaveOptions = SaveOptions()): MfpResult<SavedOutcome> {
        val done: CompletedSession = SessionRules.complete(s, today(), now(), options) ?: return MfpResult.Failure(MfpError.Validation(code = "no_sets"))
        // Once sent, the session closes on the device even if the person leaves the screen before the answer: otherwise the
        // service has the workout and the device still shows it in progress.
        val receipt = when (val r = withContext(NonCancellable) { archive.save(done).also { if (it is MfpResult.Success) close(s.id) } }) {
            is MfpResult.Success -> r.value
            is MfpResult.Failure -> return r
        }
        // "Próximo: Dia 3, Pernas 1": the day after the one done, read from the plan the service moves on by itself.
        val asked = s.workoutId != null && (options.updateWorkout || options.useTodayLoads)
        var nextDay: Int? = null
        var nextName: String? = null
        if (s.workoutId != null) {
            val plan = (workouts.activePlan(s.memberId) as? MfpResult.Success)?.value
            val position = plan?.cycle?.indexOf(s.workoutId)?.takeIf { it >= 0 }
            if (plan != null && position != null) {
                val advanced = plan.copy(lastDonePosition = position)
                Plans.nextPosition(advanced)?.let { p ->
                    nextDay = p + 1
                    nextName = advanced.cycle[p]?.let { (workouts.get(it) as? MfpResult.Success)?.value?.name }
                }
            }
        }
        return MfpResult.Success(SavedOutcome(receipt.synced, nextDay, nextName, workoutChanged = asked && receipt.workoutUpdated == false))
    }

    /** "Descartar" with its simple confirmation (RN-SAU-EXECUCAO-008): nothing is kept and the plan does not move. */
    override suspend fun discard(sessionId: String): MfpResult<Unit> {
        // A save cut short by the app closing left a copy in the queue: discarded, it must not be sent.
        archive.drop(sessionId)
        close(sessionId)
        return MfpResult.Success(Unit)
    }

    /** The session ended (saved or discarded): off the device, with its notifications. */
    private suspend fun close(sessionId: String) {
        ended += sessionId
        drafts.remove(sessionId)
        _changes.update { it + 1 }
        histories.keys.removeAll { it.first == sessionId }
        alerts.sessionEnded()
    }

    /** The day the plan is on (the discard dialog). */
    suspend fun planPosition(memberId: String): PlanPosition {
        val plan = (workouts.activePlan(memberId) as? MfpResult.Success)?.value ?: return PlanPosition(null, null)
        val p = Plans.nextPosition(plan) ?: return PlanPosition(null, null)
        return PlanPosition(p + 1, plan.cycle[p]?.let { (workouts.get(it) as? MfpResult.Success)?.value?.name })
    }

    /**
     * Sends the sessions kept on the device; returns how many went. When the app closed between the service accepting a
     * session and the device closing it, it closes here. A copy older than the open session is not sent: the person went
     * on with it, and the service keeps the first version it receives.
     */
    suspend fun flush(): Int {
        val sent = archive.flush { id, finishedAt ->
            // The queue keeps the end in whole seconds.
            drafts.byId(id)?.let { it.lastActivityAt.truncatedTo(ChronoUnit.SECONDS) > finishedAt } ?: false
        }
        for (id in sent) {
            if (drafts.byId(id) != null) close(id)
            _sent.tryEmit(id)
        }
        return sent.size
    }

    // ActiveSessionProbe: the plan screen asks whether the member has a session open (TreinosPlano · emAndamento).
    override suspend fun active(memberId: String): ActiveSessionInfo? = drafts.get(memberId)?.let { s ->
        ActiveSessionInfo(s.id, s.memberId, s.workoutName, s.exercises.count { it.finished }, s.exercises.size, s.startedAt.atZone(clock.zone ?: ZoneId.systemDefault()).toLocalTime(), s.workoutId)
    }

}
