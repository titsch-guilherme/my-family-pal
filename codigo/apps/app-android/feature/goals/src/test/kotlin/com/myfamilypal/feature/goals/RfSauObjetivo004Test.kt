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

/** RF-SAU-OBJETIVO-004: edit a goal. */
class RfSauObjetivo004Test {
    @get:Rule val main = MainDispatcherRule()

    @Test
    fun `(RF-SAU-OBJETIVO-004) C01 Alterar alvo`() = runTest(main.dispatcher) {
        val w = World()
        val history = w.snapshot().history("guilherme", FakeState.WEIGHT)
        val goal = w.goal("g-weight")
        w.useCases.updateGoal(UpdateGoalCommand("g-weight", target = 80.0), goal.initialValue).ok()
        val s = w.snapshot()
        assertEquals(80.0, s.goal("g-weight")!!.target)
        assertEquals(GoalRules.percent(86.0, 80.0, 81.4), GoalRules.progress(s.goal("g-weight")!!, s).percent)
        assertEquals(history, s.history("guilherme", FakeState.WEIGHT))
    }

    @Test
    fun `(RF-SAU-OBJETIVO-004) C02 Tipo e unidade`() = runTest(main.dispatcher) {
        val w = World()
        val before = w.goal("g-weight")
        w.useCases.updateGoal(UpdateGoalCommand("g-weight", title = "Chegar a 79 kg", target = 79.0), before.initialValue).ok()
        val after = w.goal("g-weight")
        assertEquals(before.type, after.type)
        assertEquals(before.metric, after.metric)
        assertEquals(before.metric.unitSymbol, after.metric.unitSymbol)
    }
}
