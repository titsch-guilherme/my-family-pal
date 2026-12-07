package com.myfamilypal.feature.workouts.application

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.WorkoutRepository

/** Caso de uso placeholder (ListWorkouts): uma intenção do usuário, dependendo só de `domain`. */
class ListWorkouts(private val repository: WorkoutRepository) {
    suspend operator fun invoke(): MfpResult<List<Workout>> = repository.list()
}
