package com.myfamilypal.app.assistant

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.feature.assistant.domain.RecordKind
import com.myfamilypal.feature.assistant.domain.SaidSet
import com.myfamilypal.feature.assistant.domain.SetUndo
import com.myfamilypal.feature.assistant.domain.ViewTarget
import com.myfamilypal.feature.assistant.domain.Workout
import com.myfamilypal.feature.assistant.domain.WorkoutDone
import com.myfamilypal.feature.assistant.domain.WorkoutOnDevice
import com.myfamilypal.feature.assistant.domain.WorkoutValue
import com.myfamilypal.feature.workouts.application.session.SessionUseCases
import com.myfamilypal.feature.workouts.application.session.StartResult
import com.myfamilypal.feature.workouts.domain.session.LoadSuggestion
import com.myfamilypal.feature.workouts.domain.session.SessionExercise
import com.myfamilypal.feature.workouts.domain.session.SessionPause
import com.myfamilypal.feature.workouts.domain.session.SessionRules
import com.myfamilypal.feature.workouts.domain.session.SessionSet
import com.myfamilypal.feature.workouts.domain.session.SetTimers
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import java.time.Instant
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import com.myfamilypal.feature.workouts.domain.RecordKind as SessionRecordKind

/** What the panel suggests for repetitions never set before. */
private const val USUAL_REPS = 10
private const val MAX_REPS = 200
private const val MAX_LOAD_KG = 999.0

private const val TICK_MS = 1_000L

/** The session of the workout screen, as the panel of the assistant uses it (RF-IA-TREINO, ADR-0065). */
class SessionOnDevice(private val sessions: SessionUseCases) : WorkoutOnDevice {
    private val changing = Mutex()

    override val changes: Flow<Unit> = sessions.changes.map { }
    override val sent: Flow<String> = sessions.sent

    override fun now(): Instant = sessions.clock.instant()

    override suspend fun open(sessionId: String?): Workout? =
        (if (sessionId == null) sessions.openOnDevice() else sessions.session(sessionId))?.let(::shown)

    override suspend fun start(workoutId: String?, memberId: String?, sessionId: String?): Workout? {
        val member = memberId ?: sessions.viewerId() ?: return null
        val started = if (sessionId == null) sessions.start(member, workoutId) else sessions.start(member, workoutId, sessionId)
        return when (val result = (started as? MfpResult.Success)?.value) {
            is StartResult.Started -> shown(result.session)
            is StartResult.AlreadyOpen -> shown(result.open)
            null -> null
        }
    }

    /** Always over the session as it is now. */
    private suspend fun change(sessionId: String, edit: suspend (WorkoutSession) -> Unit) {
        changing.withLock { sessions.session(sessionId)?.let { edit(it) } }
    }

    override suspend fun step(sessionId: String, value: WorkoutValue, direction: Int) = change(sessionId) { s ->
        val e = s.currentExercise ?: return@change
        val set = e.pendingSet ?: return@change
        val now = suggested(e, set)
        val shownReps = now.reps ?: return@change
        val inPounds = UnitsInUse.current.trainingLoad == UnitChoice.Mass.Lb
        val reps = if (value == WorkoutValue.Reps) (shownReps + direction).coerceIn(1, MAX_REPS) else shownReps
        val load = if (value == WorkoutValue.Load) LoadSuggestion.stepLoad(now.loadKg ?: 0.0, e.item.equipment, direction, inPounds).coerceIn(0.0, MAX_LOAD_KG) else now.loadKg
        sessions.edit(s, s.current, set, reps, load)
    }

    override suspend fun log(sessionId: String) = change(sessionId) { s ->
        val e = s.currentExercise ?: return@change
        val set = e.pendingSet ?: return@change
        val now = suggested(e, set)
        // Without a load on the panel none is recorded.
        val filled = if (now.reps == null) s else sessions.edit(s, s.current, set, now.reps, now.loadKg?.takeIf { it > 0 })
        sessions.log(filled, s.current, set)
    }

    override suspend fun skip(sessionId: String) = change(sessionId) { sessions.skip(it, it.current) }
    override suspend fun unskip(sessionId: String, itemId: String) = change(sessionId) { sessions.unskip(it, itemId) }
    override suspend fun goTo(sessionId: String, exercise: Int) = change(sessionId) { sessions.goTo(it, exercise) }
    override suspend fun adjustRest(sessionId: String, seconds: Int) = change(sessionId) { sessions.adjustRest(it, seconds) }
    override suspend fun skipRest(sessionId: String) = change(sessionId) { sessions.skipRest(it) }

    override suspend fun logSaid(sessionId: String, set: SaidSet): SetUndo? = changing.withLock {
        val s = sessions.session(sessionId) ?: return@withLock null
        val e = s.exercises.getOrNull(set.exerciseIndex) ?: return@withLock null
        if (set.setIndex > e.sets.size || SessionRules.replaced(s.exercises, set.exerciseIndex)) return@withLock null
        sessions.logSaid(s, set.exerciseIndex, set.setIndex, SessionSet(set.reps, set.loadKg, set.seconds))
        val before = e.sets.getOrNull(set.setIndex)
        SetUndo(sessionId, e.item.id, set.setIndex, before?.let { Workout.Set(it.reps, it.loadKg, it.durationSeconds, it.done) }).also { undos[it] = before }
    }

