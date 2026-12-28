package com.myfamilypal.feature.workouts

import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.domain.Workouts
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertTrue

/** RF-SAU-TREINO-013: superset (TreinosPlano · dia, acoes). */
class RfSauTreino013Test {
    @Test
    fun `(RF-SAU-TREINO-013) C01 Criar superset`() = runTest {
        val world = HealthWorld()
        val curl = world.workout(PULL1).exercises.first { it.exerciseId == "barbell-curl" }
        val w = world.workouts.superset(PULL1, curl.id, withAbove = false).ok()
        val i = w.exercises.indexOfFirst { it.id == curl.id }
        val group = assertNotNull(w.exercises[i].supersetGroup)
        assertEquals(group, w.exercises[i + 1].supersetGroup, "linked with the next one, labelled \"Superset\"")
        assertEquals(2, Workouts.blocks(w.exercises).first { it.size > 1 }.size)
    }

    @Test
    fun `(RF-SAU-TREINO-013) C02 Desfazer superset`() = runTest {
        val world = HealthWorld()
        // Puxar 1 (r09) already pairs the curl with the rope pushdown: undoing it gives the independent order.
        val paired = world.workout(PULL1).exercises.first { it.exerciseId == "barbell-curl" }
        val before = world.workouts.undoSuperset(PULL1, paired.id).ok().exercises
        assertTrue(before.all { it.supersetGroup == null })
        val curl = before.first { it.exerciseId == "barbell-curl" }
        world.workouts.superset(PULL1, curl.id, withAbove = false).ok()
        val undone = world.workouts.undoSuperset(PULL1, curl.id).ok().exercises
        assertEquals(before, undone, "independent again, in the same order")
        assertTrue(undone.all { it.supersetGroup == null })
    }

    @Test
    fun `(RF-SAU-TREINO-013) C03 Descanso do superset`() {
        val w = HealthWorld().workout(PULL1)
        val pair = listOf(w.exercises[0].copy(restSeconds = 60, supersetGroup = 1), w.exercises[1].copy(restSeconds = 90, supersetGroup = 1))
        assertEquals(150, Workouts.supersetRest(pair), "2:30, after the last exercise of the group")
        val alone = pair.map { it.copy(supersetGroup = null) }
        val rounds = pair.maxOf { it.sets.size }
        assertEquals(Workouts.estimatedSeconds(alone) - alone.sumOf { it.sets.size * it.restSeconds } + rounds * 150, Workouts.estimatedSeconds(pair), "the rest counts once per round")
    }
}
