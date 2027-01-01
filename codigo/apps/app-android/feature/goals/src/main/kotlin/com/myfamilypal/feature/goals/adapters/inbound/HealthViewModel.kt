package com.myfamilypal.feature.goals.adapters.inbound

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.code
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.goals.application.HealthUseCases
import com.myfamilypal.feature.goals.domain.Goal
import com.myfamilypal.feature.goals.domain.GoalRules
import com.myfamilypal.feature.goals.domain.GoalStatus
import com.myfamilypal.feature.goals.domain.HealthAccess
import com.myfamilypal.feature.goals.domain.HealthErrors
import com.myfamilypal.feature.goals.domain.HealthMember
import com.myfamilypal.feature.goals.domain.HealthSnapshot
import com.myfamilypal.feature.goals.domain.MemberKind
import com.myfamilypal.feature.goals.domain.Metric
import com.myfamilypal.feature.goals.domain.UpdateGoalCommand
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.time.LocalDate
import java.util.Locale

sealed interface Load<out T> {
    data object Loading : Load<Nothing>
    data class Failed(val error: MfpError) : Load<Nothing>
    data class Ready<T>(val value: T) : Load<T>
}

/** Snackbar messages; the screen turns each into a catalog text. */
sealed interface HealthMessage {
    data class GoalCreated(val title: String) : HealthMessage
    data class Recorded(val metric: Metric, val remaining: Double?) : HealthMessage
    data object GoalUpdated : HealthMessage
    data object GoalCompleted : HealthMessage
    data object GoalArchived : HealthMessage
    data object GoalReactivated : HealthMessage
    data object GoalDeleted : HealthMessage
    data object EntryDeleted : HealthMessage

    /** The command failed: nothing was kept, and the person tries again (DIV-2178). */
    data object NotSaved : HealthMessage
}

sealed interface HealthEffect {
    data class Navigate(val route: MfpRoute) : HealthEffect

    /** Goes to [route] and takes the current screen out of the stack: it is finished and must not come back. */
    data class Replace(val route: MfpRoute) : HealthEffect
    data object Back : HealthEffect

    /** Closes the screen, and [message] is said on the one the person goes back to, whatever it is. */
    data class BackSaying(val message: HealthMessage) : HealthEffect
    data class Snackbar(val message: HealthMessage) : HealthEffect
}

/** Form of a goal (create in 3 steps, or edit of title, target and deadline). Text fields keep what the person typed. */
data class GoalForm(
    val step: Int = 1,
    val type: com.myfamilypal.feature.goals.domain.GoalType = com.myfamilypal.feature.goals.domain.GoalType.BodyWeight,
    val measureId: String? = null,
    val performanceName: String = "",
    val performanceUnit: String = "",
    val search: String = "",
    val allMeasures: Boolean = false,
    val initial: String = "",
    val target: String = "",
    /** The measure [initial] and [target] were filled in for. */
    val valuesOf: com.myfamilypal.feature.goals.domain.Metric? = null,
    val deadline: LocalDate? = null,
    val title: String = "",
    val titleEdited: Boolean = false,
    /** Field → domain error code (HealthErrors). */
    val errors: Map<String, String> = emptyMap(),
)

sealed interface GoalDialog {
    /** "Você chegou a 2.000 m!": offer to complete; the status changes only if the person accepts (RN-SAU-OBJETIVO-005). */
    data class Reached(val goalId: String) : GoalDialog

    /** Simple or reinforced confirmation by the number of entries (RN-SAU-OBJETIVO-007). */
    data class Delete(val goalId: String, val understood: Boolean = false) : GoalDialog

    /** Health warning before the first goal of a dependent, and before editing one (RN-SAU-OBJETIVO-009). */
    data class DependentWarning(
        val memberId: String,
        val editGoalId: String? = null,
        /** The measure in Medidas whose "Criar objetivo" was tapped: the creation goes on from it (DIV-2298). */
        val measureId: String? = null,
    ) : GoalDialog
}

/**
 * Base of the health screens: the snapshot of the service, effects (navigation, Snackbar), and the operations on a goal
 * shared by the list and the goal's progress: actions sheet, edit, complete, archive, reactivate and delete.
 */
abstract class HealthViewModel(protected val useCases: HealthUseCases) : ViewModel() {
    private val effects = Channel<HealthEffect>(Channel.BUFFERED)
    val effect = effects.receiveAsFlow()

