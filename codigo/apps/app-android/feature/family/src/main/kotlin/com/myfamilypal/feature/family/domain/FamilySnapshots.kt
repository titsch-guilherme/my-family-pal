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

    /** A read of the account said the person is in a family, even if Família never opened here (DIV-2210). */
    suspend fun markFamily()

    /** [markFamily] was called or a family is stored, and neither was cleared. */
    suspend fun hasFamily(): Boolean

    /** The person has no family any more, or has new terms to accept: neither the family nor the mark stays. */
    suspend fun clear()
}
