package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpDestinationMember
import com.myfamilypal.feature.workouts.fake.FakeHealthStore
import com.myfamilypal.feature.workouts.application.ExerciseUseCases
import com.myfamilypal.feature.workouts.application.WorkoutUseCases
import com.myfamilypal.feature.workouts.domain.Exercise
import com.myfamilypal.feature.workouts.domain.Workout
import kotlin.test.assertIs

/** The family of the prototypes (Guilherme, Marina and Theo) in memory, with the use cases over it. */
class HealthWorld(val store: FakeHealthStore = FakeHealthStore.prototype()) {
    private var seq = 0
    val exercises = ExerciseUseCases(store.exercises, store.healthMembers)
    val workouts = WorkoutUseCases(store.workoutRepository, store.exercises, store.healthMembers, store.sessionProbe, store.clock) { "id-${++seq}" }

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
