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

/** RF-SAU-PROGRESSO-003: correct an entry. */
class RfSauProgresso003Test {
    @get:Rule val main = MainDispatcherRule()

    @Test
    fun `(RF-SAU-PROGRESSO-003) C01 Correção`() = runTest(main.dispatcher) {
        val w = World()
        val id = w.useCases.recordProgress(RecordProgressCommand("guilherme", FakeState.WEIGHT, 28.4, w.state.today)).ok()
        val vm = ProgressViewModel(w.useCases)
        vm.startGoal("g-weight", null)
        advanceUntilIdle()
        vm.openEntry(id)
        assertIs<ProgressSheet.Entry>(vm.sheet.value)
        vm.updateForm { it.copy(value = "82,4") }
        vm.saveEntry()
        advanceUntilIdle()
        val s = vm.snapshotNow()
        assertEquals(82.4, s.entry(id)!!.value)
        assertEquals(82.4, GoalRules.progress(s.goal("g-weight")!!, s).current)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-003) C02 Dependente com conta vinculada`() = runTest(main.dispatcher) {
        val w = World(viewer = "theo")
        val entry = w.state.entries.first { it.memberId == "theo" }
        val vm = ProgressViewModel(w.useCases)
        vm.startGoal("g-theo-swim", null)
        advanceUntilIdle()
        assertFalse(vm.canEditEntries("theo"))
        vm.openEntry(entry.id)
        assertNull(vm.sheet.value)
        assertIs<MfpError.Forbidden>(w.useCases.updateEntry(entry.id, 40.0, entry.date, null).error())
    }
}
