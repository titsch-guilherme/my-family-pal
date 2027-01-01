package com.myfamilypal.feature.goals.adapters.inbound

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.code
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.goals.application.HealthUseCases
import com.myfamilypal.feature.goals.domain.CatalogMetric
import com.myfamilypal.feature.goals.domain.CreateGoalCommand
import com.myfamilypal.feature.goals.domain.Goal
import com.myfamilypal.feature.goals.domain.GoalProgress
import com.myfamilypal.feature.goals.domain.GoalRules
import com.myfamilypal.feature.goals.domain.GoalStatus
import com.myfamilypal.feature.goals.domain.GoalType
import com.myfamilypal.feature.goals.domain.HealthAccess
import com.myfamilypal.feature.goals.domain.HealthErrors
import com.myfamilypal.feature.goals.domain.HealthMember
import com.myfamilypal.feature.goals.domain.HealthSnapshot
import com.myfamilypal.feature.goals.domain.MemberKind
import com.myfamilypal.feature.goals.domain.Metric
import com.myfamilypal.feature.goals.domain.PerformanceMetric
import dagger.hilt.android.lifecycle.HiltViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.navigation.MfpDestinationMember
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import javax.inject.Inject

/** Objetivos: the goals of a member by status, create in 3 steps, actions, edit, complete, archive, delete. */
@HiltViewModel
class GoalsViewModel @Inject constructor(useCases: HealthUseCases) : HealthViewModel(useCases) {

    /** Whose goals: null = the signed-in member (RN-SAU-TREINO-002). */
    private val _memberId = MutableStateFlow<String?>(null)
    val memberId: StateFlow<String?> = _memberId.asStateFlow()

    private val _tab = MutableStateFlow(GoalStatus.Active)
    val tab: StateFlow<GoalStatus> = _tab.asStateFlow()

    /** Creation form (RF-SAU-OBJETIVO-002), null on the list. */
    private val _create = MutableStateFlow<GoalForm?>(null)
    private var createOnOpen = false
    val create: StateFlow<GoalForm?> = _create.asStateFlow()

    private var started = false

    override val asked: String? get() = _memberId.value
    override val hasSelector: Boolean get() = true

    /** [create]: opens on the creation of a goal of whoever is using the app, once. */
    fun start(memberId: String?, create: Boolean = false) {
        // Back on the screen (from an assessment, a goal or another section): read again, what changed there shows here.
        if (started) return refresh()
        started = true
        createOnOpen = create
        // RN-APP-NAV-008: the member chosen in another section of Saúde is the one shown here, and a later choice
        // there reaches this screen too.
        if (memberId != null) MfpDestinationMember.select(memberId)
        _memberId.value = memberId ?: MfpDestinationMember.selected.value
        viewModelScope.launch { MfpDestinationMember.selected.collect { id -> if (id != null && id != _memberId.value) show(id) } }
        refresh()
    }

    /** "Criar objetivo de <medida>" on a measure: the creation opens on the values, from the latest entry (RF-SAU-PROGRESSO-005 C02). */
    override fun onReactivated(goalId: String) {
        _tab.value = GoalStatus.Active
    }

    override fun onRefreshed() {
        // Without closed goals the status control is gone: a closed tab left selected would show an empty list with no
        // way back (DIV-226).
        val s = ready()
        // Who was chosen left the family: the goal being created was theirs, and must not become the viewer's (DIV-2095).
        if (s != null && !has(s)) {
            _create.value = null
            _dialog.value = null
            GoalFromMeasure.take()
        }
        if (s != null && _tab.value != GoalStatus.Active && s.goalsOf(selectedMember(s).id).none { it.status != GoalStatus.Active }) _tab.value = GoalStatus.Active
        if (s != null && createOnOpen) {
            createOnOpen = false
            selectMember(s.viewerId)
            startCreate()
        }
        GoalFromMeasure.take()?.let { create(it) }
    }

    /** Opens the creation: on the type, or on the values of the measure it was asked from. */
    private fun openCreate(measureId: String?) {
        if (measureId == null) {
            _create.value = GoalForm()
            return
        }
        val form = if (measureId == WEIGHT) GoalForm(type = GoalType.BodyWeight) else GoalForm(type = GoalType.BodyMeasure, measureId = measureId)
        toValues(form)
    }