    protected val _snapshot = MutableStateFlow<Load<HealthSnapshot>>(Load.Loading)
    val snapshot: StateFlow<Load<HealthSnapshot>> = _snapshot.asStateFlow()

    private val _busy = MutableStateFlow(false)
    val busy: StateFlow<Boolean> = _busy.asStateFlow()

    /** Error of the last action (Banner); `null` clears it. */
    protected val _actionError = MutableStateFlow<MfpError?>(null)
    val actionError: StateFlow<MfpError?> = _actionError.asStateFlow()

    /** Goal whose actions sheet is open. */
    protected val _sheetGoal = MutableStateFlow<String?>(null)
    val sheetGoal: StateFlow<String?> = _sheetGoal.asStateFlow()

    protected val _dialog = MutableStateFlow<GoalDialog?>(null)
    val dialog: StateFlow<GoalDialog?> = _dialog.asStateFlow()

    /** Goal being edited (title, target, deadline), with its form. */
    protected val _edit = MutableStateFlow<Pair<String, GoalForm>?>(null)
    val edit: StateFlow<Pair<String, GoalForm>?> = _edit.asStateFlow()

    protected val locale: Locale get() = Locale.getDefault()

    /** A sheet over the screen shows [actionError] itself: the Snackbar of the screen would sit behind it. */
    protected open val showsOwnError: Boolean get() = false

    protected fun emit(effect: HealthEffect) {
        effects.trySend(effect)
    }

    fun ready(): HealthSnapshot? = (_snapshot.value as? Load.Ready)?.value

    /** The member this screen was opened for; null for whoever uses the app. */
    protected open val asked: String? get() = null

    /** The screen has the member selector: when who was chosen is no longer in the family, it goes back to "Você" there. */
    protected open val hasSelector: Boolean get() = false

    /** The family read has the member asked for. */
    protected fun has(s: HealthSnapshot): Boolean = asked.let { it == null || s.member(it) != null }

    /** Never the data of whoever uses the app in place of the member asked for, nor a record in their name (DIV-2095). */
    private fun shown(s: HealthSnapshot): Load<HealthSnapshot> = if (hasSelector || has(s)) Load.Ready(s) else Load.Failed(MfpError.NotFound())

    /**
     * The member chosen in another section may have joined the family after this screen read it (the screen stays alive
     * behind the others): when the screen shows again it reads again, so the member shows instead of the viewer. When
     * that reading fails, the earlier one stays only if it has the member.
     */
    open fun refresh() {
        viewModelScope.launch {
            _snapshot.value = when (val r = read()) {
                is MfpResult.Success -> shown(r.value)
                is MfpResult.Failure -> _snapshot.value.takeIf { it is Load.Ready && has(it.value) } ?: Load.Failed(r.error)
            }
            onRefreshed()
        }
    }

    /** "Tentar de novo" on a screen that could not be read: it shows the loading meanwhile, not the error (DIV-2098). */
    fun retry() {
        if (_snapshot.value !is Load.Failed) return
        _snapshot.value = Load.Loading
        refresh()
    }

    protected open suspend fun read(): MfpResult<HealthSnapshot> = useCases.snapshot()

    /** The member chosen just now, here or in another section: a family read before they joined is read again first. */
    protected fun readAgainIfUnknown() {
        if (ready()?.let(::has) != false) return
        _snapshot.value = Load.Loading
        refresh()
    }

    protected open fun onRefreshed() = Unit

    fun clearError() {
        _actionError.value = null
    }

