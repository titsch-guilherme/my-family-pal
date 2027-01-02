package com.myfamilypal.feature.home.domain

import com.myfamilypal.core.common.MfpResult
import java.time.LocalDate

/**
 * What the Home reads, each from the module that owns it (RN-INI-RESUMO-009, ADR-0042): the Home keeps no truth of its
 * own. HTTP in dev and prod, in memory in the mock variant and in the tests (ADR-0051).
 */
interface HomeGateway {
    suspend fun myContext(): MfpResult<HomeContext>
    /** Every member of the family, in the order of the Family screen. */
    suspend fun members(familyId: String): MfpResult<List<PanelMember>>
    /** The menu of the week; `null` when the family has none. */
    suspend fun weekMenu(familyId: String, weekStart: LocalDate): MfpResult<WeekMenu?>
    /** The diary of the family in the period, in one query (RN-INI-PAINEL-011). */
    suspend fun nutritionSummary(familyId: String, period: SummaryPeriod): MfpResult<HomeNutritionSummary>
    /** Workouts and goals of the family in the period, in one query (RN-INI-PAINEL-011). */
    suspend fun healthSummary(familyId: String, period: SummaryPeriod): MfpResult<HomeHealthSummary>
    /** Invites that were not delivered (expired), for admins (RN-INI-RESUMO-002). */
    suspend fun failedInvites(familyId: String): MfpResult<List<FailedInvite>>
    /** `null` while the assistant does not serve QRY-ListConversations (INI-P-10). */
    suspend fun ownConversations(): MfpResult<Int?>
    /** The AI apps waiting for an answer of this person; none for who cannot use the MCP (RF-IA-MCP-010 C02). */
    suspend fun mcpRequests(): MfpResult<List<McpRequest>>
}
