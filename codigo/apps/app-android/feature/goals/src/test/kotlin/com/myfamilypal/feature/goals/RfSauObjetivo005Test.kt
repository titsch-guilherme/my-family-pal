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

/** RF-SAU-OBJETIVO-005: complete, archive and reactivate a goal. */
class RfSauObjetivo005Test {
    @get:Rule val main = MainDispatcherRule()

    @Test
    fun `(RF-SAU-OBJETIVO-005) C01 Alvo atingido`() = runTest(main.dispatcher) {
        val vm = GoalsViewModel(World().useCases)
        vm.start(null)
        advanceUntilIdle()
        vm.openGoal("g-swim-2k")
        assertEquals(GoalDialog.Reached("g-swim-2k"), vm.dialog.value)
        vm.dismissDialog()
        advanceUntilIdle()
        assertEquals(GoalStatus.Active, vm.snapshotNow().goal("g-swim-2k")!!.status)
        vm.openGoal("g-swim-2k")
        vm.acceptReached()
        advanceUntilIdle()
        assertEquals(GoalStatus.Completed, vm.snapshotNow().goal("g-swim-2k")!!.status)
    }

    @Test
    fun `(RF-SAU-OBJETIVO-005) C02 Arquivar`() = runTest(main.dispatcher) {
        val vm = GoalsViewModel(World().useCases)
        vm.start(null)
        advanceUntilIdle()
        val entries = vm.snapshotNow().history("guilherme", FakeState.WAIST)
        vm.archive("g-waist")
        advanceUntilIdle()
        assertFalse(vm.goals(vm.snapshotNow()).any { it.goal.id == "g-waist" })
        vm.selectTab(GoalStatus.Archived)
        assertTrue(vm.goals(vm.snapshotNow()).any { it.goal.id == "g-waist" })
        assertEquals(entries, vm.snapshotNow().history("guilherme", FakeState.WAIST))
    }

    @Test
    fun `(RF-SAU-OBJETIVO-005) C03 Reativar`() = runTest(main.dispatcher) {
        val w = World()
        w.useCases.reactivateGoal("g-bench").ok()
        w.useCases.reactivateGoal("g-weight-82").ok()
        assertEquals(GoalStatus.Active, w.goal("g-bench").status)
        assertEquals(GoalStatus.Active, w.goal("g-weight-82").status)
    }
}
