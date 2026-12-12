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

/** RF-SAU-OBJETIVO-003: see a goal's progress. */
class RfSauObjetivo003Test {
    @get:Rule val main = MainDispatcherRule()

    @Test
    fun `(RF-SAU-OBJETIVO-003) C01 Andamento`() {
        assertEquals(45, GoalRules.percent(86.0, 78.0, 82.4))
        assertEquals(4.4, GoalRules.remaining(86.0, 78.0, 82.4))
        assertFalse(GoalRules.reached(86.0, 78.0, 82.4))
    }

    @Test
    fun `(RF-SAU-OBJETIVO-003) C02 Alvo ultrapassado`() = runTest(main.dispatcher) {
        assertEquals(100, GoalRules.percent(86.0, 78.0, 77.5))
        assertTrue(GoalRules.reached(86.0, 78.0, 77.5))
        val w = World()
        w.useCases.recordProgress(com.myfamilypal.feature.goals.domain.RecordProgressCommand("guilherme", FakeState.WEIGHT, 77.5, w.state.today)).ok()
        val vm = GoalsViewModel(w.useCases)
        vm.start(null)
        advanceUntilIdle()
        vm.openGoal("g-weight")
        assertEquals(GoalDialog.Reached("g-weight"), vm.dialog.value)
    }

    @Test
    fun `(RF-SAU-OBJETIVO-003) C03 Prazo`() {
        val goal = World().goal("g-weight")
        assertEquals(LocalDate.of(2027, 3, 31), goal.deadline)
        assertEquals(113L, GoalRules.daysLeft(goal.deadline!!, FakeState.TODAY))
    }

    @Test
    fun `(RF-SAU-OBJETIVO-003) C03 Prazo da cintura e prazo vencido`() {
        val waist = World().goal("g-waist")
        assertEquals(LocalDate.of(2027, 2, 28), waist.deadline)
        assertEquals(82L, GoalRules.daysLeft(waist.deadline!!, FakeState.TODAY))
        assertEquals(1L, GoalRules.daysLeft(FakeState.TODAY.plusDays(1), FakeState.TODAY))
        assertTrue(GoalRules.daysLeft(FakeState.TODAY.minusDays(1), FakeState.TODAY) < 0)
    }
}
