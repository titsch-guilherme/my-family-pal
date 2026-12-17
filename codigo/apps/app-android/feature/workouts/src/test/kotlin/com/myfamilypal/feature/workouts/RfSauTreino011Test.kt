package com.myfamilypal.feature.workouts

import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.workouts.adapters.inbound.Load
import com.myfamilypal.feature.workouts.adapters.inbound.PlanOverlay
import com.myfamilypal.feature.workouts.adapters.inbound.PlanUi
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsPlanViewModel
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.LEGS1
import com.myfamilypal.feature.workouts.domain.SetTarget
import com.myfamilypal.feature.workouts.domain.TargetSummary
import com.myfamilypal.feature.workouts.domain.Workouts
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

/** RF-SAU-TREINO-011: target per set (TreinosPlano · dia, series). */
class RfSauTreino011Test {
    @get:Rule val main = MainDispatcherRule()

    private val row = HealthWorld().workout("w-pull1").exercises.first { it.exerciseId == "barbell-bent-over-row" }

    @Test
    fun `(RF-SAU-TREINO-011) C01 Series diferentes`() {
        val e = row.copy(sets = listOf(13, 9, 11, 11).map { SetTarget(reps = it, loadKg = 40.0) })
        val s = assertIs<TargetSummary.PerSet>(Workouts.summary(e))
        assertEquals(4 to listOf(13, 9, 11, 11), s.sets to s.values, "\"4 × 13, 9, 11, 11\"")
    }

    @Test
    fun `(RF-SAU-TREINO-011) C02 Series iguais`() {
        val e = row.copy(sets = List(3) { SetTarget(reps = 12, loadKg = 14.0) })
        assertEquals(TargetSummary.Uniform(3, 12, null, 14.0, 14.0), Workouts.summary(e), "\"3 × 12 · 14 kg\"")
    }

    @Test
    fun `(RF-SAU-TREINO-011) C03 Ajuste em lote`() = runTest(main.dispatcher) {
        val world = HealthWorld()
        val vm = WorkoutsPlanViewModel(world.workouts, world.exercises)
        vm.load()
        advanceUntilIdle()
        vm.openDay(2)
        val press = world.workout(LEGS1).exercises.first { it.exerciseId == "leg-press-45" }
        vm.editSets(press.id)
        vm.toggleApply()
        vm.setLoad(0, "160")
        assertEquals(listOf("160", "160", "160"), assertIs<PlanOverlay.Sets>(assertIs<Load.Ready<PlanUi>>(vm.state.value).value.overlay).loads)
        vm.saveSets()
        advanceUntilIdle()
        assertEquals(List(3) { 160.0 }, world.workout(LEGS1).exercises.first { it.id == press.id }.sets.map { it.loadKg })
        assertEquals(List(3) { SetTarget(12, null, 40.0) }.map { it.loadKg }, Workouts.applyLoadToNext(List(3) { SetTarget(12) }.toMutableList().also { it[0] = SetTarget(12, loadKg = 40.0) }, 0).map { it.loadKg })
    }

    /** The sets sheet asks before discarding a set added or removed and the "apply" box, not only what was typed (DEC-631). */
    @Test
    fun `(RF-APP-TELA-002) C06 Serie incluida ou caixa marcada conta como mudanca`() = runTest(main.dispatcher) {
        val world = HealthWorld()
        val vm = WorkoutsPlanViewModel(world.workouts, world.exercises)
        vm.load()
        advanceUntilIdle()
        vm.openDay(2)
        val press = world.workout(LEGS1).exercises.first { it.exerciseId == "leg-press-45" }
        fun changed() = vm.setsChanged(assertIs<PlanOverlay.Sets>(assertIs<Load.Ready<PlanUi>>(vm.state.value).value.overlay), press)
        vm.editSets(press.id)
        vm.focusSet(1)
        assertEquals(false, changed(), "entrar num campo nao muda nada")
        vm.addSet()
        assertEquals(true, changed(), "serie incluida")
        vm.removeSet(press.sets.size)
        assertEquals(false, changed(), "voltou ao que era")
        vm.toggleApply()
        assertEquals(true, changed(), "caixa marcada")
    }
}
