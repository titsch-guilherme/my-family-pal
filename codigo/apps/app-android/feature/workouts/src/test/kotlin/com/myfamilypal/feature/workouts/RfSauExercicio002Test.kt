package com.myfamilypal.feature.workouts

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseDetailViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.HealthEffect
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULLOVER
import com.myfamilypal.feature.workouts.domain.Muscles
import com.myfamilypal.feature.workouts.domain.Strength
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNotNull
import kotlin.test.assertTrue

/** RF-SAU-EXERCICIO-002: exercise detail (BibliotecaExercicios · detalhe). */
class RfSauExercicio002Test {
    @get:Rule val portuguese = PortugueseRule()
    @get:Rule val main = MainDispatcherRule()

    @Test
    fun `(RF-SAU-EXERCICIO-002) C01 Detalhe de um exercicio base`() = runTest {
        val o = HealthWorld().exercises.overview(PULLOVER, GUILHERME).ok()
        assertEquals("Pullover com halter", o.exercise.name)
        assertEquals(listOf(Muscles.BACK, Muscles.CHEST), o.exercise.primaryMuscles, "primary groups on the muscle map")
        assertTrue(o.exercise.steps.isNotEmpty(), "execution steps")
        assertEquals("dumbbell_pair", o.exercise.equipment, "pullover with a dumbbell pair (ART-EXERCICIOS r09)")
        // The disclaimer ("exercises_disclaimer") is part of every detail; it is checked in the detail captures.
    }

    @Test
    fun `(RF-SAU-EXERCICIO-002) C02 Atalho para o historico`() = runTest(main.dispatcher) {
        val world = HealthWorld()
        val o = world.exercises.overview(PULLOVER, GUILHERME).ok()
        val last = assertNotNull(o.last)
        assertEquals(LocalDate.of(2026, 12, 2), last.date, "the last session")
        assertEquals(Strength.sessionOneRepMax(last.sets), o.lastOneRepMax, "estimated 1RM of that session")
        val vm = ExerciseDetailViewModel(world.exercises, world.workouts)
        vm.load(PULLOVER, GUILHERME)
        advanceUntilIdle()
        vm.history()
        assertEquals(MfpRoute.ExerciseHistory(PULLOVER, GUILHERME), assertIs<HealthEffect.Navigate>(vm.effect.first()).route, "\"Ver histórico\"")
    }
}
