package com.myfamilypal.feature.workouts.adapters.outbound.session

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.feature.workouts.adapters.outbound.HttpHealthStore
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.WorkoutExercise
import com.myfamilypal.feature.workouts.domain.session.SavedSession
import com.myfamilypal.feature.workouts.domain.session.SavedSessions
import com.myfamilypal.feature.workouts.domain.session.SessionChanges
import com.myfamilypal.feature.workouts.domain.session.SessionExercise
import com.myfamilypal.feature.workouts.domain.session.SessionOrigin
import com.myfamilypal.feature.workouts.domain.session.SessionSet
import com.myfamilypal.feature.workouts.domain.session.SessionSummary
import com.myfamilypal.feature.workouts.domain.session.TakeResult
import com.myfamilypal.feature.workouts.domain.session.WorkoutTake
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put
import java.time.Instant

/** A saved session over HTTP: GetWorkoutSessionSummary and UpdateWorkoutFromSession (RF-SAU-EXECUCAO-017). */
class HttpSavedSessions(private val store: HttpHealthStore) : SavedSessions {
    override suspend fun get(sessionId: String): MfpResult<SavedSession> {
        val familyId = when (val f = store.familyId()) {
            is MfpResult.Failure -> return f
            is MfpResult.Success -> f.value
        }
        val dto = when (val r = store.query<SessionSummaryDto>("GetWorkoutSessionSummary", mapOf("familyId" to familyId, "sessionId" to sessionId))) {
            is MfpResult.Failure -> return r
            is MfpResult.Success -> r.value
        }
        val exercises = dto.exercises.map { x -> x.toDomain(dto) }.filter { it.doneSets > 0 }
        return MfpResult.Success(
            SavedSession(
                id = dto.sessionId,
                memberId = dto.memberId,
                workoutName = dto.workoutName,
                performedAt = Instant.parse(dto.performedAt),
                summary = SessionSummary(
                    durationMinutes = dto.durationMinutes,
                    volumeKg = dto.volumeKg,
                    doneSets = dto.setCount,
                    totalSets = dto.setCount,
                    records = exercises.sumOf { e -> e.sets.count { it.record } },
                    primaryMuscles = dto.musclesPrimary.toSet(),
                    secondaryMuscles = dto.musclesSecondary.toSet(),
                    unfinished = emptyList(),
                ),
                exercises = exercises,
                changes = dto.workoutChanges?.toDomain(),
                loadsDiffer = dto.workoutChanges?.loadsDiffer ?: false,
                canSaveAsWorkout = dto.canSaveAsWorkout,
                note = dto.note?.takeIf { it.isNotBlank() },
            ),
        )
    }

    override suspend fun take(session: SavedSession, take: WorkoutTake): MfpResult<TakeResult> {
        val familyId = when (val f = store.familyId()) {
            is MfpResult.Failure -> return f
            is MfpResult.Success -> f.value
        }
        val body = buildJsonObject {
            put("familyId", familyId)
            put("sessionId", session.id)
            if (take.updateWorkout) put("updateWorkout", true)
            if (take.useTodayLoads) put("useTodayLoadsAsTargets", true)
            take.saveAsNewWorkoutName?.let { put("saveAsNewWorkoutName", it) }
        }
        val sent = store.send("UpdateWorkoutFromSession", body)
        if (sent is MfpResult.Failure && (sent.error as? MfpError.Conflict)?.code == WORKOUT_CHANGED) return MfpResult.Success(TakeResult.WorkoutChanged)
        return sent.map { TakeResult.Updated }
    }

    private suspend fun SummaryExerciseDto.toDomain(session: SessionSummaryDto): SessionExercise {
        // The name is the one of the day of the session (RN-SAU-TREINO-006); the rest comes from the library.
        val e = (store.exercises.get(exerciseId) as? MfpResult.Success)?.value
        val name = exerciseName ?: e?.name.orEmpty()
        val done = sets.sortedBy { it.setIndex }.map { s ->
            SessionSet(reps = s.reps, loadKg = s.loadKg, durationSeconds = s.durationSeconds, done = s.completedAt != null, completedAt = s.completedAt?.let(Instant::parse))
        }
        val from = session.workoutChanges?.swaps?.firstOrNull { it.to == name }?.from
        return SessionExercise(
            item = WorkoutExercise(
                id = "${session.sessionId}-$exerciseId",
                exerciseId = exerciseId,
                name = name,
                logType = e?.logType ?: LogType.WeightReps,
                equipment = e?.equipment.orEmpty(),
                primaryMuscles = e?.primaryMuscles.orEmpty(),
                secondaryMuscles = e?.secondaryMuscles.orEmpty(),
                sets = emptyList(),
                timerMode = e?.timerMode,
            ),
            sets = SavedSession.markRecords(done, session.records.filter { it.exerciseId == exerciseId }.map { it.kind }),
            origin = if (from == null) SessionOrigin.Planned else SessionOrigin.Swapped,
            swappedFrom = from,
            skipped = skipped,
        )
    }

    private fun WorkoutChangesDto.toDomain() = SessionChanges(
        swaps = swaps.map { SessionChanges.Swap(it.from, it.to) },
        rests = rests.map { SessionChanges.Rest(it.exerciseName, it.restSeconds) },
        supersets = supersets,
        regrouped = supersets.isNotEmpty() || supersetsUndone.isNotEmpty(),
        other = other,
        added = added,
        sets = setCounts.map { SessionChanges.Sets(it.exerciseName, it.setCount) },
        undone = supersetsUndone,
        reordered = reordered,
    )

    private companion object {
        const val WORKOUT_CHANGED = "workout-changed"
    }
}

@Serializable
internal data class SessionSummaryDto(
    val sessionId: String,
    val memberId: String,
    val workoutName: String? = null,
    val performedAt: String,
    val durationMinutes: Int,
    val setCount: Int,
    val volumeKg: Double,
    val musclesPrimary: List<String> = emptyList(),
    val musclesSecondary: List<String> = emptyList(),
    val records: List<SummaryRecordDto> = emptyList(),
    val exercises: List<SummaryExerciseDto> = emptyList(),
    val workoutChanges: WorkoutChangesDto? = null,
    val canSaveAsWorkout: Boolean = false,
    val note: String? = null,
)

@Serializable
internal data class SummaryRecordDto(val exerciseId: String, val kind: String)

@Serializable
internal data class SummaryExerciseDto(val exerciseId: String, val exerciseName: String? = null, val sets: List<SummarySetDto> = emptyList(), val skipped: Boolean = false)

@Serializable
internal data class SummarySetDto(val setIndex: Int, val reps: Int? = null, val durationSeconds: Int? = null, val loadKg: Double? = null, val completedAt: String? = null)

@Serializable
internal data class WorkoutChangesDto(
    val swaps: List<SwapDto> = emptyList(),
    val rests: List<RestChangeDto> = emptyList(),
    val supersets: List<List<String>> = emptyList(),
    // Absent in an answer from before these fields (SAU-P-44): then only `other` says that there is more.
    val added: List<String> = emptyList(),
    val setCounts: List<SetCountChangeDto> = emptyList(),
    val supersetsUndone: List<List<String>> = emptyList(),
    val reordered: Boolean = false,
    val other: Boolean = false,
    val loadsDiffer: Boolean = false,
)

@Serializable
internal data class SwapDto(val from: String, val to: String)

@Serializable
internal data class SetCountChangeDto(val exerciseName: String, val setCount: Int)

@Serializable
internal data class RestChangeDto(val exerciseName: String, val restSeconds: Int)