    /** What each set said took the place of, whole: when it was done, and whether it was a record. */
    private val undos = mutableMapOf<SetUndo, SessionSet?>()

    override suspend fun undo(undo: SetUndo): Boolean = changing.withLock {
        val s = sessions.session(undo.sessionId) ?: return@withLock false
        if (undo !in undos) return@withLock false
        sessions.undoSaid(s, undo.itemId, undo.setIndex, undos.remove(undo)) != s
    }

    override suspend fun finish(sessionId: String): WorkoutDone? = changing.withLock {
        val s = sessions.session(sessionId) ?: return@withLock null
        val ended = sessions.reachSummary(s)
        val summary = SessionRules.summary(ended, now())
        // Read before it closes, which forgets the history.
        val records = sessions.records(ended)
        val saved = (sessions.save(ended) as? MfpResult.Success)?.value ?: return@withLock null
        WorkoutDone(
            sessionId, ended.workoutName.ifBlank { null }, targetOf(ended), ended.exercises.count { it.doneSets > 0 },
            summary.durationMinutes, summary.volumeKg, summary.doneSets,
            records.map { (name, kind, set) ->
                val shown = when (kind) {
                    SessionRecordKind.Heaviest -> RecordKind.Load
                    SessionRecordKind.MostReps -> RecordKind.Reps
                    else -> RecordKind.OneRepMax
                }
                WorkoutDone.Record(name, shown, set.reps, set.loadKg)
            },
            saved.synced,
        )
    }

    override suspend fun discard(sessionId: String): Boolean = changing.withLock { sessions.discard(sessionId) is MfpResult.Success }

    override suspend fun accompany(sessionId: String) {
        sessions.alerts.appVisible(true)
        try {
            coroutineScope {
                launch { while (true) { follow(sessionId); delay(TICK_MS) } }
                // Without network it stops, and the next change tries again.
                sessions.changes.collectLatest { readHistories(sessionId) }
            }
        } finally {
            sessions.alerts.appVisible(false)
        }
    }

    /** The rest that ends, or a countdown started on the workout screen that logs its set. */
    private suspend fun follow(sessionId: String) = change(sessionId) { s ->
        // One that ended away from the panel gives no late warning.
        s.rest?.takeIf { it.endsAt.plusMillis(2 * TICK_MS).isAfter(now()) }?.let(sessions::soundRest)
        val isRestOver = s.rest?.let { it.paused == null && it.remainingSeconds(now()) == 0 } == true
        val isTimeUp = s.timer?.let { SetTimers.read(it, now()).finished } != null
        if (isRestOver || isTimeUp) sessions.tick(s)
    }

    private suspend fun readHistories(sessionId: String) {
        val s = sessions.session(sessionId) ?: return
        for (exerciseId in sessions.withoutHistory(s)) {
            if (!sessions.readHistory(s, exerciseId)) return
            change(sessionId) { sessions.withHistory(it, exerciseId) }
        }
    }

    private fun shown(s: WorkoutSession): Workout {
        val now = now()
        return Workout(
            sessionId = s.id,
            revision = revisionOf(s),
            name = s.workoutName.ifBlank { null },
            target = targetOf(s),
            exercises = s.exercises.map { e ->
                Workout.Exercise(
                    itemId = e.item.id,
                    exerciseId = e.item.exerciseId,
                    name = e.item.name,
                    hasLoad = e.weighted && !e.timed,
                    hasReps = !e.timed,
                    isSkipped = e.skipped,
                    sets = e.sets.indices.map { suggested(e, it) },
                )
            },
            current = s.current.coerceIn(0, maxOf(0, s.exercises.lastIndex)),
            rest = s.rest?.let { Workout.Rest(it.totalSeconds, it.endsAt, it.paused?.leftMillis) },
            startedAt = s.startedAt,
            elapsedMillis = SessionPause.elapsedMillis(s, now),
            readAt = now,
            isPaused = s.paused,
            isIdle = sessions.idle(s),
        )
    }

    private fun targetOf(s: WorkoutSession): ViewTarget? =
        s.member?.name?.takeIf { s.memberId != s.loggedBy && it.isNotBlank() }?.let { ViewTarget(s.memberId, it) }

    /** Its own values or, without them, the ones of the set before it (RN-SAU-EXECUCAO-003). */
    private fun suggested(e: SessionExercise, index: Int): Workout.Set {
        val set = e.sets[index]
        val before = e.sets.take(index).lastOrNull { it.done }
        return when {
            e.isTime(set) -> Workout.Set(null, null, set.durationSeconds, set.done)
            set.done -> Workout.Set(set.reps, set.loadKg, null, isDone = true)
            else -> Workout.Set(set.reps ?: before?.reps ?: USUAL_REPS, if (e.weighted) e.shownLoad(index) ?: 0.0 else null, null, isDone = false)
        }
    }

    /** Of what was done and skipped only: the values to do and the exercise on the panel change with no harm to an answer. */
    private fun revisionOf(s: WorkoutSession): Int =
        s.exercises.map { e -> listOf(e.item.id, e.skipped, e.sets.withIndex().filter { it.value.done }.map { (i, set) -> listOf(i, set.reps, set.loadKg, set.durationSeconds) }) }.hashCode() and Int.MAX_VALUE
}
