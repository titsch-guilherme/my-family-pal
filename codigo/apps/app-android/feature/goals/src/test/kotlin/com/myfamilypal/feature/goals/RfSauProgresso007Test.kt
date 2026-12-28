package com.myfamilypal.feature.goals

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.code
import com.myfamilypal.feature.goals.domain.HealthSnapshot
import com.myfamilypal.feature.goals.domain.HealthGateway
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.goals.adapters.inbound.AssessmentChoice
import com.myfamilypal.feature.goals.adapters.inbound.AssessmentStep
import com.myfamilypal.feature.goals.adapters.inbound.AssessmentViewModel
import com.myfamilypal.feature.goals.adapters.inbound.GoalDialog
import com.myfamilypal.feature.goals.adapters.inbound.GoalsViewModel
import com.myfamilypal.feature.goals.adapters.inbound.HealthEffect
import com.myfamilypal.feature.goals.adapters.inbound.MeasurementsViewModel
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
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule

/** RF-SAU-PROGRESSO-007: record a body assessment. */
class RfSauProgresso007Test {
    @get:Rule val main = MainDispatcherRule()

    private val male3 = mapOf("skinfold-chest" to 12.0, "skinfold-abdominal" to 22.5, "skinfold-thigh" to 15.0)

    @Test
    fun `(RF-SAU-PROGRESSO-007) C01 Avaliação de 3 dobras`() = runTest(main.dispatcher) {
        val w = World()
        val vm = AssessmentViewModel(w.useCases)
        vm.start(null)
        advanceUntilIdle()
        vm.update { it.copy(choice = AssessmentChoice.Skinfold3, sex = Sex.Male) }
        assertEquals(listOf("skinfold-chest", "skinfold-abdominal", "skinfold-thigh"), vm.fieldIds())
        assertTrue(vm.fieldIds().all { MeasureCatalog.measure(it)!!.unit.symbol == "mm" && MeasureCatalog.measure(it)!!.howTo.isNotEmpty() })
        val id = w.useCases.recordAssessment(RecordAssessmentCommand("guilherme", "jackson-pollock-3-male", w.state.today, male3, Sex.Male, java.time.LocalDate.of(1996, 3, 14))).ok()
        val linked = w.state.entries.filter { it.assessmentId == id && it.source == EntrySource.Manual }
        assertEquals(male3.keys, linked.map { (it.metric as CatalogMetric).measureId }.toSet())
        assertTrue(linked.all { it.date == w.state.today })
    }

    @Test
    fun `(RF-SAU-PROGRESSO-007) C02 Avaliação de 7 dobras`() = runTest(main.dispatcher) {
        val vm = AssessmentViewModel(World().useCases)
        vm.start(null)
        advanceUntilIdle()
        vm.update { it.copy(choice = AssessmentChoice.Skinfold7) }
        assertEquals(listOf("skinfold-chest", "skinfold-midaxillary", "skinfold-triceps", "skinfold-subscapular", "skinfold-abdominal", "skinfold-suprailiac", "skinfold-thigh"), vm.fieldIds())
    }

