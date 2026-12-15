package com.myfamilypal.feature.home.domain

import com.myfamilypal.core.common.MfpResult
import java.time.LocalDate

/**
 * What the Home reads, each from the module that owns it (RN-INI-RESUMO-009, ADR-0042): the Home keeps no copy of its
 * own. HTTP in dev and prod, in memory in the mock variant and in the tests (ADR-0051).
 */
interface HomeGateway {
    suspend fun myContext(): MfpResult<HomeContext>
    /** The menu of the week; `null` when the family has none. */
    suspend fun weekMenu(familyId: String, weekStart: LocalDate): MfpResult<WeekMenu?>
    /** Invites that were not delivered (expired), for admins (RN-INI-RESUMO-002). */
    suspend fun failedInvites(familyId: String): MfpResult<List<FailedInvite>>
    /** The active workout plan of whoever is using the app; `null` without a plan. */
    suspend fun workoutPlan(familyId: String, memberId: String): MfpResult<WorkoutPlanView?>
    /** Other members of the family (not removed). */
    suspend fun otherMembers(familyId: String, memberId: String): MfpResult<Int>
    suspend fun recipes(familyId: String): MfpResult<Int>
    suspend fun ownWorkouts(familyId: String, memberId: String): MfpResult<Int>
    /** `null` while the assistant does not serve QRY-ListConversations (INI-P-10). */
    suspend fun ownConversations(): MfpResult<Int?>
}
