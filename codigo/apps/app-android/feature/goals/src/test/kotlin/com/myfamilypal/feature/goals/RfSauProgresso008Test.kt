package com.myfamilypal.feature.goals

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.goals.adapters.inbound.AssessmentChoice
import com.myfamilypal.feature.goals.adapters.inbound.AssessmentStep
import com.myfamilypal.feature.goals.adapters.inbound.AssessmentViewModel
import com.myfamilypal.feature.goals.fake.FakeHealthGateway.FakeState
import com.myfamilypal.feature.goals.domain.BodyAssessmentRules
import com.myfamilypal.feature.goals.domain.CatalogMetric
import com.myfamilypal.feature.goals.domain.EntrySource
import com.myfamilypal.feature.goals.domain.HealthErrors
import com.myfamilypal.feature.goals.domain.RecordAssessmentCommand
import com.myfamilypal.feature.goals.domain.Sex
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import java.time.LocalDate

/** RF-SAU-PROGRESSO-008: body fat estimated from skinfolds, with the sex and the date of birth of the health profile. */
class RfSauProgresso008Test {
    @get:Rule val main = MainDispatcherRule()

    private val male3 = mapOf("skinfold-chest" to 12.0, "skinfold-abdominal" to 22.5, "skinfold-thigh" to 15.0)
    private val male3Typed = mapOf("skinfold-chest" to "12,0", "skinfold-abdominal" to "22,5", "skinfold-thigh" to "15,0")

    /** The assessment of [memberId] with 3 skinfolds typed, saved up to the confirmation. */
    private fun TestScope.skinfoldsTyped(w: World, memberId: String? = null): AssessmentViewModel {
        val vm = AssessmentViewModel(w.useCases)
        vm.start(memberId)
        advanceUntilIdle()
        vm.update { it.copy(choice = AssessmentChoice.Skinfold3, step = AssessmentStep.Fields, values = male3Typed) }
        vm.requestSave()
        vm.confirmSave()
        return vm
    }

