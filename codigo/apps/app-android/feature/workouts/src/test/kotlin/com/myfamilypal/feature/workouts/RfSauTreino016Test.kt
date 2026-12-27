package com.myfamilypal.feature.workouts

import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.workouts.adapters.inbound.Load
import com.myfamilypal.feature.workouts.adapters.inbound.PlanNotice
import com.myfamilypal.feature.workouts.adapters.inbound.PlanUi
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsPlanViewModel
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.MARINA
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.THEO
import com.myfamilypal.feature.workouts.domain.CopyScope
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNotEquals
import kotlin.test.assertTrue

/** RF-SAU-TREINO-016: copy a workout or a plan (TreinosPlano · copiar, copiado). */
class RfSauTreino016Test {
    @get:Rule val main = MainDispatcherRule()

    @Test
    fun `(RF-SAU-TREINO-016) C01 Copiar para outro adulto`() = runTest(main.dispatcher) {
        val world = HealthWorld()
        val source = world.store.plans.getValue(GUILHERME)
        val vm = WorkoutsPlanViewModel(world.workouts, world.exercises)
        vm.load()
        advanceUntilIdle()
        vm.openCopy()
        vm.chooseCopyTarget(MARINA)
        vm.copy()
        advanceUntilIdle()
        assertEquals(PlanNotice.Copied("Marina"), vm.notice.first())
        val copy = world.store.plans.getValue(MARINA)
        assertEquals(source.id, copy.copiedFrom)
        assertEquals("Guilherme", copy.builtBy, "the copy records it came from Guilherme")
        val workouts = copy.cycle.filterNotNull().map(world::workout)
        assertEquals(6, workouts.size)
        assertTrue(workouts.all { it.memberId == MARINA && it.lastSessionOn == null }, "no session history")
    }

    @Test
    fun `(RF-SAU-TREINO-016) C02 Copiar para um dependente`() = runTest {
        val world = HealthWorld()
        val id = world.workouts.copy(CopyScope.Workout, "w-legs1", THEO).ok().aggregateId
        val copy = world.workout(id)
        assertEquals(THEO, copy.memberId)
        assertTrue(copy.exercises.flatMap { it.sets }.all { it.loadKg == null }, "blank loads")
    }

    @Test
    fun `(RF-SAU-TREINO-016) C03 Copia independente`() = runTest {
        val world = HealthWorld()
        val id = world.workouts.copy(CopyScope.Workout, "w-legs1", MARINA).ok().aggregateId
        val before = world.workout(id)
        val e = world.workout("w-legs1").exercises.first()
        world.workouts.updateSets("w-legs1", e.id, e.sets.map { it.copy(loadKg = 100.0) }, e.restSeconds).ok()
        assertEquals(before, world.workout(id), "Marina's copy does not change")
        assertNotEquals(before.exercises.first().sets, world.workout("w-legs1").exercises.first().sets)
    }

    @Test
    fun `(RF-SAU-TREINO-016) C04 Sem permissao`() = runTest(main.dispatcher) {
        val world = HealthWorld().signInAs(THEO)
        val vm = WorkoutsPlanViewModel(world.workouts, world.exercises)
        vm.load()
        advanceUntilIdle()
        val o = assertIs<Load.Ready<PlanUi>>(vm.state.value).value.overview
        assertEquals(THEO, o.member.id)
        assertEquals(listOf(THEO), o.copyTargets.map { it.id }, "only their own profile, also when the workout is theirs (DIV-2290)")
        assertEquals(listOf(THEO), com.myfamilypal.feature.workouts.domain.HealthAccess.copyTargets(o.viewer, GUILHERME).map { it.id })
    }

    @Test
    fun `(RF-SAU-TREINO-016) C04 A copia para o proprio perfil aparece na tela`() = runTest(main.dispatcher) {
        val world = HealthWorld().signInAs(THEO)
        val vm = WorkoutsPlanViewModel(world.workouts, world.exercises)
        vm.load()
        advanceUntilIdle()
        val before = assertIs<Load.Ready<PlanUi>>(vm.state.value).value.overview.workouts
        vm.openWorkout(before.first().id)
        vm.openWorkoutActions()
        vm.copyWorkout()
        vm.copy()
        advanceUntilIdle()
        assertEquals(before.size + 1, assertIs<Load.Ready<PlanUi>>(vm.state.value).value.overview.workouts.size, "the copy is listed without leaving the screen")
    }
}
