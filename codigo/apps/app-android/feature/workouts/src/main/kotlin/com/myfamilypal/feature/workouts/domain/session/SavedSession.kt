package com.myfamilypal.feature.workouts.domain.session

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.workouts.domain.Strength
import java.time.Instant

/** A workout already saved, opened from the assistant to be read (RF-SAU-EXECUCAO-017). */
data class SavedSession(
    val id: String,
    /** The member of the session, also a dependent. */
    val memberId: String,
    /** Null: free workout. */
    val workoutName: String?,
    val performedAt: Instant,
    val summary: SessionSummary,
    /** The exercises with some set done, in the order of the session. */
    val exercises: List<SessionExercise>,
    /** Null when there is nothing to take, or when the workout changed after the session started (RN-SAU-EXECUCAO-018). */
    val changes: SessionChanges?,
    /** A load of the session is not the target of the workout. */
    val loadsDiffer: Boolean,
    /** Free workout that did not become a workout of the library yet. */
    val canSaveAsWorkout: Boolean,
    /** "Nota do treino", only to be read; null without one (RN-SAU-EXECUCAO-009). */
    val note: String? = null,
) {
    val offers: Boolean get() = changes?.any == true || loadsDiffer || canSaveAsWorkout

    companion object {
        /** The records of an exercise, as the service names them, that belong to a set. */
        private val valueOf: Map<String, (SessionSet) -> Double?> = mapOf(
            "max_load" to { it.loadKg },
            "max_estimated_1rm" to { Strength.epley(it.loadKg, it.reps) },
            "max_reps" to { it.reps?.toDouble() },
        )

        /** The sets with "Recorde": for each kind, the first set with the highest value. The volume is of no single set. */
        fun markRecords(sets: List<SessionSet>, kinds: Collection<String>): List<SessionSet> {
            val marked = kinds.mapNotNull { kind ->
                val of = valueOf[kind] ?: return@mapNotNull null
                val values = sets.map { if (it.done) of(it) ?: 0.0 else 0.0 }
                val top = values.maxOrNull() ?: 0.0
                values.indexOf(top).takeIf { top > 0 }
            }.toSet()
            return sets.mapIndexed { i, s -> s.copy(record = i in marked) }
        }
    }
}

/** What goes to the workout: the changes and the loads of the day or, in a free workout, a new one. */
data class WorkoutTake(val updateWorkout: Boolean = false, val useTodayLoads: Boolean = false, val saveAsNewWorkoutName: String? = null)

enum class TakeResult {
    Updated,

    /** The workout changed after the session started: nothing was updated (RF-SAU-EXECUCAO-017 C06). */
    WorkoutChanged,
}

/** The sessions the health service already has (outbound port). */
interface SavedSessions {
    suspend fun get(sessionId: String): MfpResult<SavedSession>

    suspend fun take(session: SavedSession, take: WorkoutTake): MfpResult<TakeResult>
}
