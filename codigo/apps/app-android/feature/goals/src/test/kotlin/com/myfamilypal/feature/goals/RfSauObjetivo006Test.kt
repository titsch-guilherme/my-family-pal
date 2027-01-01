package com.myfamilypal.feature.goals

import com.myfamilypal.core.common.code
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.goals.adapters.inbound.GoalDialog
import com.myfamilypal.feature.goals.adapters.inbound.GoalsViewModel
import com.myfamilypal.feature.goals.adapters.inbound.HealthEffect
import com.myfamilypal.feature.goals.adapters.inbound.HealthMessage
import com.myfamilypal.feature.goals.adapters.inbound.ProgressViewModel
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
import kotlinx.coroutines.flow.first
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

/** RF-SAU-OBJETIVO-006: delete a goal. */
class RfSauObjetivo006Test {
    @get:Rule val main = MainDispatcherRule()

    @Test
    fun `(RF-SAU-OBJETIVO-006) C01 Objetivo sem registros além do inicial`() = runTest(main.dispatcher) {
        val w = World { entries.removeAll { it.metric == FakeState.WAIST && it.id != "e-waist-start" } }
        val vm = GoalsViewModel(w.useCases)
        vm.start(null)
        advanceUntilIdle()
        val goal = vm.snapshotNow().goal("g-waist")!!
        assertEquals(GoalRules.DeleteConfirmation.Simple, GoalRules.deleteConfirmation(goal.entryCount))
        vm.requestDelete("g-waist")
        vm.confirmDelete()
        advanceUntilIdle()
        assertNull(w.state.goals.firstOrNull { it.id == "g-waist" })
        assertNull(w.state.entries.firstOrNull { it.id == "e-waist-start" })
    }

    @Test
    fun `(RF-SAU-OBJETIVO-006) C01 Objetivo sem registros além do inicial - entries from before the goal are not counted and stay (DIV-2093)`() = runTest(main.dispatcher) {
        val w = World()
        val vm = GoalsViewModel(w.useCases)
        vm.start(null)
        advanceUntilIdle()
        val waist = w.state.entries.filter { it.metric == FakeState.WAIST }.map { it.id }
        assertTrue(waist.size > 1)
        vm.requestDelete("g-waist")
        vm.confirmDelete()
        advanceUntilIdle()
        assertNull(w.state.goals.firstOrNull { it.id == "g-waist" }, "the simple confirmation is enough")
        assertEquals(waist - "e-waist-start", w.state.entries.filter { it.metric == FakeState.WAIST }.map { it.id })
    }

    @Test
    fun `(RF-SAU-OBJETIVO-006) C02 Objetivo com histórico`() = runTest(main.dispatcher) {
        val w = World()
        val vm = GoalsViewModel(w.useCases)
        vm.start(null)
        advanceUntilIdle()
        val goal = vm.snapshotNow().goal("g-weight")!!
        val count = goal.entryCount
        assertTrue(count > 1)
        assertEquals(GoalRules.DeleteConfirmation.Reinforced, GoalRules.deleteConfirmation(count))
        vm.requestDelete("g-weight")
        vm.confirmDelete()
        advanceUntilIdle()
        assertTrue(w.state.goals.any { it.id == "g-weight" }, "reinforced confirmation needs the box ticked")
        vm.setUnderstood(true)
        vm.confirmDelete()
        advanceUntilIdle()
        assertFalse(w.state.goals.any { it.id == "g-weight" })
        assertTrue(w.state.entries.none { it.metric == FakeState.WEIGHT && it.memberId == "guilherme" })
    }

    @Test
    fun `(RF-SAU-OBJETIVO-006) the goal's screen keeps the goal while it closes, after the goal is deleted`() = runTest(main.dispatcher) {
        val w = World()
        val vm = ProgressViewModel(w.useCases)
        vm.startGoal("g-waist", null)
        advanceUntilIdle()
        vm.requestDelete("g-waist")
        vm.confirmDelete()
        advanceUntilIdle()
        assertNull(w.state.goals.firstOrNull { it.id == "g-waist" })
        assertEquals(HealthEffect.BackSaying(HealthMessage.GoalDeleted), vm.effect.first())
        assertEquals("g-waist", vm.goal(vm.snapshotNow())?.id)
    }
}
