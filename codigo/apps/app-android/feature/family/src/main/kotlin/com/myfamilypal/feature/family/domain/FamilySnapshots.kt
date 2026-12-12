package com.myfamilypal.feature.family.domain

/** Último estado conhecido da família no aparelho (RF-APP-DADOS-001): a tela abre com ele e atualiza em seguida. */
data class FamilySnapshot(
    val context: MyContext,
    val family: FamilySummary,
    val members: List<MemberItem>,
    val invites: List<PendingInvite>,
    val profiles: Map<String, MemberProfile>,
    /** Quando os dados vieram do servidor (epoch ms): a hora do aviso "Sem conexão, mostrando dados de {hora}". */
    val savedAt: Long,
)

/** Porta do armazenamento local (Room no Android, ADR-0038). */
interface FamilySnapshots {
    suspend fun read(): FamilySnapshot?
    suspend fun write(snapshot: FamilySnapshot)
}
