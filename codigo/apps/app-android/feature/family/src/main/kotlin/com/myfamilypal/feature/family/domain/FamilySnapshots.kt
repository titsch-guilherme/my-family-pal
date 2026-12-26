package com.myfamilypal.feature.family.domain

/** Last known family state on the device (RF-APP-DADOS-001): the screen opens with it and refreshes next. */
data class FamilySnapshot(
    val context: MyContext,
    val family: FamilySummary,
    val members: List<MemberItem>,
    val invites: List<PendingInvite>,
    val profiles: Map<String, MemberProfile>,
    /** When the data came from the server (epoch ms): the time of the "Sem conexão, mostrando dados de {hora}" notice. */
    val savedAt: Long,
)

/** Port of the local storage (Room on Android, ADR-0038). */
interface FamilySnapshots {
    suspend fun read(): FamilySnapshot?
    suspend fun write(snapshot: FamilySnapshot)

    /** The person has no family any more: nothing of the old one opens here again. */
    suspend fun clear()
}
