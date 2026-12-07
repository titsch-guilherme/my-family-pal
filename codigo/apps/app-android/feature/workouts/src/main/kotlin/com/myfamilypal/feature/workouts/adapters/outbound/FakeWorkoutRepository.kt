package com.myfamilypal.feature.workouts.adapters.outbound

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.WorkoutRepository

/** Adaptador em memória (placeholder). Será substituído por um adaptador HTTP via `:core:networking`. */
class FakeWorkoutRepository : WorkoutRepository {
    override suspend fun list(): MfpResult<List<Workout>> = MfpResult.Success(sample)

    companion object {
        val sample = listOf(
            Workout("1", "Caminhada", "30 min (exemplo)"),
            Workout("2", "Alongamento", "15 min (exemplo)"),
        )
    }
}
