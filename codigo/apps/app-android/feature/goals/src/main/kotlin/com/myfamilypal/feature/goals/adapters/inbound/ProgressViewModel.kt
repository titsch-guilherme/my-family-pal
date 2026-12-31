package com.myfamilypal.feature.goals.adapters.inbound

import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.code
import com.myfamilypal.core.navigation.MfpDestinationMember
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.goals.application.HealthUseCases
import com.myfamilypal.feature.goals.domain.CatalogMetric
import com.myfamilypal.feature.goals.domain.Goal
import com.myfamilypal.feature.goals.domain.GoalRules
import com.myfamilypal.feature.goals.domain.GoalStatus
import com.myfamilypal.feature.goals.domain.HealthAccess
import com.myfamilypal.feature.goals.domain.HealthErrors
import com.myfamilypal.feature.goals.domain.HealthMember
import com.myfamilypal.feature.goals.domain.HealthSnapshot
import com.myfamilypal.feature.goals.domain.MeasureCatalog
import com.myfamilypal.feature.goals.domain.Metric
import com.myfamilypal.feature.goals.domain.ProgressEntry
import com.myfamilypal.feature.goals.domain.RecordProgressCommand
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.time.LocalDate
import javax.inject.Inject

/** Form of an entry (record, correct or the initial entry of a goal). */
data class EntryForm(val value: String = "", val date: LocalDate, val note: String = "", val submitted: Boolean = false)

sealed interface ProgressSheet {
    data class Record(val form: EntryForm) : ProgressSheet
    /** [initial]: the start of the goal on screen. [deletable] is also false for the start of another goal of the same measure. */
    data class Entry(val entryId: String, val form: EntryForm, val initial: Boolean, val deletable: Boolean = !initial) : ProgressSheet
}

/** Chart periods (RN-SAU-PROGRESSO-005): 2 months by default, then 6 months, 1 year and everything. */
enum class ChartPeriod(val months: Long?) { TwoMonths(2), SixMonths(6), OneYear(12), All(null) }

/**
 * Progress of a goal (andamento, chart, history: RF-SAU-OBJETIVO-003, RF-SAU-PROGRESSO-001..006) or of a measure
 * without a goal (RF-SAU-PROGRESSO-005): record, correct and delete entries.
 */
@HiltViewModel
class ProgressViewModel @Inject constructor(useCases: HealthUseCases) : HealthViewModel(useCases) {
    private var goalId: String? = null
    private var measureId: String? = null
    private var memberParam: String? = null
    private var started = false

    private val _period = MutableStateFlow(ChartPeriod.TwoMonths)
    val period: StateFlow<ChartPeriod> = _period.asStateFlow()

    private val _table = MutableStateFlow(false)
    val table: StateFlow<Boolean> = _table.asStateFlow()

    private val _focused = MutableStateFlow<Int?>(null)
    val focused: StateFlow<Int?> = _focused.asStateFlow()

    private val _sheet = MutableStateFlow<ProgressSheet?>(null)
    val sheet: StateFlow<ProgressSheet?> = _sheet.asStateFlow()

    /** Entry whose deletion is being confirmed (RF-SAU-PROGRESSO-004). */
    private val _deleteEntry = MutableStateFlow<String?>(null)
    val deleteEntry: StateFlow<String?> = _deleteEntry.asStateFlow()

    /** "Agora não" on the suggestion to create a goal keeps the entries (RF-SAU-PROGRESSO-005 C01). */
    private val _suggestionDismissed = MutableStateFlow(false)
    val suggestionDismissed: StateFlow<Boolean> = _suggestionDismissed.asStateFlow()

    private val _allEntries = MutableStateFlow(false)
    val allEntries: StateFlow<Boolean> = _allEntries.asStateFlow()

    /** The entry recorded in this visit: its row reads "Hoje, 8 dez" while the screen is open (Progresso `registrado`). */
    private val _justRecorded = MutableStateFlow<String?>(null)
    val justRecorded: StateFlow<String?> = _justRecorded.asStateFlow()

    override val asked: String? get() = memberParam

    fun startGoal(goalId: String, memberId: String?) {
        if (started) return
        started = true
        this.goalId = goalId
        memberParam = memberId
        refresh()
    }

    fun startMeasure(measureId: String, memberId: String?) {
        if (started) return
        started = true
        this.measureId = measureId
        memberParam = memberId
        refresh()
    }

    override suspend fun read() = useCases.snapshot(goalId)

    fun goal(s: HealthSnapshot): Goal? = goalId?.let { s.goal(it) }

    fun metric(s: HealthSnapshot): Metric = goal(s)?.metric ?: CatalogMetric(measureId ?: GoalsViewModel.WEIGHT)

    fun member(s: HealthSnapshot): HealthMember = s.member(goal(s)?.memberId ?: memberParam ?: s.viewerId) ?: s.viewer

    /** Every entry of the goal, or of the member's measure, newest first (RN-SAU-PROGRESSO-005). */
    fun history(s: HealthSnapshot): List<ProgressEntry> = goal(s)?.let(s::history) ?: s.history(member(s).id, metric(s))

