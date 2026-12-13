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

/** RF-SAU-OBJETIVO-001: list and see a member's goals. */
@Suppress("UNUSED_IMPORT")
class RfSauObjetivo001Test {
    @get:Rule val main = MainDispatcherRule()

    @Test
    fun `(RF-SAU-OBJETIVO-001) C01 Lista`() = runTest(main.dispatcher) {
        val vm = GoalsViewModel(World().useCases)
        vm.start(null)
        advanceUntilIdle()
        val goals = vm.goals(vm.snapshotNow())
        val weight = goals.first { it.goal.id == "g-weight" }
        val waist = goals.first { it.goal.id == "g-waist" }
        assertEquals(81.4, weight.current)
        assertEquals(78.0, weight.goal.target)
        assertEquals(58, weight.percent)
        assertEquals(90.5, waist.current)
        assertEquals(86.0, waist.goal.target)
        assertEquals(0, waist.percent)
        assertTrue(goals.all { it.goal.status == GoalStatus.Active })
    }

    @Test
    fun `(RF-SAU-OBJETIVO-001) C02 Sem objetivos`() = runTest(main.dispatcher) {
        val vm = GoalsViewModel(World { goals.removeAll { it.memberId == "marina" } }.useCases)
        vm.start("marina")
        advanceUntilIdle()
        assertTrue(vm.goals(vm.snapshotNow()).isEmpty())
        vm.startCreate()
        assertEquals(1, vm.create.value?.step)
    }

    @Test
    fun `(RF-SAU-OBJETIVO-001) C03 Outro adulto`() = runTest(main.dispatcher) {
        val world = World(viewer = "marina")
        val vm = GoalsViewModel(world.useCases)
        vm.start("guilherme")
        advanceUntilIdle()
        val s = vm.snapshotNow()
        assertTrue(HealthAccess.canView(s.viewer, s.member("guilherme")!!))
        assertEquals(world.state.goals.filter { it.memberId == "guilherme" && it.status == GoalStatus.Active }.map { it.id }, vm.goals(s).map { it.goal.id })
    }
}