    fun selectedMember(s: HealthSnapshot): HealthMember = s.member(_memberId.value ?: s.viewerId) ?: s.viewer

    /** RF-SAU-OBJETIVO-001: the goals of the selected member in the selected status, oldest first. */
    fun goals(s: HealthSnapshot): List<GoalProgress> =
        s.goalsOf(selectedMember(s).id).filter { it.status == _tab.value }.map { GoalRules.progress(it, s) }

    fun selectMember(id: String) {
        MfpDestinationMember.select(id)
        show(id)
    }

    private fun show(id: String) {
        _memberId.value = id
        _tab.value = GoalStatus.Active
        _create.value = null
        _edit.value = null
        readAgainIfUnknown()
    }

    fun selectTab(status: GoalStatus) {
        _tab.value = status
    }

    /** A card: a reached active goal offers to complete (RF-SAU-OBJETIVO-005); the others open their progress. */
    fun openGoal(goalId: String) {
        val s = ready() ?: return
        val goal = s.goal(goalId) ?: return
        val p = GoalRules.progress(goal, s)
        if (goal.status == GoalStatus.Active && p.reached && canManage(goal.memberId)) {
            _dialog.value = GoalDialog.Reached(goalId)
        } else {
            emit(HealthEffect.Navigate(MfpRoute.GoalDetail(goalId, goal.memberId.takeIf { it != s.viewerId })))
        }
    }

    // ------------------------------------------------------------------------------------------ create

    /**
     * "Novo objetivo", or "Criar objetivo" on a measure: for a dependent, the health warning comes first
     * (RF-SAU-OBJETIVO-007 C02). It is the guardian's: the dependent with an account of their own goes straight to the
     * creation (DEC-643, `dependenteProprio`).
     */
    fun startCreate() = create(measureId = null)

    private fun create(measureId: String?) {
        val s = ready() ?: return
        val member = selectedMember(s)
        if (!HealthAccess.canManageGoals(s.viewer, member)) return
        if (member.kind == MemberKind.Dependent && member.id != s.viewerId && !useCases.wasWarned(member.id)) {
            _dialog.value = GoalDialog.DependentWarning(member.id, measureId = measureId)
            return
        }
        openCreate(measureId)
    }

    override fun onWarningAccepted(measureId: String?) = openCreate(measureId)

    fun updateCreate(change: (GoalForm) -> GoalForm) {
        _create.update { it?.let { f -> change(f).copy(errors = emptyMap()) } }
    }

    fun cancelCreate() {
        _create.value = null
    }

    /** Steps: type → measure → values, always counted as 3 (as in the prototype); body weight skips the measure step. */
    fun totalSteps(@Suppress("UNUSED_PARAMETER") form: GoalForm): Int = 3

    fun stepNumber(form: GoalForm): Int = form.step

    fun metricOf(form: GoalForm): Metric? = when (form.type) {
        GoalType.BodyWeight -> CatalogMetric(WEIGHT)
        GoalType.BodyMeasure -> form.measureId?.let { CatalogMetric(it) }
        GoalType.Performance -> if (form.performanceName.isNotBlank() && form.performanceUnit.isNotBlank()) PerformanceMetric(form.performanceName.trim(), form.performanceUnit.trim()) else null
    }

    fun next() {
        val form = _create.value ?: return
        when (form.step) {
            1 -> if (form.type == GoalType.BodyWeight) toValues(form) else _create.value = form.copy(step = 2)
            2 -> if (metricOf(form) != null) toValues(form)
            3 -> Unit
        }
    }

    fun back() {
        val form = _create.value ?: return
        _create.value = when {
            form.step == 3 && form.type != GoalType.BodyWeight -> form.copy(step = 2)
            form.step > 1 -> form.copy(step = 1)
            else -> null
        }
    }