    /** Entries of the chart period, oldest first; at least the latest one, so a lone old entry still shows a point. */
    fun chartEntries(s: HealthSnapshot): List<ProgressEntry> {
        val months = _period.value.months
        val from = months?.let { s.today.minusMonths(it) }
        val history = history(s)
        return history.filter { from == null || !it.date.isBefore(from) }.ifEmpty { history.take(1) }.reversed()
    }

    /** The period control only matters when there are entries before the default 2 months. */
    fun hasOlder(s: HealthSnapshot): Boolean = history(s).any { it.date.isBefore(s.today.minusMonths(2)) }

    /** Active goals of the measure, for "conta para" and the suggestion to create one (RF-SAU-PROGRESSO-005). */
    fun activeGoals(s: HealthSnapshot): List<Goal> = s.activeGoals(member(s).id, metric(s))

    fun canRecord(s: HealthSnapshot): Boolean = HealthAccess.canRecord(s.viewer, member(s))

    fun selectPeriod(p: ChartPeriod) {
        _period.value = p
        _focused.value = null
    }

    fun toggleTable() {
        _table.update { !it }
        _focused.value = null
    }

    /** Chart point in focus: crosshair and tooltip. */
    fun focus(index: Int?) {
        _focused.value = if (_focused.value == index) null else index
    }

    fun showAllEntries() {
        _allEntries.value = true
    }

    fun dismissSuggestion() {
        _suggestionDismissed.value = true
    }

    /** "Criar objetivo": the latest entry becomes the initial value (RN-SAU-PROGRESSO-008). */
    fun createGoalFromMeasure() {
        val s = ready() ?: return
        val m = member(s)
        (metric(s) as? CatalogMetric)?.let { GoalFromMeasure.ask(it.measureId) }
        emit(HealthEffect.Navigate(if (m.id == s.viewerId) MfpRoute.Goals else MfpRoute.MemberGoals(m.id)))
    }

    // ------------------------------------------------------------------------------------------ record

    /** RF-SAU-PROGRESSO-001: value and date (today by default) and an optional note. */
    fun openRecord() {
        val s = ready() ?: return
        if (!canRecord(s)) return
        clearError()
        _sheet.value = ProgressSheet.Record(EntryForm(date = s.today))
    }

    fun closeSheet() {
        _sheet.value = null
    }

    fun updateForm(change: (EntryForm) -> EntryForm) {
        _sheet.update {
            when (it) {
                is ProgressSheet.Record -> it.copy(form = change(it.form))
                is ProgressSheet.Entry -> it.copy(form = change(it.form))
                null -> null
            }
        }
    }

    /** Errors of the form as the person types: value > 0 (when typed) and a date up to today. */
    fun errors(form: EntryForm): List<String> {
        val value = parseDecimal(form.value, locale)
        return useCases.validateEntry(value, form.date).filter { it != HealthErrors.VALUE_NOT_POSITIVE || form.value.isNotBlank() || form.submitted }
    }

    fun canSave(form: EntryForm): Boolean = form.value.isNotBlank() && errors(form).isEmpty()

    override val showsOwnError: Boolean get() = _sheet.value != null

    fun saveRecord() {
        val s = ready() ?: return
        val sheet = _sheet.value as? ProgressSheet.Record ?: return
        val value = parseDecimal(sheet.form.value, locale)?.let { metric(s).toStored(it) }
        if (!canSave(sheet.form)) {
            _sheet.value = sheet.copy(form = sheet.form.copy(submitted = true))
            return
        }
        val metric = metric(s)
        val before = s.history(member(s).id, metric).map { it.id }.toSet()
        act(
            block = { useCases.recordProgress(RecordProgressCommand(member(s).id, metric, value!!, sheet.form.date, sheet.form.note)) },
            settled = { after, _ -> after.history(member(after).id, metric).any { it.id !in before } },
            onSuccess = {
                _sheet.value = null
                val after = ready() ?: return@act
                _justRecorded.value = after.history(member(after).id, metric).firstOrNull { it.id !in before }?.id
                val goal = goal(after)?.takeIf { it.status == GoalStatus.Active } ?: activeGoals(after).firstOrNull()
                val p = goal?.let { GoalRules.progress(it, after) }
                emit(HealthEffect.Snackbar(HealthMessage.Recorded(metric, p?.remaining)))
                // RF-SAU-PROGRESSO-001 C05: the entry reached the target → warn and offer to complete.
                if (p != null && p.reached) _dialog.value = GoalDialog.Reached(p.goal.id)
            },
        )
    }

    // ------------------------------------------------------------------------------------------ correct and delete

