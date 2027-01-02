package com.myfamilypal.feature.home.fake

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.home.domain.FailedInvite
import com.myfamilypal.feature.home.domain.HomeContext
import com.myfamilypal.feature.home.domain.HomeGateway
import com.myfamilypal.feature.home.domain.HomeHealthSummary
import com.myfamilypal.feature.home.domain.HomeNutritionSummary
import com.myfamilypal.feature.home.domain.McpRequest
import com.myfamilypal.feature.home.domain.PanelMember
import com.myfamilypal.feature.home.domain.SummaryPeriod
import com.myfamilypal.feature.home.domain.WeekMenu
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.LocalTime
import kotlinx.coroutines.awaitCancellation

/**
 * Sample data of the InicioPainel prototype (ADR-0051: mock variant and tests only), the same as the web-app's local build
 * and the iPhone's: Tuesday, 8 December 2026; Guilherme is admin; Ana's invite expired and the menu of the week is a draft.
 * [state] is a prototype state; the numbers are those of [FakePanel].
 */
class FakeHomeGateway(private val state: String? = null) : HomeGateway {
    private val panel = FakePanel(state)

    override suspend fun myContext(): MfpResult<HomeContext> {
        if (state == "carregando") awaitCancellation()
        return MfpResult.Success(HomeContext("Guilherme", "F-SILVA", "M-GUILHERME", isAdmin = true))
    }

    override suspend fun members(familyId: String): MfpResult<List<PanelMember>> = MfpResult.Success(panel.members)

    override suspend fun weekMenu(familyId: String, weekStart: LocalDate): MfpResult<WeekMenu?> = MfpResult.Success(panel.menu?.takeIf { it.weekStart == weekStart })

    override suspend fun nutritionSummary(familyId: String, period: SummaryPeriod): MfpResult<HomeNutritionSummary> = MfpResult.Success(panel.nutrition(period))

    override suspend fun healthSummary(familyId: String, period: SummaryPeriod): MfpResult<HomeHealthSummary> =
        if (state == "erroSaude") MfpResult.Failure(MfpError.Network()) else MfpResult.Success(panel.health(period))

    override suspend fun failedInvites(familyId: String): MfpResult<List<FailedInvite>> =
        MfpResult.Success(if (state in FAILED_INVITE) listOf(FailedInvite("I-ANA", "Ana", "m-ana3")) else emptyList())

    override suspend fun ownConversations(): MfpResult<Int?> = MfpResult.Success(if (state in NEW_FAMILY) 0 else 1)

    override suspend fun mcpRequests(): MfpResult<List<McpRequest>> = MfpResult.Success(emptyList())

    companion object {
        private val NEW_FAMILY = setOf("vazio", "guiaAlimentacao", "guiaSaude")
        private val TIMES = mapOf(
            "vazio" to LocalTime.of(9, 0),
            "guiaAlimentacao" to LocalTime.of(9, 0),
            "guiaSaude" to LocalTime.of(9, 0),
            "sequenciaZerada" to LocalTime.of(12, 0),
            "nadaPendente" to LocalTime.of(12, 30),
            "treinoEmAndamento" to LocalTime.of(18, 20),
            "acimaDaMeta" to LocalTime.of(21, 30),
            "feito" to LocalTime.of(21, 30),
        )
        private val FAILED_INVITE = setOf(null, "andamento", "semConexao")

        /** Device time of each prototype state, on 8 December 2026. */
        fun timeOf(state: String?): LocalDateTime = LocalDate.of(2026, 12, 8).atTime(TIMES[state] ?: LocalTime.of(19, 30))

        /** Home shortcuts the member chose in a prototype state. */
        val SHORTCUTS: Map<String, List<String>> = mapOf("comAtalhos" to listOf("nutrition/recipes", "health/measurements"))

        /** Record of the streak, in the state that shows it. */
        val BEST_STREAK: Map<String, Int> = mapOf("sequenciaZerada" to 12)
    }
}