    /**
     * Runs a command and rereads the snapshot. With [settled], the reading is repeated a few times, a little longer
     * each time, until what the command wrote shows: the service's read side catches up a moment after the command is
     * accepted, and against dev the first reading may not have it yet. With [leaves], the screen closes on success and keeps
     * what it was showing: a deleted record would leave it empty while it goes away.
     */
    protected fun <T> act(
        block: suspend () -> MfpResult<T>,
        onFailure: (MfpError) -> Boolean = { false },
        settled: ((HealthSnapshot, T) -> Boolean)? = null,
        leaves: Boolean = false,
        onSuccess: (T) -> Unit = {},
    ) {
        if (_busy.value) return
        viewModelScope.launch {
            _busy.value = true
            _actionError.value = null
            val result = block()
            when (result) {
                is MfpResult.Success -> {
                    for (wait in listOf(0L) + if (settled != null) SETTLE_WAITS else emptyList()) {
                        if (wait > 0) delay(wait)
                        val r = read()
                        if (r is MfpResult.Success) {
                            if (!leaves) _snapshot.value = shown(r.value)
                            if (settled == null || settled(r.value, result.value)) break
                        }
                    }
                    onSuccess(result.value)
                    onRefreshed()
                }
                // Never silent: the person has to know that nothing was kept (DIV-2178).
                is MfpResult.Failure -> if (!onFailure(result.error)) {
                    _actionError.value = result.error
                    if (!showsOwnError) emit(HealthEffect.Snackbar(HealthMessage.NotSaved))
                }
            }
            _busy.value = false
        }
    }

    protected fun member(id: String): HealthMember? = ready()?.member(id)

    fun canManage(memberId: String): Boolean {
        val s = ready() ?: return false
        val m = s.member(memberId) ?: return false
        return HealthAccess.canManageGoals(s.viewer, m)
    }

    fun canEditEntries(memberId: String): Boolean {
        val s = ready() ?: return false
        val m = s.member(memberId) ?: return false
        return HealthAccess.canEditEntries(s.viewer, m)
    }

    // ------------------------------------------------------------------------------------------ goal actions

    /** RF-SAU-OBJETIVO-004/-005/-006: the actions sheet of a goal. */
    fun openActions(goalId: String) {
        _sheetGoal.value = goalId
    }

    fun closeActions() {
        _sheetGoal.value = null
    }

    fun dismissDialog() {
        _dialog.value = null
    }

    /** RF-SAU-OBJETIVO-004: edit title, target or deadline (never type, unit or the initial value). */
    fun startEdit(goalId: String, skipWarning: Boolean = false) {
        val s = ready() ?: return
        val goal = s.goal(goalId) ?: return
        _sheetGoal.value = null
        // The guardian's warning (DEC-643): not for the dependent editing their own goal.
        if (!skipWarning && member(goal.memberId)?.kind == MemberKind.Dependent && goal.memberId != s.viewerId && !useCases.wasWarned(goal.memberId)) {
            _dialog.value = GoalDialog.DependentWarning(goal.memberId, editGoalId = goalId)
            return
        }
        val form = GoalForm(
            step = 3,
            type = goal.type,
            initial = formatMeasured(goal.metric, goal.initialValue, locale),
            target = formatNumber(goal.metric.toShown(goal.target), locale),
            deadline = goal.deadline,
            title = goal.title,
            titleEdited = true,
        )
        editOpened = form
        _edit.value = goalId to form
    }

    private var editOpened: GoalForm? = null

    /** Whether the name, the target or the deadline is no longer what the edition opened with (RN-SAU-OBJETIVO-012). */
    fun editChanged(): Boolean {
        val now = _edit.value?.second ?: return false
        val before = editOpened ?: return false
        return now.title != before.title || now.target != before.target || now.deadline != before.deadline
    }

    fun cancelEdit() {
        _edit.value = null
    }

    fun updateEdit(change: (GoalForm) -> GoalForm) {
        _edit.update { current -> current?.let { it.first to change(it.second).copy(errors = emptyMap()) } }
    }

    fun saveEdit() {
        val (goalId, form) = _edit.value ?: return
        val goal = ready()?.goal(goalId) ?: return
        val target = parseDecimal(form.target, locale)?.let { goal.metric.toStored(it) }
        val errors = buildMap {
            if (!GoalRules.isValidValue(target)) put("target", HealthErrors.VALUE_NOT_POSITIVE)
            else if (target == goal.initialValue) put("target", HealthErrors.TARGET_EQUALS_INITIAL)
            if (!GoalRules.isValidTitle(form.title)) put("title", HealthErrors.TITLE_INVALID)
        }
        if (errors.isNotEmpty()) {
            _edit.value = goalId to form.copy(errors = errors)
            return
        }
        act(
            block = {
                useCases.updateGoal(
                    UpdateGoalCommand(goalId, title = form.title, target = target, deadline = form.deadline, clearDeadline = form.deadline == null),
                    initialValue = goal.initialValue,
                )
            },
            // The goal is read again until it shows the new target, title and deadline (DIV-225).
            settled = { after, _ -> after.goal(goalId)?.let { it.target == target && it.title == form.title && it.deadline == form.deadline } ?: true },
            onSuccess = {
                _edit.value = null
                emit(HealthEffect.Snackbar(HealthMessage.GoalUpdated))
            },
        )
    }