    /** RF-SAU-PROGRESSO-003: the owner or the guardian corrects an entry; the dependent with an account does not. */
    fun openEntry(entryId: String) {
        val s = ready() ?: return
        val entry = s.entry(entryId) ?: return
        if (!canEditEntries(entry.memberId)) return
        val initial = s.goals.any { it.initialEntryId == entryId && it.memberId == entry.memberId && (goalId == null || it.id == goalId) }
        clearError()
        _sheet.value = ProgressSheet.Entry(entryId, EntryForm(formatMeasured(entry.metric, entry.value, locale), entry.date, entry.note ?: ""), initial, deletable = !entry.startsGoal && s.goals.none { it.initialEntryId == entryId })
    }

    fun saveEntry() {
        val sheet = _sheet.value as? ProgressSheet.Entry ?: return
        if (!canSave(sheet.form)) {
            _sheet.value = sheet.copy(form = sheet.form.copy(submitted = true))
            return
        }
        val value = parseDecimal(sheet.form.value, locale)?.let { v -> ready()?.entry(sheet.entryId)?.metric?.toStored(v) ?: v }
        act(
            block = { useCases.updateEntry(sheet.entryId, value, sheet.form.date, sheet.form.note) },
            // Read again until the entry shows the correction (DIV-225).
            settled = { after, _ -> after.entry(sheet.entryId)?.let { it.value == value && it.date == sheet.form.date } ?: true },
            onSuccess = { _sheet.value = null },
        )
    }

    /** RF-SAU-PROGRESSO-004: simple confirmation; the initial entry of a goal is refused (C02). */
    fun requestDeleteEntry() {
        val sheet = _sheet.value as? ProgressSheet.Entry ?: return
        if (!sheet.deletable) return
        _sheet.value = null
        _deleteEntry.value = sheet.entryId
    }

    fun cancelDeleteEntry() {
        val id = _deleteEntry.value ?: return
        _deleteEntry.value = null
        openEntry(id)
    }

    fun confirmDeleteEntry() {
        val id = _deleteEntry.value ?: return
        _deleteEntry.value = null
        act({ useCases.deleteEntry(id) }, onFailure = { e -> e.code == HealthErrors.INITIAL_ENTRY }, settled = { after, _ -> after.entry(id) == null }) {
            emit(HealthEffect.Snackbar(HealthMessage.EntryDeleted))
        }
    }

    override val leavesWithGoal: Boolean get() = true

    override fun onGoalDeleted(goal: Goal) {
        NoticeForNextScreen.leave(HealthMessage.GoalDeleted)
        emit(HealthEffect.Back)
    }

    fun isRefused(error: MfpError?): Boolean = error is MfpError.Forbidden
}

/** Medidas: the latest value of each catalog measure of a member, by group (RF-SAU-PROGRESSO-002, -005). */
@HiltViewModel
class MeasurementsViewModel @Inject constructor(useCases: HealthUseCases) : HealthViewModel(useCases) {
    private val _memberId = MutableStateFlow<String?>(null)
    val memberId: StateFlow<String?> = _memberId.asStateFlow()
    private var started = false

    override val asked: String? get() = _memberId.value
    override val hasSelector: Boolean get() = true

    fun start(memberId: String?) {
        // Back on the screen (from an assessment, a goal or another section): read again, what changed there shows here.
        if (started) return refresh()
        started = true
        // RN-APP-NAV-008: the member chosen in another section of Saúde is the one shown here.
        if (memberId != null) MfpDestinationMember.select(memberId)
        _memberId.value = memberId ?: MfpDestinationMember.selected.value
        viewModelScope.launch { MfpDestinationMember.selected.collect { id -> if (id != null && id != _memberId.value) show(id) } }
        refresh()
    }

    fun selectMember(id: String) {
        MfpDestinationMember.select(id)
        show(id)
    }

    private fun show(id: String) {
        _memberId.value = id
        readAgainIfUnknown()
    }

    fun member(s: HealthSnapshot): HealthMember = s.member(_memberId.value ?: s.viewerId) ?: s.viewer

    /** Latest entry of each catalog measure that has entries, in the catalog's order. */
    fun latest(s: HealthSnapshot): List<ProgressEntry> {
        val m = member(s)
        return MeasureCatalog.measures.mapNotNull { measure -> s.history(m.id, CatalogMetric(measure.id)).firstOrNull() }
    }

    /** A measure with an active goal opens the goal; the others open the measure (RF-SAU-PROGRESSO-005). */
    fun open(measureId: String) {
        val s = ready() ?: return
        val m = member(s)
        val goal = s.activeGoals(m.id, CatalogMetric(measureId)).firstOrNull()
        val other = m.id.takeIf { it != s.viewerId }
        emit(HealthEffect.Navigate(if (goal != null) MfpRoute.GoalDetail(goal.id, other) else MfpRoute.MeasureDetail(measureId, other)))
    }

    /** "Registrar medida" and "Nova avaliação": the assessment records one or more measures on a date. */
    fun newAssessment() {
        val s = ready() ?: return
        val m = member(s)
        emit(HealthEffect.Navigate(MfpRoute.BodyAssessment(m.id.takeIf { it != s.viewerId }, useCases.savedAssessments(m.id))))
    }
}
