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

/** RF-SAU-PROGRESSO-004: delete an entry. */
class RfSauProgresso004Test {
    @get:Rule val main = MainDispatcherRule()

    @Test
    fun `(RF-SAU-PROGRESSO-004) C01 Exclusão confirmada`() = runTest(main.dispatcher) {
        val w = World()
        val vm = ProgressViewModel(w.useCases)
        vm.startGoal("g-weight", null)
        advanceUntilIdle()
        val latest = vm.history(vm.snapshotNow()).first()
        vm.openEntry(latest.id)
        vm.requestDeleteEntry()
        assertEquals(latest.id, vm.deleteEntry.value)
        vm.confirmDeleteEntry()
        advanceUntilIdle()
        val s = vm.snapshotNow()
        assertNull(s.entry(latest.id))
        assertEquals(s.history("guilherme", FakeState.WEIGHT).first().value, GoalRules.progress(s.goal("g-weight")!!, s).current)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-004) C02 Registro inicial`() = runTest(main.dispatcher) {
        val w = World()
        val vm = ProgressViewModel(w.useCases)
        vm.startGoal("g-weight", null)
        advanceUntilIdle()
        vm.openEntry("e-weight-start")
        assertTrue((vm.sheet.value as ProgressSheet.Entry).initial)
        vm.requestDeleteEntry()
        assertNull(vm.deleteEntry.value)
        assertEquals(HealthErrors.INITIAL_ENTRY, w.useCases.deleteEntry("e-weight-start").error().code)
    }
}
