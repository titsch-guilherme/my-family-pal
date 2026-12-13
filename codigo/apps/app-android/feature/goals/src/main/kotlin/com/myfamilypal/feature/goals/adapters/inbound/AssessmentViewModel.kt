package com.myfamilypal.feature.goals.adapters.inbound

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.goals.application.HealthUseCases
import com.myfamilypal.feature.goals.domain.BodyAssessmentRules
import com.myfamilypal.feature.goals.domain.HealthErrors
import com.myfamilypal.feature.goals.domain.HealthMember
import com.myfamilypal.feature.goals.domain.HealthSnapshot
import com.myfamilypal.feature.goals.domain.MeasureCatalog
import com.myfamilypal.feature.goals.domain.MeasureGroup
import com.myfamilypal.feature.goals.domain.MemberKind
import com.myfamilypal.feature.goals.domain.RecordAssessmentCommand
import com.myfamilypal.feature.goals.domain.Sex
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import java.time.LocalDate
import javax.inject.Inject

enum class AssessmentChoice { Skinfold3, Skinfold7, Circumferences, Custom }

enum class AssessmentStep { Protocol, Fields, Profile, Result }

data class AssessmentForm(
    val step: AssessmentStep = AssessmentStep.Protocol,
    val choice: AssessmentChoice = AssessmentChoice.Skinfold3,
    val sex: Sex = Sex.Male,
    val age: String = "",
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
                    sex = m.sex ?: f.sex,
                    age = m.birthDate?.let { BodyAssessmentRules.ageOn(it, s.today).toString() } ?: f.age,
                    // A dependent's assessment starts from free measures: the equations are for adults (RN-SAU-PROGRESSO-007).
                    choice = if (m.kind == MemberKind.Dependent) AssessmentChoice.Custom else f.choice,
                )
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
        fieldIds(f).associateWith { id -> f.values[id]?.let { parseDecimal(it, locale) } }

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

    /** Whether the estimate needs sex and age that the member's profile does not have. */
    fun needsProfile(s: HealthSnapshot, f: AssessmentForm = _form.value): Boolean {
        val m = member(s)
        return BodyAssessmentRules.isSkinfoldProtocol(protocolId(f)) && m.kind == MemberKind.Adult && (m.sex == null || m.birthDate == null)
    }

    fun confirmSave() {
        val s = ready() ?: return
        val f = _form.value
        _form.update { it.copy(confirm = false) }
        if (f.step == AssessmentStep.Fields && needsProfile(s, f)) {
            _form.update { it.copy(step = AssessmentStep.Profile) }
            return
        }
        save()
    }

    /** "Calcular e salvar" (profile step) and the confirmed save. */
    fun save() {
        val s = ready() ?: return
        val f = _form.value
        val m = member(s)
        val values = parsed(f).filterValues { it != null }.mapValues { it.value!! }
        val command = RecordAssessmentCommand(
            memberId = m.id,
            protocolId = protocolId(f),
            date = f.date ?: s.today,
            values = values,
            sex = if (BodyAssessmentRules.isSkinfoldProtocol(protocolId(f))) m.sex ?: f.sex else null,
            age = f.age.toIntOrNull() ?: m.birthDate?.let { BodyAssessmentRules.ageOn(it, f.date ?: s.today) },
        )
        act({ useCases.recordAssessment(command) }, onSuccess = { id -> _form.update { it.copy(step = AssessmentStep.Result, resultId = id) } })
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
        act({ useCases.deleteAssessment(id) }, onSuccess = { emit(HealthEffect.Back) })
    }

    fun viewMeasures() {
        val s = ready() ?: return
        val m = member(s)
        emit(HealthEffect.Navigate(if (m.id == s.viewerId) MfpRoute.Measurements else MfpRoute.MemberGoals(m.id)))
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