    @Test
    fun `(RF-SAU-PROGRESSO-008) C01 Estimativa a partir de 3 dobras`() = runTest(main.dispatcher) {
        val w = World()
        // A man of 30: born 14 Mar 1996, assessment on 8 Dec 2026.
        val id = w.useCases.recordAssessment(RecordAssessmentCommand("m-guilherme", "jackson-pollock-3-male", w.state.today, male3, Sex.Male, LocalDate.of(1996, 3, 14))).ok()
        val fat = w.state.entries.single { it.assessmentId == id && it.source == EntrySource.EstimatedFromSkinfolds }
        assertEquals(14.9, w.state.assessments.single { it.id == id }.estimatedBodyFatPercent)
        assertEquals(14.9, fat.value)
        assertEquals(CatalogMetric(BodyAssessmentRules.BODY_FAT_MEASURE), fat.metric)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-008) C02 Falta sexo ou data de nascimento - asks both and keeps them in the profile`() = runTest(main.dispatcher) {
        val w = World(viewer = "m-marina1")
        val vm = skinfoldsTyped(w)
        // Marina's profile is empty: the step "Antes de calcular" asks for the two, nothing filled.
        assertEquals(AssessmentStep.Profile, vm.form.value.step)
        assertNull(vm.form.value.birthDate)
        vm.selectProfileSex(Sex.Male)
        vm.update { it.copy(birthDate = LocalDate.of(1990, 1, 20)) }
        vm.save()
        advanceUntilIdle()
        assertEquals(AssessmentStep.Result, vm.form.value.step)
        val profile = w.state.profiles.getValue("m-marina1")
        assertEquals(Sex.Male, profile.sex)
        assertEquals(LocalDate.of(1990, 1, 20), profile.birthDate)
        assertNotNull(w.state.assessments.single { it.id == vm.form.value.resultId }.estimatedBodyFatPercent)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-008) C02 Falta sexo ou data de nascimento - without them the skinfolds are saved without the estimate`() = runTest(main.dispatcher) {
        val w = World(viewer = "m-marina1")
        val vm = skinfoldsTyped(w)
        assertEquals(AssessmentStep.Profile, vm.form.value.step)
        // Only the sex is informed: it goes to the profile; the date of birth stays missing, so no estimate.
        vm.save()
        advanceUntilIdle()
        val a = w.state.assessments.single { it.id == vm.form.value.resultId }
        assertNull(a.estimatedBodyFatPercent)
        assertEquals(3, a.measureCount)
        assertEquals(Sex.Male, w.state.profiles.getValue("m-marina1").sex)
        assertNull(w.state.profiles.getValue("m-marina1").birthDate)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-008) C03 Perfil de saude ja preenchido - shown to check and a change is kept`() = runTest(main.dispatcher) {
        val w = World()
        val vm = skinfoldsTyped(w)
        assertEquals(AssessmentStep.Profile, vm.form.value.step)
        assertEquals(Sex.Male, vm.form.value.profileSex)
        assertEquals(LocalDate.of(1996, 3, 14), vm.form.value.birthDate)
        vm.update { it.copy(birthDate = LocalDate.of(1996, 3, 4)) }
        vm.save()
        advanceUntilIdle()
        assertEquals(LocalDate.of(1996, 3, 4), w.state.profiles.getValue("m-guilherme").birthDate)
        assertEquals(14.9, w.state.assessments.single { it.id == vm.form.value.resultId }.estimatedBodyFatPercent)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-008) C03 B10 a date of birth under 18 is refused on the screen`() = runTest(main.dispatcher) {
        val w = World()
        val vm = skinfoldsTyped(w)
        vm.update { it.copy(birthDate = LocalDate.of(2010, 1, 1)) }
        val s = w.snapshot()
        assertEquals(HealthErrors.ESTIMATE_ADULT_ONLY, vm.birthDateError(s))
        vm.save()
        advanceUntilIdle()
        assertEquals(AssessmentStep.Profile, vm.form.value.step)
        assertEquals(1, w.state.assessments.size)
        vm.update { it.copy(birthDate = LocalDate.of(2026, 12, 9)) }
        assertEquals(HealthErrors.FUTURE_DATE, vm.birthDateError(s))
        // The use case refuses it too, before the service.
        val refused = w.useCases.recordAssessment(RecordAssessmentCommand("m-guilherme", "jackson-pollock-3-male", w.state.today, male3, Sex.Male, LocalDate.of(2010, 1, 1)))
        assertEquals(HealthErrors.ESTIMATE_ADULT_ONLY, assertIs<MfpError.Validation>(refused.error()).code)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-008) C04 Dependente`() = runTest(main.dispatcher) {
        val w = World()
        val id = w.useCases.recordAssessment(RecordAssessmentCommand("m-theo", "jackson-pollock-3-male", w.state.today, male3)).ok()
        val a = w.state.assessments.single { it.id == id }
        assertNull(a.estimatedBodyFatPercent)
        assertEquals(3, w.state.entries.count { it.assessmentId == id })
        assertNull(BodyAssessmentRules.estimate("jackson-pollock-3-male", male3, Sex.Male, 30, dependent = true))
        // No profile step and no profile for a dependent (RN-SAU-PROGRESSO-011).
        assertEquals(HealthErrors.DEPENDENT_NO_PROFILE, assertIs<MfpError.Validation>(w.useCases.healthProfile("m-theo").error()).code)
        val vm = AssessmentViewModel(w.useCases)
        vm.start("m-theo")
        advanceUntilIdle()
        vm.update { it.copy(choice = AssessmentChoice.Skinfold3) }
        assertTrue(!vm.showsProfileStep(w.snapshot()))
    }

    @Test
    fun `(RF-SAU-PROGRESSO-008) C05 Sempre estimado`() = runTest(main.dispatcher) {
        val w = World()
        val id = w.useCases.recordAssessment(RecordAssessmentCommand("m-guilherme", "jackson-pollock-3-male", w.state.today, male3)).ok()
        val calculated = w.state.entries.filter { it.assessmentId == id && it.metric == CatalogMetric(BodyAssessmentRules.BODY_FAT_MEASURE) }
        assertTrue(calculated.isNotEmpty())
        assertTrue(calculated.all { it.source == EntrySource.EstimatedFromSkinfolds })
    }

    @Test
    fun `health profile update leaves out what was not sent and refuses a future date of birth`() = runTest(main.dispatcher) {
        val w = World()
        w.useCases.updateHealthProfile(com.myfamilypal.feature.goals.domain.UpdateHealthProfileCommand("m-guilherme", heightCm = 178.0)).ok()
        val p = w.state.profiles.getValue("m-guilherme")
        assertEquals(FakeState.GUILHERME_PROFILE.birthDate, p.birthDate)
        assertEquals(178.0, p.heightCm)
        val future = w.useCases.updateHealthProfile(com.myfamilypal.feature.goals.domain.UpdateHealthProfileCommand("m-guilherme", birthDate = LocalDate.of(2027, 1, 1)))
        assertEquals(HealthErrors.FUTURE_DATE, assertIs<MfpError.Validation>(future.error()).code)
    }
}