    /** RF-SAU-OBJETIVO-005 C01: complete (from the sheet or when the target was reached). */
    fun complete(goalId: String) {
        _sheetGoal.value = null
        _dialog.value = null
        act({ useCases.completeGoal(goalId) }, settled = statusIs(goalId, GoalStatus.Completed), onSuccess = { say(HealthMessage.GoalCompleted) })
    }

    /** RF-SAU-OBJETIVO-005 C02 */
    fun archive(goalId: String) {
        _sheetGoal.value = null
        _dialog.value = null
        act({ useCases.archiveGoal(goalId) }, settled = statusIs(goalId, GoalStatus.Archived), onSuccess = { say(HealthMessage.GoalArchived) })
    }

    /** RF-SAU-OBJETIVO-005 C03 */
    fun reactivate(goalId: String) {
        _sheetGoal.value = null
        act({ useCases.reactivateGoal(goalId) }, settled = statusIs(goalId, GoalStatus.Active), onSuccess = {
            onReactivated(goalId)
            say(HealthMessage.GoalReactivated)
        })
    }

    /** RF-SAU-OBJETIVO-006: open the simple or reinforced confirmation. */
    fun requestDelete(goalId: String) {
        _sheetGoal.value = null
        _dialog.value = GoalDialog.Delete(goalId)
    }

    fun setUnderstood(value: Boolean) {
        _dialog.update { (it as? GoalDialog.Delete)?.copy(understood = value) ?: it }
    }


    fun confirmDelete() {
        val d = _dialog.value as? GoalDialog.Delete ?: return
        val goal = ready()?.goal(d.goalId) ?: return
        if (GoalRules.deleteConfirmation(goal.entryCount) == GoalRules.DeleteConfirmation.Reinforced && !d.understood) return
        _dialog.value = null
        act({ useCases.deleteGoal(d.goalId) }, settled = { after, _ -> after.goal(d.goalId) == null }, leaves = leavesWithGoal, onSuccess = { onGoalDeleted(goal) })
    }

    /** The screen is about the goal, and closes when the goal is deleted ([onGoalDeleted]). */
    protected open val leavesWithGoal: Boolean get() = false

    protected open fun onGoalDeleted(goal: Goal) = say(HealthMessage.GoalDeleted)

    /** What an action did, in the Snackbar (RN-SAU-OBJETIVO-011). */
    private fun say(message: HealthMessage) = emit(HealthEffect.Snackbar(message))

    /** After "Reativar": the list goes back to the active goals, where the goal now is (DIV-226). */
    protected open fun onReactivated(goalId: String) = Unit

    /** The goal reads with [status] (or is gone): what a status command waits for before showing the screen again. */
    protected fun <T> statusIs(goalId: String, status: GoalStatus): (HealthSnapshot, T) -> Boolean =
        { after, _ -> after.goal(goalId)?.status?.let { it == status } ?: true }

    /** "Entendi" on the health warning of a dependent: create or edit goes on (RN-SAU-OBJETIVO-009). */
    fun acceptWarning() {
        val d = _dialog.value as? GoalDialog.DependentWarning ?: return
        useCases.rememberWarned(d.memberId)
        _dialog.value = null
        if (d.editGoalId != null) startEdit(d.editGoalId, skipWarning = true) else onWarningAccepted(d.measureId)
    }

    protected open fun onWarningAccepted(measureId: String?) = Unit

    /** "Concluir objetivo" from the reached dialog; "Agora não" keeps it active. */
    fun acceptReached() {
        val d = _dialog.value as? GoalDialog.Reached ?: return
        complete(d.goalId)
    }

    protected fun statusOf(goalId: String): GoalStatus? = ready()?.goal(goalId)?.status

    protected fun isFieldError(error: MfpError, code: String) = error.code == code

    private companion object {
        /** About 10 s in all before showing what there is (the read side usually takes under a second). */
        val SETTLE_WAITS = listOf(300L, 700L, 1_000L, 2_000L, 3_000L, 3_000L)
    }

}
