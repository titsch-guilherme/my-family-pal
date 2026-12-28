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
import com.myfamilypal.feature.goals.domain.Goal
import com.myfamilypal.feature.goals.domain.HealthSnapshot
import com.myfamilypal.core.common.map
import java.time.Instant
import java.time.LocalDate
import java.util.concurrent.ConcurrentHashMap

/** One use case per intent; input is validated here before it reaches the service (the service validates again). */
class HealthUseCases(
    val gateway: HealthGateway,
    private val clock: () -> Long = System::currentTimeMillis,
    private val today: () -> LocalDate = gateway::today,
) {
    /**
     * Goals created here that the read model may not have yet (RN-APP-DADOS-008, FL-APP-DADOS-03): each read shows them
     * until it brings them itself, for at most [SAVED_GOAL_MS]. The list then shows the goal saved on the way back.
     */
    private val savedGoals = LinkedHashMap<String, Pair<Goal, Long>>()

    /** Assessments saved here since the app opened, by member: tells a new assessment from the saved one (DIV-1974). */
    private val savedAssessments = ConcurrentHashMap<String, Int>()

    fun savedAssessments(memberId: String): Int = savedAssessments[memberId] ?: 0

    /**
     * Dependents whose health warning this account already read since the app opened, on any screen of Saúde
     * (RN-SAU-OBJETIVO-009, DEC-2297).
     */
    private val warned: MutableSet<String> = ConcurrentHashMap.newKeySet()

    fun wasWarned(memberId: String): Boolean = memberId in warned

    fun rememberWarned(memberId: String) { warned += memberId }

    private fun invalid(code: String, field: String? = null): MfpResult.Failure =
        MfpResult.Failure(MfpError.Validation(code = code, fields = listOfNotNull(field?.let { com.myfamilypal.core.common.FieldError(it, code) })))

    /** With [goalId], also which entries are of that goal; when that cannot be read, the goal shows every entry of its measure. */
    suspend fun snapshot(goalId: String? = null): MfpResult<HealthSnapshot> {
        val all = gateway.snapshot().map(::withSavedGoals)
        val goal = goalId?.let { (all as? MfpResult.Success)?.value?.goal(it) } ?: return all
        val entries = (gateway.goalEntries(goal) as? MfpResult.Success)?.value ?: return all
        return all.map { it.copy(goalEntries = mapOf(goal.id to entries)) }
    }

    /** The read, plus the goals saved here that it does not bring yet; a goal the read brings is forgotten. */
    fun withSavedGoals(snapshot: HealthSnapshot): HealthSnapshot = synchronized(savedGoals) {
        val now = clock()
        savedGoals.entries.removeAll { (id, saved) -> now - saved.second > SAVED_GOAL_MS || snapshot.goal(id) != null }
        if (savedGoals.isEmpty()) snapshot else snapshot.copy(goals = snapshot.goals + savedGoals.values.map { it.first })
    }

    private fun rememberCreated(command: CreateGoalCommand, goalId: String) = synchronized(savedGoals) {
        val now = clock()
        savedGoals[goalId] = GoalRules.fromCreation(command, goalId, today(), Instant.ofEpochMilli(now)) to now
    }

    private fun forget(goalId: String) = synchronized(savedGoals) { savedGoals.remove(goalId) }

    /** The session ended or another account signed in: what was created here and who was looking are of the previous one. */
    fun forgetSaved() {
        synchronized(savedGoals) { savedGoals.clear() }
        savedAssessments.clear()
        warned.clear()
        gateway.signedOut()
    }

    /** RF-SAU-OBJETIVO-002, RF-SAU-OBJETIVO-007 */
    suspend fun createGoal(command: CreateGoalCommand): MfpResult<String> = when {
        !GoalRules.isValidValue(command.initialValue) -> invalid(HealthErrors.VALUE_NOT_POSITIVE, "initialValue")
        !GoalRules.isValidValue(command.target) -> invalid(HealthErrors.VALUE_NOT_POSITIVE, "targetValue")
        command.target == command.initialValue -> invalid(HealthErrors.TARGET_EQUALS_INITIAL, "targetValue")
        !GoalRules.isValidTitle(command.title) -> invalid(HealthErrors.TITLE_INVALID, "title")
        command.deadline != null && !command.deadline.isAfter(today()) -> invalid(HealthErrors.PAST_DEADLINE, "deadline")
        else -> command.copy(title = command.title.trim()).let { trimmed ->
            gateway.createGoal(trimmed).also { r -> if (r is MfpResult.Success) rememberCreated(trimmed, r.value) }
        }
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
    suspend fun deleteGoal(goalId: String) = gateway.deleteGoal(goalId).also { if (it is MfpResult.Success) forget(goalId) }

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
        return gateway.recordAssessment(inputs).also { if (it is MfpResult.Success) savedAssessments.merge(command.memberId, 1, Int::plus) }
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

    companion object {
        /** How long a saved goal waits for the read model (the settle of DEC-372 takes up to 15 s). */
        const val SAVED_GOAL_MS = 60_000L
    }
}
