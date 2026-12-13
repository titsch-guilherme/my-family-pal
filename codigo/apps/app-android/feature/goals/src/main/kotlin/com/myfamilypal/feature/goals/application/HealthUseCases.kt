package com.myfamilypal.feature.goals.application

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.goals.domain.BodyAssessmentRules
import com.myfamilypal.feature.goals.domain.CatalogMetric
import com.myfamilypal.feature.goals.domain.CreateGoalCommand
import com.myfamilypal.feature.goals.domain.GoalRules
import com.myfamilypal.feature.goals.domain.GoalStatus
import com.myfamilypal.feature.goals.domain.HealthErrors
import com.myfamilypal.feature.goals.domain.HealthGateway
import com.myfamilypal.feature.goals.domain.MeasureCatalog
import com.myfamilypal.feature.goals.domain.RecordAssessmentCommand
import com.myfamilypal.feature.goals.domain.RecordProgressCommand
import com.myfamilypal.feature.goals.domain.UpdateGoalCommand
import com.myfamilypal.feature.goals.domain.UpdateHealthProfileCommand
import java.time.LocalDate

/** One use case per intent; input is validated here before it reaches the service (the service validates again). */
class HealthUseCases(val gateway: HealthGateway, private val today: () -> LocalDate = gateway::today) {

    private fun invalid(code: String, field: String? = null): MfpResult.Failure =
        MfpResult.Failure(MfpError.Validation(code = code, fields = listOfNotNull(field?.let { com.myfamilypal.core.common.FieldError(it, code) })))

    suspend fun snapshot() = gateway.snapshot()

    /** RF-SAU-OBJETIVO-002, RF-SAU-OBJETIVO-007 */
    suspend fun createGoal(command: CreateGoalCommand): MfpResult<String> = when {
        !GoalRules.isValidValue(command.initialValue) -> invalid(HealthErrors.VALUE_NOT_POSITIVE, "initialValue")
        !GoalRules.isValidValue(command.target) -> invalid(HealthErrors.VALUE_NOT_POSITIVE, "targetValue")
        command.target == command.initialValue -> invalid(HealthErrors.TARGET_EQUALS_INITIAL, "targetValue")
        !GoalRules.isValidTitle(command.title) -> invalid(HealthErrors.TITLE_INVALID, "title")
        command.deadline != null && !command.deadline.isAfter(today()) -> invalid(HealthErrors.PAST_DEADLINE, "deadline")
        else -> gateway.createGoal(command.copy(title = command.title.trim()))
    }

    /** RF-SAU-OBJETIVO-004 (title, target, deadline) and RF-SAU-OBJETIVO-005 (status). */
    suspend fun updateGoal(command: UpdateGoalCommand, initialValue: Double? = null): MfpResult<Unit> = when {
        command.title != null && !GoalRules.isValidTitle(command.title) -> invalid(HealthErrors.TITLE_INVALID, "title")
        command.target != null && !GoalRules.isValidValue(command.target) -> invalid(HealthErrors.VALUE_NOT_POSITIVE, "targetValue")
        command.target != null && command.target == initialValue -> invalid(HealthErrors.TARGET_EQUALS_INITIAL, "targetValue")
        else -> gateway.updateGoal(command.copy(title = command.title?.trim()))
    }

    suspend fun completeGoal(goalId: String) = gateway.updateGoal(UpdateGoalCommand(goalId, status = GoalStatus.Completed))
    suspend fun archiveGoal(goalId: String) = gateway.updateGoal(UpdateGoalCommand(goalId, status = GoalStatus.Archived))
    suspend fun reactivateGoal(goalId: String) = gateway.updateGoal(UpdateGoalCommand(goalId, status = GoalStatus.Active))

    /** RF-SAU-OBJETIVO-006 */
    suspend fun deleteGoal(goalId: String) = gateway.deleteGoal(goalId)

    /** The value is positive (two decimals at most) and the date is not in the future (RN-SAU-PROGRESSO-001/-003). */
    fun validateEntry(value: Double?, date: LocalDate): List<String> = listOfNotNull(
        if (!GoalRules.isValidValue(value)) HealthErrors.VALUE_NOT_POSITIVE else null,
        if (date.isAfter(today())) HealthErrors.FUTURE_DATE else null,
    )

