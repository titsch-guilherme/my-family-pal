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

/** RF-SAU-PROGRESSO-008: body fat estimated from skinfolds. */
class RfSauProgresso008Test {
    @get:Rule val main = MainDispatcherRule()

    private val male3 = mapOf("skinfold-chest" to 12.0, "skinfold-abdominal" to 22.5, "skinfold-thigh" to 15.0)

    @Test
    fun `(RF-SAU-PROGRESSO-008) C01 Estimativa a partir de 3 dobras`() = runTest(main.dispatcher) {
        val w = World()
        val id = w.useCases.recordAssessment(RecordAssessmentCommand("guilherme", "jackson-pollock-3-male", w.state.today, male3, Sex.Male, 30)).ok()
        val fat = w.state.entries.single { it.assessmentId == id && it.source == EntrySource.EstimatedFromSkinfolds }
        assertEquals(14.9, w.state.assessments.single { it.id == id }.estimatedBodyFatPercent)
        assertEquals(14.9, fat.value)
        assertEquals(CatalogMetric(BodyAssessmentRules.BODY_FAT_MEASURE), fat.metric)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-008) C02 Falta sexo ou idade`() = runTest(main.dispatcher) {
        val vm = AssessmentViewModel(World().useCases)
        vm.start(null)
        advanceUntilIdle()
        vm.update { it.copy(choice = AssessmentChoice.Skinfold3, step = AssessmentStep.Fields, values = mapOf("skinfold-chest" to "12,0", "skinfold-abdominal" to "22,5", "skinfold-thigh" to "15,0")) }
        assertTrue(vm.needsProfile(vm.snapshotNow()))
        vm.requestSave()
        vm.confirmSave()
        assertEquals(AssessmentStep.Profile, vm.form.value.step)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-008) C03 Dependente`() = runTest(main.dispatcher) {
        val w = World()
        val id = w.useCases.recordAssessment(RecordAssessmentCommand("theo", "jackson-pollock-3-male", w.state.today, male3, Sex.Male, 10)).ok()
        val a = w.state.assessments.single { it.id == id }
        assertNull(a.estimatedBodyFatPercent)
        assertEquals(3, w.state.entries.count { it.assessmentId == id })
        assertNull(BodyAssessmentRules.estimate("jackson-pollock-3-male", male3, Sex.Male, 30, dependent = true))
    }

    @Test
    fun `(RF-SAU-PROGRESSO-008) C04 Sempre estimado`() = runTest(main.dispatcher) {
        val w = World()
        val id = w.useCases.recordAssessment(RecordAssessmentCommand("guilherme", "jackson-pollock-3-male", w.state.today, male3, Sex.Male, 30)).ok()
        val calculated = w.state.entries.filter { it.assessmentId == id && it.metric == CatalogMetric(BodyAssessmentRules.BODY_FAT_MEASURE) }
        assertTrue(calculated.isNotEmpty())
        assertTrue(calculated.all { it.source == EntrySource.EstimatedFromSkinfolds })
    }
}
