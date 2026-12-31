package com.myfamilypal.feature.workouts.fake

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.SetTarget
import com.myfamilypal.feature.workouts.domain.session.SavedSession
import com.myfamilypal.feature.workouts.domain.session.SavedSessions
import com.myfamilypal.feature.workouts.domain.session.SessionChanges
import com.myfamilypal.feature.workouts.domain.session.SessionRules
import com.myfamilypal.feature.workouts.domain.session.TakeResult
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import com.myfamilypal.feature.workouts.domain.session.WorkoutTake
import java.time.Instant

/** The saved sessions in memory (the `mock` variant and the tests): what was taken to the workout stays in [taken]. */
class FakeSavedSessions(private val store: FakeHealthStore) : SavedSessions {
    val saved = linkedMapOf<String, SavedSession>()
    val taken = mutableListOf<Pair<String, WorkoutTake>>()

    /** Sessions whose workout someone edited after them. */
    val changedLater = mutableSetOf<String>()
    var online = true

    override suspend fun get(sessionId: String): MfpResult<SavedSession> =
        if (!online) MfpResult.Failure(MfpError.Network()) else saved[sessionId]?.let { MfpResult.Success(it) } ?: MfpResult.Failure(MfpError.NotFound())

    override suspend fun take(session: SavedSession, take: WorkoutTake): MfpResult<TakeResult> {
        if (!online) return MfpResult.Failure(MfpError.Network())
        if (session.id in changedLater) return MfpResult.Success(TakeResult.WorkoutChanged)
        taken += session.id to take
        take.saveAsNewWorkoutName?.let { name ->
            val id = "w-of-${session.id}"
            store.workouts[id] = Workout(id, session.memberId, name, session.exercises.map { e -> e.item.copy(sets = e.sets.filter { it.done }.map { SetTarget(it.reps, it.durationSeconds, it.loadKg) }) })
        }
        saved[session.id] = session.copy(changes = null, loadsDiffer = false, canSaveAsWorkout = false)
        return MfpResult.Success(TakeResult.Updated)
    }

    companion object {
        /** A session as the service keeps it, from the one that ran on the device. */
        fun of(s: WorkoutSession, finishedAt: Instant): SavedSession {
            // The service says only that there are other changes, not which ones (SAU-P-44).
            val changes = SessionChanges.of(s).takeIf { !s.free && it.any }?.let {
                it.copy(added = emptyList(), sets = emptyList(), undone = emptyList(), other = it.added.isNotEmpty() || it.sets.isNotEmpty() || it.undone.isNotEmpty())
            }
            return SavedSession(
                id = s.id, memberId = s.memberId, workoutName = s.workoutName.ifEmpty { null }, performedAt = finishedAt,
                summary = SessionRules.summary(s, finishedAt), exercises = s.exercises.filter { it.doneSets > 0 },
                changes = changes, loadsDiffer = !s.free, canSaveAsWorkout = s.free,
            )
        }
    }
}
