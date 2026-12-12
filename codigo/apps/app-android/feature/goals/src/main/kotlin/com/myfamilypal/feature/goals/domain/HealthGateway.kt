package com.myfamilypal.feature.goals.domain

import com.myfamilypal.core.common.MfpResult
import java.time.LocalDate

/** Commands and queries of the health service for goals, progress and body assessments (codigo/contratos/health). */
interface HealthGateway {
    /** ListGoals + GetProgressHistory of the visible members, with the family's members and the signed-in one. */
    suspend fun snapshot(): MfpResult<HealthSnapshot>

    /** CreateGoal: the initial value becomes the first entry (RN-SAU-OBJETIVO-003). Returns the goal id. */
    suspend fun createGoal(command: CreateGoalCommand): MfpResult<String>

    /** UpdateGoal: title, target, deadline or status; never type, unit or initial value. */
    suspend fun updateGoal(command: UpdateGoalCommand): MfpResult<Unit>

    /** DeleteGoal: the goal and all its entries (irreversible). */
    suspend fun deleteGoal(goalId: String): MfpResult<Unit>

    /** RecordProgress: counts for every active goal of the measure. Returns the entry id. */
    suspend fun recordProgress(command: RecordProgressCommand): MfpResult<String>

    /** UpdateProgressEntry: keeps author and creation, stores who edited. */
    suspend fun updateEntry(entryId: String, value: Double, date: LocalDate, note: String?): MfpResult<Unit>

    /** DeleteProgressEntry (never the initial entry of a goal). */
    suspend fun deleteEntry(entryId: String): MfpResult<Unit>

    /** RecordBodyAssessment: one entry per measure, plus the estimated body fat when it applies. Returns the id. */
    suspend fun recordAssessment(command: RecordAssessmentCommand): MfpResult<String>

    /** DeleteBodyAssessment: removes its entries too. */
    suspend fun deleteAssessment(assessmentId: String): MfpResult<Unit>
}

data class CreateGoalCommand(
    val memberId: String,
    val type: GoalType,
    val metric: Metric,
    val title: String,
    val initialValue: Double,
    val target: Double,
    val deadline: LocalDate?,
)

data class UpdateGoalCommand(
    val goalId: String,
    val title: String? = null,
    val target: Double? = null,
    val deadline: LocalDate? = null,
    val clearDeadline: Boolean = false,
    val status: GoalStatus? = null,
)

data class RecordProgressCommand(
    val memberId: String,
    val metric: Metric,
    val value: Double,
    val date: LocalDate,
    val note: String? = null,
)

data class RecordAssessmentCommand(
    val memberId: String,
    val protocolId: String?,
    val date: LocalDate,
    val values: Map<String, Double>,
    /** Asked only for the calculation when the profile has none; never stored in the profile. */
    val sex: Sex? = null,
    val age: Int? = null,
)
