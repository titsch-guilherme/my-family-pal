package com.myfamilypal.feature.goals.adapters.inbound

import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpDestinationMember
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.goals.application.HealthUseCases
import com.myfamilypal.feature.goals.domain.BodyAssessmentRules
import com.myfamilypal.feature.goals.domain.CatalogMetric
import com.myfamilypal.feature.goals.domain.HealthErrors
import com.myfamilypal.feature.goals.domain.HealthMember
import com.myfamilypal.feature.goals.domain.HealthProfile
import com.myfamilypal.feature.goals.domain.HealthSnapshot
import com.myfamilypal.feature.goals.domain.MeasureCatalog
import com.myfamilypal.feature.goals.domain.MeasureGroup
import com.myfamilypal.feature.goals.domain.MemberKind
import com.myfamilypal.feature.goals.domain.RecordAssessmentCommand
import com.myfamilypal.feature.goals.domain.Sex
import com.myfamilypal.feature.goals.domain.UpdateHealthProfileCommand
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.time.LocalDate
import javax.inject.Inject

enum class AssessmentChoice { Skinfold3, Skinfold7, Circumferences, Custom }

enum class AssessmentStep { Protocol, Fields, Profile, Result }

data class AssessmentForm(
    val step: AssessmentStep = AssessmentStep.Protocol,
    val choice: AssessmentChoice = AssessmentChoice.Skinfold3,
    /** Sex of the protocol (3 skinfolds for men or for women). */
    val sex: Sex = Sex.Male,
    /** "Antes de calcular" (RF-SAU-PROGRESSO-008): the sex and the date of birth of the health profile, checked or entered. */
    val profileSex: Sex? = null,
    val birthDate: LocalDate? = null,
    /** The health profile as loaded (GetHealthProfile), to know what changed; null for a dependent or while loading. */
    val profile: HealthProfile? = null,
    /** Measure id → what the person typed. */
    val values: Map<String, String> = emptyMap(),
    val date: LocalDate? = null,
    /** Circumferences: forearms and calves after "Mais 4 medidas". */
    val showMore: Boolean = false,
    /** "Escolher as medidas": the chosen measures, and whether the catalog list is open. */
    val customIds: List<String> = emptyList(),
    val pickerOpen: Boolean = false,
    /** Required measures missing when saving (RF-SAU-PROGRESSO-007 C04). */
    val required: Set<String> = emptySet(),
    val confirm: Boolean = false,
    val delete: Boolean = false,
    val resultId: String? = null,
)

/** Body assessment (RF-SAU-PROGRESSO-007, -008): protocol, measures, profile for the estimate, confirm and result. */
@HiltViewModel
class AssessmentViewModel @Inject constructor(useCases: HealthUseCases) : HealthViewModel(useCases) {
    private var memberParam: String? = null
    private var started = false

    private val _form = MutableStateFlow(AssessmentForm())
    val form: StateFlow<AssessmentForm> = _form.asStateFlow()

    override val asked: String? get() = memberParam

    fun start(memberId: String?) {
        if (started) return
        started = true
        memberParam = memberId
        refresh()
    }

    override fun onRefreshed() {
        val s = ready() ?: return
        if (_form.value.date == null) {
            val m = member(s)
            _form.update { f ->
                f.copy(
                    date = s.today,
                    // A dependent's assessment starts from free measures: the equations are for adults (RN-SAU-PROGRESSO-007).
                    choice = if (m.kind == MemberKind.Dependent) AssessmentChoice.Custom else f.choice,
                )
            }
            if (m.kind == MemberKind.Adult) loadProfile(m.id)
        }
    }

    /** GetHealthProfile of the adult (RN-SAU-PROGRESSO-011): the sex and the date of birth come filled when the profile has them. */
    private fun loadProfile(memberId: String) {
        viewModelScope.launch {
            val profile = (useCases.healthProfile(memberId) as? MfpResult.Success)?.value ?: return@launch
            _form.update { f ->
                f.copy(profile = profile, sex = profile.sex ?: f.sex, profileSex = profile.sex ?: f.profileSex, birthDate = profile.birthDate ?: f.birthDate)
            }
        }
    }

    fun member(s: HealthSnapshot): HealthMember = s.member(memberParam ?: s.viewerId) ?: s.viewer

    fun isDependent(s: HealthSnapshot): Boolean = member(s).kind == MemberKind.Dependent

