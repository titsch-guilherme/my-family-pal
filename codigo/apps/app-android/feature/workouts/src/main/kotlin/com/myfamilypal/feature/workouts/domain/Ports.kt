package com.myfamilypal.feature.workouts.domain

import com.myfamilypal.core.common.MfpResult
import java.time.Instant
import java.time.LocalTime

/** Exercise library of the family: base catalog plus family exercises, and the member's history (outbound port). */
interface ExerciseRepository {
    /** Base (active ones and the ones in use) plus the family's, in the app language. */
    suspend fun catalog(): MfpResult<ExerciseCatalog>

    suspend fun get(exerciseId: String): MfpResult<Exercise>

    /** When the member last used each exercise (search order, RN-SAU-EXERCICIO-004). */
    suspend fun lastUsed(memberId: String): MfpResult<Map<String, Instant>>

    /** Sessions of the member with this exercise, newest first (RF-SAU-EXERCICIO-005). */
    suspend fun history(memberId: String, exerciseId: String): MfpResult<List<ExerciseSession>>

    suspend fun createCustom(draft: ExerciseDraft): MfpResult<Exercise>

    suspend fun updateCustom(exerciseId: String, draft: ExerciseDraft): MfpResult<Exercise>

    /** Removes it from every workout that uses it (RN-SAU-EXERCICIO-005). The command answers with the envelope only (DEC-050). */
    suspend fun deleteCustom(exerciseId: String): MfpResult<Unit>

    /** The family's video of the exercise, or null without one (RF-SAU-EXERCICIO-007). */
    suspend fun video(exerciseId: String): MfpResult<ExerciseVideo?>

    /** Keeps [url] as the family's video, or takes it away (null); answers what the exercise is left with. */
    suspend fun setVideo(exerciseId: String, url: String?): MfpResult<ExerciseVideo?>

    /** How many workouts of the family use the exercise (the warning before deleting). */
    suspend fun workoutsUsing(exerciseId: String): MfpResult<Int>
}

/** Workouts and plans of the members (outbound port). */
interface WorkoutRepository {
    suspend fun list(memberId: String): MfpResult<List<Workout>>

    /** A workout with its ordered exercises (library name, record type, per-set targets, rest, superset group). */
    suspend fun get(workoutId: String): MfpResult<Workout>

    suspend fun save(workout: Workout): MfpResult<Workout>

    suspend fun delete(workoutId: String): MfpResult<Unit>

    /** The member's active plan, if any. */
    suspend fun activePlan(memberId: String): MfpResult<WorkoutPlan?>

    suspend fun savePlan(plan: WorkoutPlan): MfpResult<WorkoutPlan>

    /** Independent copy of a workout or of the whole plan for another member (RN-SAU-TREINO-016). */
    suspend fun copy(scope: CopyScope, sourceId: String, targetMemberId: String): MfpResult<CopyResult>

    /** A workout done without the guided session (RF-SAU-TREINO-007 C04); the plan moves on by itself. */
    suspend fun logDone(log: QuickLog): MfpResult<Unit>
}

enum class CopyScope { Workout, Plan }

/** Who is looking and their family (outbound port, from the identity service). */
fun interface HealthMembers {
    /** The session ended: what is kept in memory for the account goes with it (ADR-0038, DIV-2090). */
    fun signedOut() = Unit

    /** `refresh`: reads the family again instead of answering with what was read before (a member added since then shows). */
    suspend fun viewer(refresh: Boolean): MfpResult<HealthViewer>

    suspend fun viewer(): MfpResult<HealthViewer> = viewer(refresh = false)
}

/** A session that was started and not finished (RN-SAU-EXECUCAO-001: one at a time). */
data class ActiveSessionInfo(
    val sessionId: String,
    val memberId: String,
    val workoutName: String,
    val doneExercises: Int,
    val totalExercises: Int,
    val startedAt: LocalTime,
    /** Null in a free workout. */
    val workoutId: String? = null,
)

/** Asks the session side whether the member has a session open, and discards it (implemented next to the workout session). */
interface ActiveSessionProbe {
    suspend fun active(memberId: String): ActiveSessionInfo?

    /** "Descartar e começar outra" (RN-SAU-EXECUCAO-001): the open session is discarded before the new one starts. */
    suspend fun discard(sessionId: String): MfpResult<Unit>
}

/**
 * CopyWorkout's answer (DEC-050): `aggregateId` is the copy (the workout, or the plan when the scope is the plan),
 * with every workout created and the plan created, if any.
 */
data class CopyResult(val aggregateId: String, val workoutIds: List<String>, val planId: String?)
