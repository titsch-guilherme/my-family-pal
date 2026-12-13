package com.myfamilypal.feature.workouts

import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.LEGS1
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** RF-SAU-TREINO-004: edit a workout (TreinosPlano · series). */
class RfSauTreino004Test {
    @Test
    fun `(RF-SAU-TREINO-004) C01 Atualizar carga`() = runTest {
        val world = HealthWorld()
        val e = world.workout(LEGS1).exercises.first { it.exerciseId == "leg-press-45" }
        val sessions = world.store.history.toMap()
        world.workouts.updateSets(LEGS1, e.id, e.sets.map { it.copy(loadKg = 62.5) }, e.restSeconds).ok()
        assertTrue(world.workout(LEGS1).exercises.first { it.id == e.id }.sets.all { it.loadKg == 62.5 })
        assertEquals(sessions, world.store.history.toMap(), "logged sessions do not change")
    }
}