    fun update(change: (AssessmentForm) -> AssessmentForm) {
        _form.update { change(it).copy(required = emptySet()) }
    }

    fun protocolId(f: AssessmentForm = _form.value): String? = when (f.choice) {
        AssessmentChoice.Skinfold3 -> BodyAssessmentRules.skinfold3(f.sex).id
        AssessmentChoice.Skinfold7 -> BodyAssessmentRules.skinfold7.id
        AssessmentChoice.Circumferences -> BodyAssessmentRules.circumferences.id
        AssessmentChoice.Custom -> null
    }

    /** The fields of the form: the protocol's measures, or the chosen ones. */
    fun fieldIds(f: AssessmentForm = _form.value): List<String> =
        protocolId(f)?.let { MeasureCatalog.protocol(it)?.measureIds } ?: f.customIds

    fun parsed(f: AssessmentForm = _form.value): Map<String, Double?> =
        // Typed in the unit of whoever uses the app, kept in cm (RN-SAU-PROGRESSO-012); skinfolds stay in mm.
        fieldIds(f).associateWith { id -> f.values[id]?.let { parseDecimal(it, locale) }?.let { CatalogMetric(id).toStored(it) } }

    /** Live errors: out of range as typed; missing ones after a save attempt. */
    fun errors(f: AssessmentForm = _form.value): Map<String, String> {
        val out = useCases.validateAssessment(null, parsed(f)).filterValues { it == HealthErrors.OUT_OF_RANGE }
        return out + f.required.filter { it !in out }.associateWith { HealthErrors.PROTOCOL_INCOMPLETE }
    }

    fun canSave(f: AssessmentForm = _form.value): Boolean =
        parsed(f).values.any { it != null } && errors(f).none { it.value == HealthErrors.OUT_OF_RANGE } && f.date?.isAfter(ready()?.today ?: f.date) != true

    fun next() {
        _form.update { it.copy(step = AssessmentStep.Fields) }
    }

    fun back() {
        val f = _form.value
        when (f.step) {
            AssessmentStep.Protocol, AssessmentStep.Result -> emit(HealthEffect.Back)
            AssessmentStep.Fields -> _form.update { it.copy(step = AssessmentStep.Protocol) }
            AssessmentStep.Profile -> _form.update { it.copy(step = AssessmentStep.Fields) }
        }
    }

    fun toggleCustom(id: String) {
        update { f -> f.copy(customIds = if (id in f.customIds) f.customIds - id else f.customIds + id) }
    }

    /** "Salvar avaliação": a protocol with missing measures marks them; otherwise confirm. */
    fun requestSave() {
        val f = _form.value
        if (!canSave(f)) return
        val missing = BodyAssessmentRules.missing(protocolId(f), parsed(f).filterValues { it != null }.mapValues { it.value!! })
        if (missing.isNotEmpty()) {
            _form.update { it.copy(required = missing.toSet()) }
            return
        }
        _form.update { it.copy(confirm = true) }
    }

    /** "Salvar como avaliação livre": keeps only the filled measures (RF-SAU-PROGRESSO-007 C04). */
    fun saveAsFree() {
        val f = _form.value
        val filled = parsed(f).filterValues { it != null }.keys.toList()
        _form.update { it.copy(choice = AssessmentChoice.Custom, customIds = filled, required = emptySet(), confirm = true) }
    }

    fun dismissConfirm() {
        _form.update { it.copy(confirm = false) }
    }

    /**
     * Whether the save goes through "Antes de calcular": every 3- or 7-skinfold assessment of an adult shows the sex and
     * the date of birth of the health profile to check or change, or asks for them when missing (RF-SAU-PROGRESSO-008).
     */
    fun showsProfileStep(s: HealthSnapshot, f: AssessmentForm = _form.value): Boolean =
        BodyAssessmentRules.isSkinfoldProtocol(protocolId(f)) && member(s).kind == MemberKind.Adult

    /** The date of birth entered is in the future or under 18 on the assessment date (B10); null when fine or empty. */
    fun birthDateError(s: HealthSnapshot, f: AssessmentForm = _form.value): String? =
        f.birthDate?.let { BodyAssessmentRules.birthDateError(it, f.date ?: s.today, s.today) }

    fun canCalculate(s: HealthSnapshot, f: AssessmentForm = _form.value): Boolean = birthDateError(s, f) == null

