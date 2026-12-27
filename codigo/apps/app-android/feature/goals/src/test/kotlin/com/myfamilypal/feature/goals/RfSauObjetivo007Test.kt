package com.myfamilypal.feature.goals

import com.myfamilypal.core.common.code
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.goals.adapters.inbound.GoalDialog
import com.myfamilypal.feature.goals.adapters.inbound.GoalsViewModel
import com.myfamilypal.feature.goals.adapters.inbound.HealthEffect
import com.myfamilypal.feature.goals.fake.FakeHealthGateway.FakeState
import com.myfamilypal.feature.goals.domain.CatalogMetric
import com.myfamilypal.feature.goals.domain.CreateGoalCommand
import com.myfamilypal.feature.goals.domain.GoalRules
import com.myfamilypal.feature.goals.domain.GoalStatus
import com.myfamilypal.feature.goals.domain.GoalType
import com.myfamilypal.feature.goals.domain.HealthAccess
import com.myfamilypal.feature.goals.domain.HealthErrors
import com.myfamilypal.feature.goals.domain.PerformanceMetric
import com.myfamilypal.feature.goals.domain.UpdateGoalCommand
import com.myfamilypal.feature.goals.adapters.inbound.ProgressViewModel
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** RF-SAU-OBJETIVO-007: manage a dependent's goals. */
class RfSauObjetivo007Test {
    @get:Rule val main = MainDispatcherRule()

    @Test
    fun `(RF-SAU-OBJETIVO-007) C01 Responsável cria o objetivo`() = runTest(main.dispatcher) {
        val w = World()
        val id = w.useCases.createGoal(CreateGoalCommand("theo", GoalType.BodyWeight, FakeState.WEIGHT, "Ganhar massa: 56 kg", 52.0, 56.0, null)).ok()
        assertEquals("theo", w.goal(id).memberId)
        assertEquals(GoalStatus.Active, w.goal(id).status)
    }

    @Test
    fun `(RF-SAU-OBJETIVO-007) C02 Aviso de saúde`() = runTest(main.dispatcher) {
        val vm = GoalsViewModel(World().useCases)
        vm.start("theo")
        advanceUntilIdle()
        vm.startCreate()
        assertEquals(GoalDialog.DependentWarning("theo"), vm.dialog.value)
        assertNull(vm.create.value)
        vm.acceptWarning()
        assertEquals(1, vm.create.value?.step)
    }

    @Test
    fun `(RF-SAU-OBJETIVO-007) C02 Aviso de saúde - Entendi holds for the same dependent on every screen until the session ends (DEC-2297)`() = runTest(main.dispatcher) {
        val w = World()
        val goals = GoalsViewModel(w.useCases)
        goals.start("theo")
        advanceUntilIdle()
        goals.startCreate()
        goals.acceptWarning()

        val progress = ProgressViewModel(w.useCases)
        progress.startGoal("g-theo-swim", "theo")
        advanceUntilIdle()
        progress.startEdit("g-theo-swim")
        assertNull(progress.dialog.value)
        assertEquals("g-theo-swim", progress.edit.value?.first)

        // Whoever signs in next has not read it.
        w.useCases.forgetSaved()
        val next = GoalsViewModel(w.useCases)
        next.start("theo")
        advanceUntilIdle()
        next.startCreate()
        assertEquals(GoalDialog.DependentWarning("theo"), next.dialog.value)
    }

    @Test
    fun `(RF-SAU-OBJETIVO-007) C03 Dependente com conta vinculada`() = runTest(main.dispatcher) {
        val w = World(viewer = "theo")
        val vm = GoalsViewModel(w.useCases)
        vm.start(null)
        advanceUntilIdle()
        assertEquals(listOf("g-theo-swim"), vm.goals(vm.snapshotNow()).map { it.goal.id })
        assertTrue(vm.canManage("theo"))
        w.useCases.updateGoal(UpdateGoalCommand("g-theo-swim", target = 60.0), 25.0).ok()
        assertEquals(60.0, w.goal("g-theo-swim").target)
    }

    @Test
    fun `(RF-SAU-OBJETIVO-007) C01 Responsável edita, conclui, arquiva e exclui o objetivo do dependente`() = runTest(main.dispatcher) {
        val w = World()
        val vm = ProgressViewModel(w.useCases)
        vm.startGoal("g-theo-swim", "theo")
        advanceUntilIdle()
        // "Mais ações" on Theo's goal opens the same actions as the guardian's own goals (acoesDependente).
        assertTrue(vm.canManage("theo"))
        vm.openActions("g-theo-swim")
        assertEquals("g-theo-swim", vm.sheetGoal.value)
        vm.archive("g-theo-swim")
        advanceUntilIdle()
        assertEquals(GoalStatus.Archived, w.goal("g-theo-swim").status)
        w.useCases.updateGoal(UpdateGoalCommand("g-theo-swim", status = GoalStatus.Completed), 35.0).ok()
        assertEquals(GoalStatus.Completed, w.goal("g-theo-swim").status)
        assertTrue(HealthAccess.canDeleteGoal(w.state.members.first { it.id == "guilherme" }, w.state.members.first { it.id == "theo" }))
        advanceUntilIdle()
        vm.requestDelete("g-theo-swim")
        // Theo's goal has 4 records: the reinforced confirmation needs "Entendi" (RF-SAU-OBJETIVO-005).
        vm.setUnderstood(true)
        vm.confirmDelete()
        advanceUntilIdle()
        assertNull(w.state.goals.firstOrNull { it.id == "g-theo-swim" })
    }

    @Test
    fun `(RF-SAU-OBJETIVO-007) C03 Dependente com conta não exclui o próprio objetivo`() = runTest(main.dispatcher) {
        val w = World(viewer = "theo")
        val theo = w.state.members.first { it.id == "theo" }
        assertTrue(HealthAccess.canManageGoals(theo, theo))
        assertFalse(HealthAccess.canDeleteGoal(theo, theo))
    }
}
