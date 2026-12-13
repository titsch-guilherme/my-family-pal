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

/** RF-SAU-PROGRESSO-001: record progress on a goal. */
class RfSauProgresso001Test {
    @get:Rule val main = MainDispatcherRule()

    @Test
    fun `(RF-SAU-PROGRESSO-001) C01 Registro válido`() = runTest(main.dispatcher) {
        val w = World()
        val vm = ProgressViewModel(w.useCases)
        vm.startGoal("g-weight", null)
        advanceUntilIdle()
        vm.openRecord()
        vm.updateForm { it.copy(value = "80,9") }
        vm.saveRecord()
        advanceUntilIdle()
        assertNull(vm.sheet.value)
        val s = vm.snapshotNow()
        val p = GoalRules.progress(s.goal("g-weight")!!, s)
        assertEquals(80.9, p.current)
        assertEquals(GoalRules.percent(86.0, 78.0, 80.9), p.percent)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-001) C02 Data futura`() = runTest(main.dispatcher) {
        val w = World()
        val error = w.useCases.recordProgress(RecordProgressCommand("guilherme", FakeState.WEIGHT, 80.9, w.state.today.plusDays(1))).error()
        assertEquals(HealthErrors.FUTURE_DATE, error.code)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-001) C03 Valor inválido`() = runTest(main.dispatcher) {
        val w = World()
        listOf(null, 0.0, -1.0).forEach { v ->
            assertEquals(listOf(HealthErrors.VALUE_NOT_POSITIVE), w.useCases.validateEntry(v, w.state.today))
        }
        assertEquals(HealthErrors.VALUE_NOT_POSITIVE, w.useCases.recordProgress(RecordProgressCommand("guilherme", FakeState.WEIGHT, 0.0, w.state.today)).error().code)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-001) C04 Registro em data anterior`() = runTest(main.dispatcher) {
        val w = World()
        val id = w.useCases.recordProgress(RecordProgressCommand("guilherme", FakeState.WEIGHT, 83.0, w.state.today.minusWeeks(2))).ok()
        val s = w.snapshot()
        val history = s.history("guilherme", FakeState.WEIGHT)
        assertEquals(history.sortedByDescending { it.date }, history)
        assertTrue(history.any { it.id == id })
        assertEquals(81.4, GoalRules.progress(s.goal("g-weight")!!, s).current)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-001) C05 Alvo atingido`() = runTest(main.dispatcher) {
        val vm = ProgressViewModel(World().useCases)
        vm.startGoal("g-weight", null)
        advanceUntilIdle()
        vm.openRecord()
        vm.updateForm { it.copy(value = "77,8") }
        vm.saveRecord()
        advanceUntilIdle()
        assertEquals(GoalDialog.Reached("g-weight"), vm.dialog.value)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-001) C01 Registro válido com nota`() = runTest(main.dispatcher) {
        val w = World()
        val vm = ProgressViewModel(w.useCases)
        vm.startGoal("g-weight", null)
        advanceUntilIdle()
        vm.openRecord()
        vm.updateForm { it.copy(value = "80,9", note = "depois do treino") }
        vm.saveRecord()
        advanceUntilIdle()
        val saved = w.state.entries.last { it.metric == FakeState.WEIGHT }
        assertEquals(80.9, saved.value)
        assertEquals("depois do treino", saved.note)
        assertEquals(w.state.today, saved.date)
    }
}