    @Test
    fun `(RF-SAU-PROGRESSO-007) C03 Circunferências`() = runTest(main.dispatcher) {
        val w = World()
        val vm = AssessmentViewModel(w.useCases)
        vm.start(null)
        advanceUntilIdle()
        vm.update { it.copy(choice = AssessmentChoice.Circumferences) }
        val ids = vm.fieldIds()
        assertEquals(16, ids.size)
        listOf("arm-relaxed", "forearm", "thigh", "calf").forEach { part ->
            assertTrue(ids.any { it.contains(part) && it.endsWith("right") } && ids.any { it.contains(part) && it.endsWith("left") }, part)
        }
        val free = w.useCases.recordAssessment(RecordAssessmentCommand("guilherme", null, w.state.today, mapOf("circumference-waist" to 90.0)))
        assertNull(w.state.assessments.single { it.id == free.ok() }.protocolId)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-007) C04 Protocolo incompleto`() = runTest(main.dispatcher) {
        val vm = AssessmentViewModel(World().useCases)
        vm.start(null)
        advanceUntilIdle()
        vm.update { it.copy(choice = AssessmentChoice.Skinfold3, sex = Sex.Male, step = AssessmentStep.Fields, values = mapOf("skinfold-chest" to "12,0", "skinfold-abdominal" to "22,5")) }
        vm.requestSave()
        assertEquals(setOf("skinfold-thigh"), vm.form.value.required)
        assertEquals(HealthErrors.PROTOCOL_INCOMPLETE, vm.errors()["skinfold-thigh"])
        vm.saveAsFree()
        assertEquals(AssessmentChoice.Custom, vm.form.value.choice)
        assertEquals(listOf("skinfold-chest", "skinfold-abdominal"), vm.form.value.customIds)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-007) C05 Medida fora do limite`() = runTest(main.dispatcher) {
        val w = World()
        assertEquals(mapOf("skinfold-chest" to HealthErrors.OUT_OF_RANGE), w.useCases.validateAssessment(null, mapOf("skinfold-chest" to 120.0)))
        assertEquals(2.0..80.0, BodyAssessmentRules.SKINFOLD_RANGE)
        assertEquals(HealthErrors.OUT_OF_RANGE, w.useCases.recordAssessment(RecordAssessmentCommand("guilherme", null, w.state.today, mapOf("skinfold-chest" to 120.0))).error().code)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-007) C06 Conta para os objetivos`() = runTest(main.dispatcher) {
        val w = World()
        w.useCases.recordAssessment(RecordAssessmentCommand("guilherme", null, w.state.today, mapOf("circumference-waist" to 92.0))).ok()
        val s = w.snapshot()
        assertEquals(92.0, GoalRules.progress(s.goal("g-waist")!!, s).current)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-007) C03 Avaliação livre escolhe as medidas`() = runTest(main.dispatcher) {
        val w = World()
        val vm = AssessmentViewModel(w.useCases)
        vm.start("theo")
        advanceUntilIdle()
        vm.update { it.copy(choice = AssessmentChoice.Custom) }
        // "Medidas da avaliação": the chips toggle the fields, in the order chosen.
        assertTrue("circumference-waist" in AssessmentViewModel.CUSTOM_SHORTLIST)
        vm.toggleCustom("circumference-waist")
        vm.toggleCustom("circumference-arm-relaxed-right")
        assertEquals(listOf("circumference-waist", "circumference-arm-relaxed-right"), vm.fieldIds())
        vm.toggleCustom("circumference-waist")
        assertEquals(listOf("circumference-arm-relaxed-right"), vm.fieldIds())
    }

    @Test
    fun `(RF-SAU-PROGRESSO-007) C06 Conta para os objetivos - the saved assessment shows once the read side catches up`() = runTest(main.dispatcher) {
        // Against dev the read side takes a moment: the first two readings after the command do not have it yet.
        var hidden = 0
        var recorded: String? = null
        val w = World(service = { inner ->
            object : HealthGateway by inner {
                override suspend fun snapshot(): MfpResult<HealthSnapshot> = inner.snapshot().let { r ->
                    if (r is MfpResult.Success && hidden > 0) {
                        hidden--
                        // First the assessment is missing, then only its entries (they reach the read side apart).
                        val v = r.value
                        MfpResult.Success(if (hidden == 1) v.copy(assessments = v.assessments.filter { it.id != recorded }) else v.copy(entries = v.entries.filter { it.assessmentId != recorded }))
                    } else r
                }
                override suspend fun recordAssessment(command: RecordAssessmentCommand): MfpResult<String> =
                    inner.recordAssessment(command).also { r -> if (r is MfpResult.Success) { recorded = r.value; hidden = 2 } }
            }
        })
        val vm = AssessmentViewModel(w.useCases)
        vm.start(null)
        advanceUntilIdle()
        vm.update { it.copy(choice = AssessmentChoice.Custom, customIds = listOf("circumference-waist")) }
        vm.next()
        vm.update { it.copy(values = mapOf("circumference-waist" to "92")) }
        vm.requestSave()
        vm.save()
        advanceUntilIdle()
        val id = assertIs<String>(vm.form.value.resultId)
        assertEquals(AssessmentStep.Result, vm.form.value.step)
        assertEquals(0, hidden)
        assertEquals(id, vm.snapshotNow().assessment(id)?.id)
        assertEquals(listOf(92.0), vm.snapshotNow().entries.filter { it.assessmentId == id }.map { it.value })
    }

