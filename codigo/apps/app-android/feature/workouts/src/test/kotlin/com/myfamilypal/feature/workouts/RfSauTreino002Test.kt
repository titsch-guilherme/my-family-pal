package com.myfamilypal.feature.workouts

import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.LEGS1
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

    @Test
    fun `(RF-SAU-TREINO-002) C01 The day header shows the most common rest, not the one of the first exercise`() = runTest {
        val items = HealthWorld().workouts.workout(LEGS1).ok().exercises.take(3)
        fun rests(vararg seconds: Int) = items.zip(seconds.toList()) { e, r -> e.copy(restSeconds = r) }
        assertEquals(120, Workouts.usualRest(rests(90, 120, 120)))
        assertEquals(90, Workouts.usualRest(rests(90, 120, 60)), "in a tie, the first one")
        assertEquals(Workouts.DEFAULT_REST_SECONDS, Workouts.usualRest(emptyList()))
    }
}
