package com.myfamilypal.feature.home.domain

import java.time.LocalDate

/**
 * What the Home showed last on this device: it opens with it at once and reads again (RF-APP-DADOS-001,
 * RF-INI-RESUMO-007 C03). A read that never answered is `null`.
 */
data class HomeSnapshot(
    val context: HomeContext,
    val members: List<PanelMember>?,
    val menus: List<WeekMenu>?,
    val nutrition: HomeNutritionSummary?,
    val health: HomeHealthSummary?,
    val invites: List<FailedInvite>?,
    val earlierDays: Int?,
    /** When it came from the services (epoch millis): the time of "Sem conexão, mostrando dados de {hora}". */
    val savedAt: Long,
)

/** What the Home keeps on the device. */
interface HomeStore {
    suspend fun snapshot(): HomeSnapshot?
    suspend fun keep(snapshot: HomeSnapshot)
    /** The last day whose completion was celebrated on this device (RN-INI-PAINEL-008). */
    suspend fun lastCelebrated(memberId: String): LocalDate?
    suspend fun celebrated(memberId: String, date: LocalDate)
}
