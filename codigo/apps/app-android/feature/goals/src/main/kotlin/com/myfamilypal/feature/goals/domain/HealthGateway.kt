package com.myfamilypal.feature.goals.domain

import com.myfamilypal.core.common.MfpResult
import java.time.LocalDate

/** Commands and queries of the health service for goals, progress and body assessments (codigo/contratos/health). */
interface HealthGateway {
    /** The session ended: what is kept in memory for the account goes with it (ADR-0038, DIV-2090). */
    fun signedOut() = Unit

    /** The member's local date: the device clock in the HTTP adapter (DEC-120), the seed's day in the fake. */
    fun today(): LocalDate

    /** ListGoals + GetProgressHistory of the visible members, with the family's members and the signed-in one. */
    suspend fun snapshot(): MfpResult<HealthSnapshot>

    /** GetProgressHistory of a goal: the ids of what counts for it and of the older entries of its measure (RN-SAU-PROGRESSO-008). */
    suspend fun goalEntries(goal: Goal): MfpResult<Set<String>>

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

    /** GetHealthProfile: the adult's optional profile, with null in what was not filled (RN-SAU-PROGRESSO-011). */
    suspend fun healthProfile(memberId: String): MfpResult<HealthProfile>

    /** UpdateHealthProfile: a field left out does not change; a cleared field is erased. */
    suspend fun updateHealthProfile(command: UpdateHealthProfileCommand): MfpResult<Unit>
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
    /**
     * `estimateInputs` (RN-SAU-PROGRESSO-010/-011): the sex and the date of birth checked or entered before the
     * calculation, sent together and saved in the health profile by the service; without them the service uses the profile.
     */
    val sex: Sex? = null,
    val birthDate: LocalDate? = null,
)

data class UpdateHealthProfileCommand(
    val memberId: String,
    val sex: Sex? = null,
    val birthDate: LocalDate? = null,
    val heightCm: Double? = null,
    val activityLevel: String? = null,
    val restingEnergyKcal: Int? = null,
    /** Fields erased (null in the contract); a field neither set nor cleared stays as it is. */
    val cleared: Set<HealthProfileField> = emptySet(),
)
