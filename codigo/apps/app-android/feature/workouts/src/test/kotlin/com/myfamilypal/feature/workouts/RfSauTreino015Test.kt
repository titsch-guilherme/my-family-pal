package com.myfamilypal.feature.workouts

import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.domain.SetTarget
import com.myfamilypal.feature.workouts.domain.Workouts
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-SAU-TREINO-015: rest per exercise and estimated duration (TreinosPlano · series). */
class RfSauTreino015Test {
    @Test
    fun `(RF-SAU-TREINO-015) C01 Descanso padrao`() = runTest {
        val world = HealthWorld()
        val added = world.workouts.addExercises(PULL1, listOf("face-pull")).ok().exercises.last()
        assertEquals(90, added.restSeconds)
        val changed = world.workouts.updateSets(PULL1, added.id, added.sets, 120).ok().exercises.last()
        assertEquals(120, changed.restSeconds, "it can be changed")
    }

    @Test
    fun `(RF-SAU-TREINO-015) C02 Duracao estimada`() {
        val w = HealthWorld().workout(PULL1).copy(manualMinutes = null)
        assertEquals(7, w.exercises.size)
        val uniform = w.copy(exercises = w.exercises.map { it.copy(sets = List(3) { SetTarget(reps = 10) }, restSeconds = 90, supersetGroup = null) })
        // 7 × (3 × 10 reps × 3 s + 60 s change + 3 × 90 s rest) = 7 × 420 s = 49 min.
        assertEquals(7 * 420, Workouts.estimatedSeconds(uniform.exercises))
        assertEquals(49, Workouts.estimatedMinutes(uniform))
    }
}
