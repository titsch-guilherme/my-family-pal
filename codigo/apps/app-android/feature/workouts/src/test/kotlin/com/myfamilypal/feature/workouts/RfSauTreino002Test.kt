package com.myfamilypal.feature.workouts

import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.LEGS1
import com.myfamilypal.feature.workouts.domain.TargetSummary
import com.myfamilypal.feature.workouts.domain.Workouts
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

/** RF-SAU-TREINO-002: a workout (TreinosPlano · dia). */
class RfSauTreino002Test {
    @Test
    fun `(RF-SAU-TREINO-002) C01 Detalhe`() = runTest {
        val w = HealthWorld().workouts.workout(LEGS1).ok()
        assertEquals(listOf("back-squat", "leg-press-45", "leg-extension", "lying-leg-curl", "barbell-hip-thrust", "crunch", "standing-calf-raise"), w.exercises.map { it.exerciseId }, "in order")
        val squat = assertIs<TargetSummary.PerSet>(Workouts.summary(w.exercises[0]))
        assertEquals(listOf(10, 8, 8, 6), squat.values)
        val press = assertIs<TargetSummary.Uniform>(Workouts.summary(w.exercises[1]))
        assertEquals(3 to 12, press.sets to press.reps)
        assertEquals(150.0, press.minLoadKg)
        // "Iniciar treino" is the dock of the day and the edits are in each exercise's actions (WorkoutsPlanScreen).
    }
}