    /** The segmented of the profile step: also the protocol's sex for 3 skinfolds. */
    fun selectProfileSex(sex: Sex) = update { it.copy(profileSex = sex, sex = sex) }

    fun confirmSave() {
        val s = ready() ?: return
        val f = _form.value
        _form.update { it.copy(confirm = false) }
        if (f.step == AssessmentStep.Fields && showsProfileStep(s, f)) {
            // Without a sex in the profile, 3 skinfolds already tell it (the protocol for men or for women).
            _form.update { it.copy(step = AssessmentStep.Profile, profileSex = it.profileSex ?: if (it.choice == AssessmentChoice.Skinfold3) it.sex else null) }
            return
        }
        save()
    }

    /**
     * "Calcular e salvar" (profile step) and the confirmed save. Sex and date of birth go together as `estimateInputs`
     * (the service keeps them in the profile); only one of them goes to the profile with UpdateHealthProfile, and the
     * skinfolds are saved without the estimate (RF-SAU-PROGRESSO-008 C02).
     */
    fun save() {
        val s = ready() ?: return
        val f = _form.value
        val m = member(s)
        val values = parsed(f).filterValues { it != null }.mapValues { it.value!! }
        val profileStep = f.step == AssessmentStep.Profile
        if (profileStep && !canCalculate(s, f)) return
        val sex = f.profileSex.takeIf { profileStep }
        val birthDate = f.birthDate.takeIf { profileStep }
        val complete = sex != null && birthDate != null
        val partial = !complete && ((sex != null && sex != f.profile?.sex) || (birthDate != null && birthDate != f.profile?.birthDate))
        val command = RecordAssessmentCommand(
            memberId = m.id,
            protocolId = protocolId(f),
            date = f.date ?: s.today,
            values = values,
            sex = sex.takeIf { complete },
            birthDate = birthDate.takeIf { complete },
        )
        act(
            {
                val saved = if (partial) useCases.updateHealthProfile(UpdateHealthProfileCommand(m.id, sex = sex, birthDate = birthDate)) else null
                if (saved is MfpResult.Failure) saved else useCases.recordAssessment(command)
            },
            // The assessment and each of its entries reach the read side apart: wait for all of them, and the estimate (DIV-237).
            settled = { snapshot, id ->
                snapshot.assessment(id) != null && snapshot.assessmentMeasures(id).size >= values.size && (!complete || snapshot.assessmentEstimate(id) != null)
            },
            onSuccess = { id -> _form.update { it.copy(step = AssessmentStep.Result, resultId = id) } },
        )
    }

    /** Opens a saved assessment (its result). */
    fun showResult(assessmentId: String) {
        _form.update { it.copy(step = AssessmentStep.Result, resultId = assessmentId) }
    }

    fun requestDelete() {
        _form.update { it.copy(delete = true) }
    }

    fun cancelDelete() {
        _form.update { it.copy(delete = false) }
    }

    fun confirmDeleteAssessment() {
        val id = _form.value.resultId ?: return
        _form.update { it.copy(delete = false) }
        act({ useCases.deleteAssessment(id) }, leaves = true, onSuccess = { emit(HealthEffect.Back) })
    }

    /**
     * "Ver medidas": Medidas of the person assessed, who becomes the member of the Saúde sections (RN-APP-NAV-008). The
     * saved assessment leaves the stack: left there, the next "Registrar medida" would show it again (DIV-1627).
     */
    fun viewMeasures() {
        val s = ready() ?: return
        MfpDestinationMember.select(member(s).id)
        emit(HealthEffect.Replace(MfpRoute.Measurements))
    }

    companion object {
        /** Chips of "Medidas da avaliação" (the custom protocol), as in the prototype; "Ver as 25 medidas" opens the rest. */
        val CUSTOM_SHORTLIST = listOf(
            "body-weight", "circumference-waist", "circumference-hips", "circumference-arm-relaxed-right", "circumference-thigh-right", "circumference-calf-right",
        )

        /** Circumferences shown before "Mais 4 medidas": torso, then arms and thighs (forearms and calves after). */
        fun isExtraCircumference(id: String) = id.startsWith("circumference-forearm") || id.startsWith("circumference-calf")

        fun isTorso(id: String) = MeasureCatalog.measure(id)?.let { it.group == MeasureGroup.Circumference && it.side == null } == true
    }
}