    /** RF-SAU-PROGRESSO-001, -005, -006 */
    suspend fun recordProgress(command: RecordProgressCommand): MfpResult<String> {
        val errors = validateEntry(command.value, command.date)
        if (errors.isNotEmpty()) return invalid(errors.first())
        return gateway.recordProgress(command.copy(note = command.note?.trim()?.take(GoalRules.NOTE_MAX)?.ifEmpty { null }))
    }

    /** RF-SAU-PROGRESSO-003 */
    suspend fun updateEntry(entryId: String, value: Double?, date: LocalDate, note: String?): MfpResult<Unit> {
        val errors = validateEntry(value, date)
        if (errors.isNotEmpty()) return invalid(errors.first())
        return gateway.updateEntry(entryId, value!!, date, note?.trim()?.take(GoalRules.NOTE_MAX)?.ifEmpty { null })
    }

    /** RF-SAU-PROGRESSO-004 */
    suspend fun deleteEntry(entryId: String) = gateway.deleteEntry(entryId)

    /** Codes per measure id of an assessment: out of range, or missing in the protocol (RF-SAU-PROGRESSO-007). */
    fun validateAssessment(protocolId: String?, values: Map<String, Double?>): Map<String, String> {
        val errors = linkedMapOf<String, String>()
        values.forEach { (id, value) ->
            val measure = MeasureCatalog.measure(id) ?: return@forEach
            if (value != null && !BodyAssessmentRules.isValid(measure, value)) errors[id] = HealthErrors.OUT_OF_RANGE
        }
        BodyAssessmentRules.missing(protocolId, values.filterValues { it != null }.mapValues { it.value!! })
            .forEach { errors.putIfAbsent(it, HealthErrors.PROTOCOL_INCOMPLETE) }
        return errors
    }

    /**
     * RF-SAU-PROGRESSO-007, RF-SAU-PROGRESSO-008. The sex and the date of birth go together (`estimateInputs`) and the
     * service saves them in the health profile; an adult under 18 on the assessment date is refused before sending.
     */
    suspend fun recordAssessment(command: RecordAssessmentCommand): MfpResult<String> {
        if (command.values.isEmpty()) return invalid(HealthErrors.EMPTY_ASSESSMENT)
        if (command.date.isAfter(today())) return invalid(HealthErrors.FUTURE_DATE, "date")
        val errors = validateAssessment(command.protocolId, command.values)
        if (errors.isNotEmpty()) return invalid(errors.values.first(), errors.keys.first())
        val inputs = if (command.sex != null && command.birthDate != null) command else command.copy(sex = null, birthDate = null)
        inputs.birthDate?.let { b -> BodyAssessmentRules.birthDateError(b, command.date, today())?.let { return invalid(it, "birthDate") } }
        return gateway.recordAssessment(inputs)
    }

    /** RF-SAU-PROGRESSO-008: the profile shown before the calculation (RN-SAU-PROGRESSO-011). */
    suspend fun healthProfile(memberId: String) = gateway.healthProfile(memberId)

    /** RN-SAU-PROGRESSO-011: what the person entered goes to the profile; a date of birth is never in the future. */
    suspend fun updateHealthProfile(command: UpdateHealthProfileCommand): MfpResult<Unit> {
        if (command.birthDate?.isAfter(today()) == true) return invalid(HealthErrors.FUTURE_DATE, "birthDate")
        return gateway.updateHealthProfile(command)
    }

    suspend fun deleteAssessment(assessmentId: String) = gateway.deleteAssessment(assessmentId)

    /** The initial value suggested by a new goal: the latest entry of the measure (RN-SAU-PROGRESSO-008). */
    fun suggestedInitial(snapshot: com.myfamilypal.feature.goals.domain.HealthSnapshot, memberId: String, measureId: String) =
        snapshot.history(memberId, CatalogMetric(measureId)).firstOrNull()
}
