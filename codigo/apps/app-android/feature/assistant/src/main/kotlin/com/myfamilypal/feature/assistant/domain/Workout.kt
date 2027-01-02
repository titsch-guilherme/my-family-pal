package com.myfamilypal.feature.assistant.domain

import java.time.Duration
import java.time.Instant
import kotlinx.coroutines.flow.Flow

// The workout in progress as the panel of the assistant shows it (RF-IA-TREINO-001 to -008, ADR-0065): the same session of
// the workout screen, which lives on this device.

/** What "+" and "−" change on the panel. */
enum class WorkoutValue { Load, Reps }

data class Workout(
    val sessionId: String,
    /** Changes with what was done or skipped, and is again the same when that is undone. Not with where the panel is. */
    val revision: Int,
    /** `null` in a free workout. */
    val name: String?,
    /** Whose workout it is, when not of who is in the conversation. */
    val target: ViewTarget?,
    val exercises: List<Exercise>,
    /** Exercise on the panel. */
    val current: Int,
    val rest: Rest?,
    val startedAt: Instant,
    /** Time of workout at [readAt], without the pauses (RN-SAU-EXECUCAO-014). */
    val elapsedMillis: Long,
    val readAt: Instant,
    val isPaused: Boolean,
    /** More than 6 hours without activity. */
    val isIdle: Boolean,
) {
    data class Exercise(
        val itemId: String,
        val exerciseId: String,
        val name: String,
        val hasLoad: Boolean,
        /** By time, otherwise. */
        val hasReps: Boolean,
        val isSkipped: Boolean,
        val sets: List<Set>,
    ) {
        val pendingSet: Int? get() = sets.indexOfFirst { !it.isDone }.takeIf { it >= 0 && !isSkipped }
        val isFinished: Boolean get() = isSkipped || sets.all { it.isDone }
    }

    /** What was done or, until then, what the panel suggests (RN-SAU-EXECUCAO-003). */
    data class Set(val reps: Int?, val loadKg: Double?, val seconds: Int?, val isDone: Boolean)

    data class Rest(val totalSeconds: Int, val endsAt: Instant, /** Paused on the workout screen. */ val pausedMillis: Long? = null) {
        fun secondsLeft(now: Instant): Int = (((pausedMillis ?: Duration.between(now, endsAt).toMillis()) + 999) / 1000).coerceAtLeast(0).toInt()
    }

    val exercise: Exercise? get() = exercises.getOrNull(current)
    val isOver: Boolean get() = exercises.isNotEmpty() && exercises.all { it.isFinished }
    val hasSets: Boolean get() = exercises.any { exercise -> exercise.sets.any { it.isDone } }

    fun elapsedMillis(now: Instant): Long = if (isPaused) elapsedMillis else elapsedMillis + Duration.between(readAt, now).toMillis().coerceAtLeast(0)
}

/** What the assistant is told of the panel with each request of the workout mode. */
data class SessionContext(
    val sessionId: String,
    val revision: Int,
    val workoutName: String,
    val target: ViewTarget?,
    val exerciseIndex: Int,
    val exerciseCount: Int,
    val exerciseId: String,
    val exerciseName: String,
    val setIndex: Int,
    val setCount: Int,
    /** Every set of the exercise is done, and [setIndex] stays on the last one. */
    val isSetDone: Boolean,
    val suggestedWeightKg: Double?,
    val suggestedReps: Int?,
    val remainingSets: Int,
    val remainingExercises: Int,
    val startedAt: Instant,
)

/** What the service takes (SendMessage). A workout beyond it goes on by touch, and the assistant is told of none. */
private const val MOST_SETS = 20
private const val MOST_EXERCISES = 40

/** `null` when there is no set to speak of. */
fun contextOf(workout: Workout, freeWorkout: String): SessionContext? {
    val exercise = workout.exercise?.takeIf { it.sets.size in 1..MOST_SETS && workout.exercises.size <= MOST_EXERCISES } ?: return null
    val set = exercise.sets[exercise.pendingSet ?: exercise.sets.lastIndex]
    val left = workout.exercises.filter { !it.isFinished }
    return SessionContext(
        workout.sessionId, workout.revision, workout.name ?: freeWorkout, workout.target,
        workout.current, workout.exercises.size, exercise.exerciseId, exercise.name,
        exercise.pendingSet ?: exercise.sets.lastIndex, exercise.sets.size, isSetDone = set.isDone,
        suggestedWeightKg = set.loadKg?.takeIf { !set.isDone && it > 0 }, suggestedReps = set.reps?.takeIf { !set.isDone },
        remainingSets = left.sumOf { other -> other.sets.count { !it.isDone } }, remainingExercises = left.size, startedAt = workout.startedAt,
    )
}

/** A set to log, as the person said it (RF-IA-TREINO-003). */
data class SaidSet(val exerciseIndex: Int, val setIndex: Int, val reps: Int?, val loadKg: Double?, val seconds: Int?)

/** What a set said in the conversation replaced: enough to undo it. */
data class SetUndo(val sessionId: String, val itemId: String, val setIndex: Int, /** `null` when the set did not exist. */ val before: Workout.Set?)

/** The workout just saved on this device (RF-IA-TREINO-007). */
data class WorkoutDone(
    val sessionId: String,
    val name: String?,
    val target: ViewTarget?,
    val exerciseCount: Int,
    val durationMinutes: Int,
    val volumeKg: Double,
    val setCount: Int,
    val records: List<Record>,
    /** `false`: it goes to the service when the connection comes back. */
    val isSynced: Boolean,
) {
    data class Record(val exerciseName: String, val kind: RecordKind, val reps: Int?, val loadKg: Double?)
}

enum class RecordKind { Load, Reps, OneRepMax }

/**
 * The workout module, seen from the conversation; bound by :app. Each change starts from the session as the device has it
 * at that moment, because the workout screen and the notification of the rest change it too.
 */
interface WorkoutOnDevice {
    /** Something about a workout of this device changed. It emits at once for who starts listening. */
    val changes: Flow<Unit>

    /** A finished workout that waited for the connection and just went to the service, by its session. */
    val sent: Flow<String>

    fun now(): Instant

    /** The workout [sessionId] or, without it, the one in progress: the person's own first. `null` when there is none. */
    suspend fun open(sessionId: String? = null): Workout?

    /** The workout that began, or the one the member already had. `null` when it could not begin. */
    suspend fun start(workoutId: String?, memberId: String?, sessionId: String? = null): Workout?

    suspend fun step(sessionId: String, value: WorkoutValue, direction: Int)

    /** Logs the set to be done of the exercise on the panel, with the values on it. */
    suspend fun log(sessionId: String)
    suspend fun skip(sessionId: String)
    suspend fun unskip(sessionId: String, itemId: String)
    suspend fun goTo(sessionId: String, exercise: Int)
    suspend fun adjustRest(sessionId: String, seconds: Int)
    suspend fun skipRest(sessionId: String)

    /** `null` when there is no such set to log. */
    suspend fun logSaid(sessionId: String, set: SaidSet): SetUndo?

    /** `false` when what was logged is no longer there. */
    suspend fun undo(undo: SetUndo): Boolean

    /** `null` when it could not be saved: it stays in progress. */
    suspend fun finish(sessionId: String): WorkoutDone?
    suspend fun discard(sessionId: String): Boolean

    /**
     * While the panel is in front: sounds the last seconds of the rest, ends it, and brings the values of the last time. It
     * goes on until it is cancelled.
     */
    suspend fun accompany(sessionId: String)
}
