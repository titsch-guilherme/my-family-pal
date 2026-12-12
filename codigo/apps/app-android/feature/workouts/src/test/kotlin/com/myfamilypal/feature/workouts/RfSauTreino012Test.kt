package com.myfamilypal.feature.workouts

import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsPlanViewModel
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.LEGS1
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.domain.Workouts
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-SAU-TREINO-012: reorder the exercises (TreinosPlano · acoes). */
class RfSauTreino012Test {
    @get:Rule val main = MainDispatcherRule()

    @Test
    fun `(RF-SAU-TREINO-012) C01 Arrastar`() = runTest {
        // The handle reorders by the same rule as the menu; dragging is a gesture over Workouts.move.
        val w = HealthWorld().workout(PULL1)
        val moved = Workouts.move(w.exercises, w.exercises[1].id, up = true)
        assertEquals(listOf(w.exercises[1], w.exercises[0]), moved.take(2))
        assertEquals(Workouts.estimatedSeconds(w.exercises), Workouts.estimatedSeconds(moved), "the estimated duration does not change")
    }

    @Test
    fun `(RF-SAU-TREINO-012) C02 Reordenar sem arrastar (acessibilidade)`() = runTest(main.dispatcher) {
        val world = HealthWorld()
        world.store.plans.getValue("m-guilherme").let { world.store.plans["m-guilherme"] = it.copy(lastDonePosition = 0) }
        val vm = WorkoutsPlanViewModel(world.workouts, world.exercises)
        vm.load()
        advanceUntilIdle()
        val before = world.workout(PULL1).exercises
        vm.move(before[2].id, up = false)
        advanceUntilIdle()
        assertEquals(listOf(before[0], before[1], before[3], before[2]), world.workout(PULL1).exercises.take(4), "\"Mover para baixo\"")
        vm.move(before[2].id, up = true)
        advanceUntilIdle()
        assertEquals(before, world.workout(PULL1).exercises, "\"Mover para cima\"")
    }

    @Test
    fun `(RF-SAU-TREINO-012) C03 Superset se move junto`() {
        val list = HealthWorld().workout(LEGS1).exercises
        val thrust = list.first { it.exerciseId == "barbell-hip-thrust" }
        val moved = Workouts.move(list, thrust.id, up = true)
        val i = moved.indexOfFirst { it.id == thrust.id }
        assertEquals(listOf("barbell-hip-thrust", "crunch"), moved.subList(i, i + 2).map { it.exerciseId }, "both move together")
        assertEquals("lying-leg-curl", moved[i + 2].exerciseId)
    }
}
