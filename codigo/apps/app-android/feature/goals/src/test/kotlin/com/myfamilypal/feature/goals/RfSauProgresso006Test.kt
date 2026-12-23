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
import com.myfamilypal.feature.goals.fake.FakeHealthGateway.FakeState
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
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlin.test.assertTrue
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule

/** RF-SAU-PROGRESSO-006: record progress for a dependent, and the dependent with an account for themself. */
class RfSauProgresso006Test {
    @get:Rule val main = MainDispatcherRule()

    @Test
    fun `(RF-SAU-PROGRESSO-006) C01 Responsável registra`() = runTest(main.dispatcher) {
        val w = World()
        val id = w.useCases.recordProgress(RecordProgressCommand("m-theo", FakeState.SWIM_CONTINUOUS, 40.0, w.state.today)).ok()
        assertEquals("m-guilherme", w.state.entries.single { it.id == id }.authorId)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-006) C02 Dependente com conta registra o próprio`() = runTest(main.dispatcher) {
        val w = World(viewer = "m-theo")
        val id = w.useCases.recordProgress(RecordProgressCommand("m-theo", FakeState.SWIM_CONTINUOUS, 40.0, w.state.today)).ok()
        assertEquals("m-theo", w.state.entries.single { it.id == id }.authorId)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-006) C03 Dependente não registra de outro`() = runTest(main.dispatcher) {
        val w = World(viewer = "m-theo")
        assertIs<MfpError.Forbidden>(w.useCases.recordProgress(RecordProgressCommand("m-guilherme", FakeState.WEIGHT, 80.0, w.state.today)).error())
    }

    @Test
    fun `(RF-SAU-PROGRESSO-006) C04 Quem não é da família`() = runTest(main.dispatcher) {
        // DIV-015: every active adult of the family is Theo's guardian, so an adult without a relation is one outside
        // his family: Theo is not among Marina's members and the record is refused.
        val w = World(viewer = "m-marina1") { members.removeAll { it.id == "m-theo" } }
        val error = w.useCases.recordProgress(RecordProgressCommand("m-theo", FakeState.SWIM_CONTINUOUS, 40.0, w.state.today)).error()
        assertTrue(error is MfpError.NotFound || error is MfpError.Forbidden)
    }

    @Test
    fun `DIV-015 any active adult records for a dependent, not only the admin`() = runTest(main.dispatcher) {
        val w = World(viewer = "m-marina1")
        w.useCases.recordProgress(RecordProgressCommand("m-theo", FakeState.SWIM_CONTINUOUS, 40.0, w.state.today)).ok()
        assertTrue(w.snapshot().goals.any { it.memberId == "m-theo" })
    }
}