    /** Values step: the initial value suggested is the latest entry of the measure (RN-SAU-PROGRESSO-008). */
    private fun toValues(form: GoalForm) {
        val s = ready() ?: return
        val metric = metricOf(form) ?: return
        val latest = s.history(selectedMember(s).id, metric).firstOrNull()
        // What was typed or suggested for another measure is not kept: 81,4 kg would become 81,4 km (DIV-2415).
        // Of the same measure, both stay as the person left them (RN-SAU-OBJETIVO-010).
        val same = form.valuesOf?.sameAs(metric) == true
        _create.value = form.copy(
            step = 3,
            initial = if (same) form.initial else latest?.let { formatMeasured(metric, it.value, locale) }.orEmpty(),
            target = if (same) form.target else "",
            valuesOf = metric,
        )
    }

    /** Writing the name of a performance with other capitals or spaces around it does not make it another one. */
    private fun Metric.sameAs(other: Metric): Boolean {
        fun String.plain() = trim().lowercase(locale)
        return this == other || this is PerformanceMetric && other is PerformanceMetric && unit == other.unit && name.plain() == other.name.plain()
    }

    /** RF-SAU-OBJETIVO-002: create with the title shown on screen (generated until the person edits it). */
    fun submitCreate(title: String) {
        val s = ready() ?: return
        val form = _create.value ?: return
        val metric = metricOf(form) ?: return
        // Typed in the unit of whoever uses the app, kept in kg or cm (RN-SAU-PROGRESSO-012).
        val initial = parseDecimal(form.initial, locale)?.let { metric.toStored(it) }
        val target = parseDecimal(form.target, locale)?.let { metric.toStored(it) }
        val errors = buildMap {
            if (!GoalRules.isValidValue(initial)) put("initial", HealthErrors.VALUE_NOT_POSITIVE)
            if (!GoalRules.isValidValue(target)) put("target", HealthErrors.VALUE_NOT_POSITIVE)
            else if (initial != null && target == initial) put("target", HealthErrors.TARGET_EQUALS_INITIAL)
            if (form.deadline != null && !form.deadline.isAfter(s.today)) put("deadline", HealthErrors.PAST_DEADLINE)
            if (!GoalRules.isValidTitle(title)) put("title", HealthErrors.TITLE_INVALID)
        }
        if (errors.isNotEmpty()) {
            _create.value = form.copy(errors = errors)
            return
        }
        val command = CreateGoalCommand(selectedMember(s).id, form.type, metric, title.trim(), initial!!, target!!, form.deadline)
        act(
            block = { useCases.createGoal(command) },
            onFailure = { e -> fieldError(e)?.let { (field, code) -> _create.update { it?.copy(errors = mapOf(field to code)) } } != null },
            settled = { snapshot, goalId -> snapshot.goal(goalId) != null },
            onSuccess = {
                _create.value = null
                _tab.value = GoalStatus.Active
                emit(HealthEffect.Snackbar(HealthMessage.GoalCreated(title.trim())))
            },
        )
    }

    private fun fieldError(e: MfpError): Pair<String, String>? = when (e.code) {
        HealthErrors.TARGET_EQUALS_INITIAL -> "target" to HealthErrors.TARGET_EQUALS_INITIAL
        HealthErrors.VALUE_NOT_POSITIVE -> "target" to HealthErrors.VALUE_NOT_POSITIVE
        HealthErrors.PAST_DEADLINE -> "deadline" to HealthErrors.PAST_DEADLINE
        HealthErrors.TITLE_INVALID -> "title" to HealthErrors.TITLE_INVALID
        else -> null
    }

    companion object {
        const val WEIGHT = "body-weight"

        /** Shortlist of the measure step, as in the prototype; "Ver as 25 medidas" opens the whole catalog. */
        val SHORTLIST = listOf("circumference-waist", "circumference-abdomen", "circumference-arm-flexed-right", "body-fat-percentage", "skinfold-abdominal")
    }
}


/** The measure whose "Criar objetivo" was tapped, for Objetivos to open the creation on it once. */
internal object GoalFromMeasure {
    @Volatile private var measureId: String? = null

    fun ask(id: String) { measureId = id }

    fun take(): String? = measureId.also { measureId = null }
}
