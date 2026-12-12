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

/** RF-SAU-PROGRESSO-006: record progress for a dependent, and the dependent with an account for themself. */
class RfSauProgresso006Test {
    @get:Rule val main = MainDispatcherRule()

    @Test
    fun `(RF-SAU-PROGRESSO-006) C01 Responsável registra`() = runTest(main.dispatcher) {
        val w = World()
        val id = w.useCases.recordProgress(RecordProgressCommand("theo", FakeState.SWIM_CONTINUOUS, 40.0, w.state.today)).ok()
        assertEquals("guilherme", w.state.entries.single { it.id == id }.authorId)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-006) C02 Dependente com conta registra o próprio`() = runTest(main.dispatcher) {
        val w = World(viewer = "theo")
        val id = w.useCases.recordProgress(RecordProgressCommand("theo", FakeState.SWIM_CONTINUOUS, 40.0, w.state.today)).ok()
        assertEquals("theo", w.state.entries.single { it.id == id }.authorId)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-006) C03 Dependente não registra de outro`() = runTest(main.dispatcher) {
        val w = World(viewer = "theo")
        assertIs<MfpError.Forbidden>(w.useCases.recordProgress(RecordProgressCommand("guilherme", FakeState.WEIGHT, 80.0, w.state.today)).error())
    }

    @Test
    fun `(RF-SAU-PROGRESSO-006) C04 Adulto sem relação`() = runTest(main.dispatcher) {
        val w = World(viewer = "marina")
        assertIs<MfpError.Forbidden>(w.useCases.recordProgress(RecordProgressCommand("theo", FakeState.SWIM_CONTINUOUS, 40.0, w.state.today)).error())
    }
}
