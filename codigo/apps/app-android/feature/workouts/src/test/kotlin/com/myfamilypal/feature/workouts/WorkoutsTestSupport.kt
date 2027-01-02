package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpDestinationMember
import com.myfamilypal.feature.workouts.fake.FakeHealthStore
import com.myfamilypal.feature.workouts.application.ExerciseUseCases
import com.myfamilypal.feature.workouts.application.WorkoutUseCases
import com.myfamilypal.feature.workouts.domain.ActiveSessionProbe
import com.myfamilypal.feature.workouts.domain.CopyResult
import com.myfamilypal.feature.workouts.domain.CopyScope
import com.myfamilypal.feature.workouts.domain.Exercise
import com.myfamilypal.feature.workouts.domain.ExerciseDraft
import com.myfamilypal.feature.workouts.domain.ExerciseRepository
import com.myfamilypal.feature.workouts.domain.HealthMembers
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.WorkoutPlan
import com.myfamilypal.feature.workouts.domain.WorkoutRepository
import kotlinx.coroutines.CompletableDeferred
import kotlin.test.assertIs

/** The library keeps only [id] among the exercises with [word] in the name: the prototype draws a search with one answer. */
fun FakeHealthStore.onlyFinds(id: String, word: String) { hidden += allExercises().filter { it.id != id && it.name.contains(word, ignoreCase = true) }.map { it.id } }

/** The family of the prototypes (Guilherme, Marina and Theo) in memory, with the use cases over it. */
class HealthWorld(val store: FakeHealthStore = FakeHealthStore.prototype()) {
    private var seq = 0
    /** The count of workouts that use an exercise cannot be read, as without a connection. */
    var countUnavailable = false
    /** Family exercises cannot be created, as without a connection. */
    var createUnavailable = false
    /** Nothing can be read, as when the gateway refuses the reads (429). */
    var readsFail = false
    /** The plan is not saved, and this is why. */
    var planFailure: MfpError? = null
    /** The active plan cannot be read, as without a connection. */
    var planUnread = false
    /** Nothing can be copied, as without a connection. */
    var copyUnavailable = false
    /** Family exercises cannot be deleted, and this is why. */
    var exerciseDeletion: MfpError? = null
    /** Workouts cannot be deleted, as without a connection. */
    var deleteUnavailable = false
    /** Workouts cannot be saved, as without a connection. */
    var saveUnavailable = false
    /** The session in progress cannot be discarded, as without a connection. */
    var discardUnavailable = false
    /** The service saves or deletes the workout or the plan, or deletes the exercise, but its answer never arrives. */
    var answersLost = false
    private fun <T> MfpResult<T>.orLost(): MfpResult<T> = if (answersLost) MfpResult.Failure(MfpError.Network()) else this
    /** While set, the reads wait for it. */
    var slowRead: CompletableDeferred<Unit>? = null
    private val members = HealthMembers { refresh -> slowRead?.await(); if (readsFail) MfpResult.Failure(MfpError.Network()) else store.healthMembers.viewer(refresh) }
    val exercises = ExerciseUseCases(
        object : ExerciseRepository by store.exercises {
            override suspend fun workoutsUsing(exerciseId: String): MfpResult<Int> =
                if (countUnavailable) MfpResult.Failure(MfpError.NotFound()) else store.exercises.workoutsUsing(exerciseId)
            override suspend fun deleteCustom(exerciseId: String): MfpResult<Unit> =
                exerciseDeletion?.let { MfpResult.Failure(it) } ?: store.exercises.deleteCustom(exerciseId).orLost()
            override suspend fun createCustom(draft: ExerciseDraft): MfpResult<Exercise> =
                if (createUnavailable) MfpResult.Failure(MfpError.Network()) else store.exercises.createCustom(draft)
        },
        members,
    )
    val workouts = WorkoutUseCases(
        object : WorkoutRepository by store.workoutRepository {
            override suspend fun get(workoutId: String): MfpResult<Workout> =
                if (readsFail) MfpResult.Failure(MfpError.Network()) else store.workoutRepository.get(workoutId)
            override suspend fun save(workout: Workout): MfpResult<Workout> =
                if (saveUnavailable) MfpResult.Failure(MfpError.Network()) else store.workoutRepository.save(workout).orLost()
            override suspend fun copy(scope: CopyScope, sourceId: String, targetMemberId: String): MfpResult<CopyResult> =
                if (copyUnavailable) MfpResult.Failure(MfpError.Network()) else store.workoutRepository.copy(scope, sourceId, targetMemberId)
            override suspend fun delete(workoutId: String): MfpResult<Unit> =
                if (deleteUnavailable) MfpResult.Failure(MfpError.Network()) else store.workoutRepository.delete(workoutId).orLost()
            override suspend fun savePlan(plan: WorkoutPlan): MfpResult<WorkoutPlan> =
                planFailure?.let { MfpResult.Failure(it) } ?: store.workoutRepository.savePlan(plan).orLost()
            override suspend fun removeFromPlan(plan: WorkoutPlan, position: Int): MfpResult<Unit> = store.workoutRepository.removeFromPlan(plan, position).orLost()
            override suspend fun deletePlan(planId: String): MfpResult<Unit> = store.workoutRepository.deletePlan(planId).orLost()
            override suspend fun activePlan(memberId: String): MfpResult<WorkoutPlan?> =
                if (planUnread) MfpResult.Failure(MfpError.Network()) else store.workoutRepository.activePlan(memberId)
        },
        store.exercises, members,
        object : ActiveSessionProbe by store.sessionProbe {
            override suspend fun discard(sessionId: String): MfpResult<Unit> =
                if (discardUnavailable) MfpResult.Failure(MfpError.Network()) else store.sessionProbe.discard(sessionId)
        },
        store.clock,
    ) { "id-${++seq}" }

    init {
        // The member chosen in a section of Saúde is shared by the screens (RN-APP-NAV-008): each world starts without one.
        MfpDestinationMember.select(null)
    }

    fun workout(id: String): Workout = store.workouts.getValue(id)
    fun exercise(id: String): Exercise = store.exercise(id)!!
    fun signInAs(memberId: String) = apply { store.viewerId = memberId }
}

fun <T> MfpResult<T>.ok(): T = assertIs<MfpResult.Success<T>>(this).value
fun <T> MfpResult<T>.failed() = assertIs<MfpResult.Failure>(this).error
