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

/** RF-SAU-PROGRESSO-005: record a measure without a goal. */
class RfSauProgresso005Test {
    @get:Rule val main = MainDispatcherRule()

    @Test
    fun `(RF-SAU-PROGRESSO-005) C01 Registro só no histórico`() = runTest(main.dispatcher) {
        val w = World { goals.removeAll { it.metric == FakeState.WEIGHT } }
        val vm = ProgressViewModel(w.useCases)
        vm.startMeasure("body-weight", null)
        advanceUntilIdle()
        vm.openRecord()
        vm.updateForm { it.copy(value = "77,4") }
        vm.saveRecord()
        advanceUntilIdle()
        assertTrue(vm.activeGoals(vm.snapshotNow()).isEmpty())
        assertEquals(77.4, vm.history(vm.snapshotNow()).first().value)
        vm.dismissSuggestion()
        advanceUntilIdle()
        assertEquals(77.4, vm.history(vm.snapshotNow()).first().value)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-005) C02 Objetivo criado depois`() = runTest(main.dispatcher) {
        val w = World { goals.removeAll { it.metric == FakeState.WEIGHT } }
        w.useCases.recordProgress(RecordProgressCommand("guilherme", FakeState.WEIGHT, 77.4, w.state.today)).ok()
        val before = w.snapshot().history("guilherme", FakeState.WEIGHT).size
        val vm = GoalsViewModel(w.useCases)
        vm.start(null)
        advanceUntilIdle()
        vm.startCreate()
        vm.next()
        assertEquals("77,4", vm.create.value?.initial)
        vm.updateCreate { it.copy(target = "75") }
        vm.submitCreate("Chegar a 75 kg")
        advanceUntilIdle()
        val s = vm.snapshotNow()
        val goal = s.goals.single { it.title == "Chegar a 75 kg" }
        assertEquals(77.4, goal.initialValue)
        assertEquals(before, GoalRules.progress(goal, s).entries.size)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-005) C03 Com objetivo ativo da mesma medida`() = runTest(main.dispatcher) {
        val w = World()
        val second = w.useCases.createGoal(CreateGoalCommand("guilherme", GoalType.BodyWeight, FakeState.WEIGHT, "Chegar a 80 kg", 81.4, 80.0, null)).ok()
        w.useCases.recordProgress(RecordProgressCommand("guilherme", FakeState.WEIGHT, 77.4, w.state.today)).ok()
        val s = w.snapshot()
        assertEquals(77.4, GoalRules.progress(s.goal("g-weight")!!, s).current)
        assertEquals(77.4, GoalRules.progress(s.goal(second)!!, s).current)
    }
}