    @Test
    fun `(RF-SAU-PROGRESSO-007) C01 the saved assessment waits for every measure, not only the first (DIV-237)`() = runTest(main.dispatcher) {
        // The entries of the assessment reach the read side one after the other.
        var shown = Int.MAX_VALUE
        val w = World(service = { inner ->
            object : HealthGateway by inner {
                override suspend fun snapshot(): MfpResult<HealthSnapshot> = inner.snapshot().let { r ->
                    if (r !is MfpResult.Success || shown == Int.MAX_VALUE) r
                    else r.value.let { v ->
                        val new = v.entries.filter { it.assessmentId == v.assessments.last().id }
                        MfpResult.Success(v.copy(entries = v.entries - new.drop(shown++).toSet()))
                    }
                }
                override suspend fun recordAssessment(command: RecordAssessmentCommand): MfpResult<String> = inner.recordAssessment(command).also { shown = 1 }
            }
        })
        val vm = AssessmentViewModel(w.useCases)
        vm.start(null)
        advanceUntilIdle()
        val measures = listOf("circumference-waist", "circumference-neck", "circumference-hips")
        vm.update { it.copy(choice = AssessmentChoice.Custom, customIds = measures) }
        vm.next()
        vm.update { it.copy(values = mapOf(measures[0] to "92", measures[1] to "39", measures[2] to "98")) }
        vm.requestSave()
        vm.save()
        advanceUntilIdle()
        val id = assertIs<String>(vm.form.value.resultId)
        assertEquals(3, vm.snapshotNow().assessmentMeasures(id).size)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-007) C06 Conta para os objetivos - back on Medidas, the measures of the assessment are there`() = runTest(main.dispatcher) {
        val w = World()
        val measures = MeasurementsViewModel(w.useCases)
        measures.start(null)
        advanceUntilIdle()
        assertTrue(measures.latest(measures.snapshotNow()).none { (it.metric as CatalogMetric).measureId == "circumference-neck" })
        w.useCases.recordAssessment(RecordAssessmentCommand("guilherme", null, w.state.today, mapOf("circumference-neck" to 39.0))).ok()
        // "Ver medidas" brings the same Medidas back (RN-APP-NAV-008): it reads again.
        measures.start(null)
        advanceUntilIdle()
        assertEquals(39.0, measures.latest(measures.snapshotNow()).first { (it.metric as CatalogMetric).measureId == "circumference-neck" }.value)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-007) the result keeps what it shows while it closes, after the assessment is deleted`() = runTest(main.dispatcher) {
        val w = World()
        val id = w.useCases.recordAssessment(RecordAssessmentCommand("guilherme", "jackson-pollock-3-male", w.state.today, male3, Sex.Male, java.time.LocalDate.of(1996, 3, 14))).ok()
        val vm = AssessmentViewModel(w.useCases)
        vm.start(null)
        advanceUntilIdle()
        vm.showResult(id)
        vm.requestDelete()
        vm.confirmDeleteAssessment()
        advanceUntilIdle()
        assertTrue(w.state.entries.none { it.assessmentId == id })
        assertEquals(HealthEffect.Back, vm.effect.first())
        assertEquals(id, vm.snapshotNow().assessment(id)?.id)
    }
}
