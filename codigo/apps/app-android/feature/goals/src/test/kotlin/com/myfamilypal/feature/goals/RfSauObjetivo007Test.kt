package com.myfamilypal.feature.goals

import com.myfamilypal.core.common.code
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.goals.adapters.inbound.GoalDialog
import com.myfamilypal.feature.goals.adapters.inbound.GoalsViewModel
import com.myfamilypal.feature.goals.adapters.inbound.HealthEffect
import com.myfamilypal.feature.goals.adapters.outbound.FakeHealthGateway.FakeState
import com.myfamilypal.feature.goals.domain.CatalogMetric
import com.myfamilypal.feature.goals.domain.CreateGoalCommand
import com.myfamilypal.feature.goals.domain.GoalRules
import com.myfamilypal.feature.goals.domain.GoalStatus
import com.myfamilypal.feature.goals.domain.GoalType
import com.myfamilypal.feature.goals.domain.HealthAccess
import com.myfamilypal.feature.goals.domain.HealthErrors
import com.myfamilypal.feature.goals.domain.PerformanceMetric
import com.myfamilypal.feature.goals.domain.UpdateGoalCommand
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
}
