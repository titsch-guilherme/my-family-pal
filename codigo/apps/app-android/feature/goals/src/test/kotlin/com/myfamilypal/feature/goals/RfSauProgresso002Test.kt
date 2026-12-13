package com.myfamilypal.feature.goals

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.code
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.goals.adapters.inbound.AssessmentChoice
import com.myfamilypal.feature.goals.adapters.inbound.AssessmentStep
import com.myfamilypal.feature.goals.adapters.inbound.AssessmentViewModel
import com.myfamilypal.feature.goals.adapters.inbound.GoalDialog
import com.myfamilypal.feature.goals.adapters.inbound.GoalsViewModel
import com.myfamilypal.feature.goals.adapters.inbound.ProgressSheet
import com.myfamilypal.feature.goals.adapters.inbound.ProgressViewModel
import com.myfamilypal.feature.goals.adapters.outbound.FakeHealthGateway.FakeState
import com.myfamilypal.feature.goals.domain.BodyAssessmentRules
import com.myfamilypal.feature.goals.domain.CatalogMetric
import com.myfamilypal.feature.goals.domain.CreateGoalCommand
import com.myfamilypal.feature.goals.domain.EntrySource
import com.myfamilypal.feature.goals.domain.GoalRules
import com.myfamilypal.feature.goals.domain.GoalType
import com.myfamilypal.feature.goals.domain.HealthErrors
import com.myfamilypal.feature.goals.domain.MeasureCatalog
import com.myfamilypal.feature.goals.domain.RecordAssessmentCommand
import com.myfamilypal.feature.goals.domain.RecordProgressCommand
import com.myfamilypal.feature.goals.domain.Sex
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** RF-SAU-PROGRESSO-002: history and chart. */
class RfSauProgresso002Test {
    @get:Rule val main = MainDispatcherRule()

    @Test
    fun `(RF-SAU-PROGRESSO-002) C01 Gráfico`() = runTest(main.dispatcher) {
        val vm = ProgressViewModel(World().useCases)
        vm.startGoal("g-weight", null)
        advanceUntilIdle()
        val s = vm.snapshotNow()
        val points = vm.chartEntries(s)
        assertTrue(points.size > 1)
        assertEquals(points.sortedBy { it.date }.map { it.id }.toSet(), points.map { it.id }.toSet())
        assertEquals(s.history("guilherme", FakeState.WEIGHT).first().id, points.maxBy { it.date }.id)
        assertEquals(78.0, vm.goal(s)!!.target)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-002) C02 Lista`() = runTest(main.dispatcher) {
        val vm = ProgressViewModel(World().useCases)
        vm.startGoal("g-weight", null)
        advanceUntilIdle()
        val entry = vm.history(vm.snapshotNow()).first { it.id == "e-weight-dec1" }
        assertEquals("marina", entry.authorId)
        assertEquals(81.6, entry.value)
        assertEquals(java.time.LocalDate.of(2026, 12, 1), entry.date)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-002) C03 Poucos dados`() = runTest(main.dispatcher) {
        val w = World { entries.removeAll { it.metric == FakeState.WEIGHT && it.id != "e-weight-start" } }
        val vm = ProgressViewModel(w.useCases)
        vm.startGoal("g-weight", null)
        advanceUntilIdle()
        assertEquals(1, vm.history(vm.snapshotNow()).size)
        assertEquals(1, vm.chartEntries(vm.snapshotNow()).size)
    }
}
