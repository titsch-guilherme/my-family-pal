package com.myfamilypal.feature.assistant

import com.myfamilypal.feature.assistant.domain.SaidSet
import com.myfamilypal.feature.assistant.domain.SetUndo
import com.myfamilypal.feature.assistant.domain.Workout
import com.myfamilypal.feature.assistant.domain.WorkoutDone
import com.myfamilypal.feature.assistant.domain.WorkoutOnDevice
import com.myfamilypal.feature.assistant.domain.WorkoutValue
import com.myfamilypal.feature.assistant.fake.PrototypeWorkouts
import java.time.Instant
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.awaitCancellation
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.map

/** The workout of a device under the control of the test. What it does with each step is of the workout module, tested there. */
class ScriptedWorkout(open: Workout? = null) : WorkoutOnDevice {
    private val state = MutableStateFlow(open)

    /** Set by the test: the workout changed outside the conversation. */
    var workout: Workout?
        get() = state.value
        set(value) {
            state.value = value
        }
    var clock: Instant = PrototypeWorkouts.now

    /** What [start] begins. `null`: it cannot. */
    var next: Workout? = PrototypeWorkouts.start

    /** What [finish] saves. `null`: it cannot. */
    var saved: WorkoutDone? = PrototypeWorkouts.finished
    val done = mutableListOf<String>()
    val accompanied = mutableListOf<String>()

    override val changes: Flow<Unit> = state.map { }
    override val sent = MutableSharedFlow<String>(extraBufferCapacity = 1)
    override fun now() = clock

    /** Holds the next readings of the workout, until the test completes it: the device takes a moment to answer. */
    var reading: CompletableDeferred<Unit>? = null

    override suspend fun open(sessionId: String?): Workout? {
        reading?.await()
        return workout?.takeIf { sessionId == null || it.sessionId == sessionId }
    }

    override suspend fun start(workoutId: String?, memberId: String?, sessionId: String?): Workout? {
        done += "start $workoutId $memberId $sessionId"
        return (workout ?: next).also { workout = it }
    }

    private fun Workout.with(exercise: Int, set: Int, edit: (Workout.Set) -> Workout.Set, revision: Int = this.revision) = copy(
        revision = revision,
        exercises = exercises.mapIndexed { i, e -> if (i != exercise) e else e.copy(sets = e.sets.mapIndexed { j, s -> if (j == set) edit(s) else s }) },
    )

    override suspend fun step(sessionId: String, value: WorkoutValue, direction: Int) {
        done += "step $value $direction"
        val set = workout?.exercise?.pendingSet ?: return
        workout = workout?.let { now ->
            now.with(now.current, set, { if (value == WorkoutValue.Reps) it.copy(reps = it.reps!! + direction) else it.copy(loadKg = it.loadKg!! + direction * 2.5) })
        }
    }

    override suspend fun log(sessionId: String) {
        done += "log"
        val set = workout?.exercise?.pendingSet ?: return
        workout = workout?.let { now -> now.with(now.current, set, { it.copy(isDone = true) }, now.revision + 1).copy(rest = Workout.Rest(90, clock.plusSeconds(90))) }
    }

    private fun skipped(itemId: String, isSkipped: Boolean) {
        workout = workout?.let { now -> now.copy(revision = now.revision + if (isSkipped) 1 else -1, exercises = now.exercises.map { if (it.itemId == itemId) it.copy(isSkipped = isSkipped) else it }) }
    }

    override suspend fun skip(sessionId: String) {
        done += "skip"
        skipped(workout!!.exercise!!.itemId, true)
    }

    override suspend fun unskip(sessionId: String, itemId: String) {
        done += "unskip"
        skipped(itemId, false)
    }

    override suspend fun goTo(sessionId: String, exercise: Int) {
        done += "goTo $exercise"
        workout = workout?.copy(current = exercise)
    }

    override suspend fun adjustRest(sessionId: String, seconds: Int) {
        done += "adjustRest $seconds"
        workout = workout?.let { now -> now.copy(rest = now.rest?.let { it.copy(endsAt = it.endsAt.plusSeconds(seconds.toLong())) }) }
    }

    override suspend fun skipRest(sessionId: String) {
        done += "skipRest"
        workout = workout?.copy(rest = null)
    }

    override suspend fun logSaid(sessionId: String, set: SaidSet): SetUndo? {
        done += "logSaid $set"
        val now = workout ?: return null
        val exercise = now.exercises.getOrNull(set.exerciseIndex) ?: return null
        val before = exercise.sets.getOrNull(set.setIndex) ?: return null
        workout = now.with(set.exerciseIndex, set.setIndex, { Workout.Set(set.reps, set.loadKg, set.seconds, isDone = true) }, now.revision + 1)
        return SetUndo(sessionId, exercise.itemId, set.setIndex, before)
    }

    override suspend fun undo(undo: SetUndo): Boolean {
        done += "undo"
        val now = workout ?: return false
        workout = now.with(now.exercises.indexOfFirst { it.itemId == undo.itemId }, undo.setIndex, { undo.before!! }, now.revision - 1)
        return true
    }

    override suspend fun finish(sessionId: String): WorkoutDone? {
        done += "finish"
        return saved?.also { workout = null }
    }

    /** `false`: it cannot be discarded. */
    var canDiscard = true

    override suspend fun discard(sessionId: String): Boolean {
        done += "discard"
        if (canDiscard) workout = null
        return canDiscard
    }

    override suspend fun accompany(sessionId: String) {
        accompanied += sessionId
        try {
            awaitCancellation()
        } finally {
            accompanied -= sessionId
        }
    }
}
