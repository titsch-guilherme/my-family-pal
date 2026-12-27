package com.myfamilypal.feature.family.adapters.outbound

import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.feature.family.domain.ContextFamily
import com.myfamilypal.feature.family.domain.FamilyRules
import com.myfamilypal.feature.family.domain.FamilySnapshot
import com.myfamilypal.feature.family.domain.FamilySnapshots
import com.myfamilypal.feature.family.domain.FamilySummary
import com.myfamilypal.feature.family.domain.InviteState
import com.myfamilypal.feature.family.domain.InviteType
import com.myfamilypal.feature.family.domain.MemberItem
import com.myfamilypal.feature.family.domain.MemberKind
import com.myfamilypal.feature.family.domain.MemberProfile
import com.myfamilypal.feature.family.domain.MemberRole
import com.myfamilypal.feature.family.domain.MemberStatus
import com.myfamilypal.feature.family.domain.MyContext
import com.myfamilypal.feature.family.domain.PendingInvite
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import javax.inject.Inject

/**
 * The last known family state, stored on the device (Room through [LocalCache], ADR-0038) so the screen opens with
 * it and refreshes in the background (RF-APP-DADOS-001; RN-APP-DADOS-001). Deleted with the rest of the cache when the
 * session ends or another account signs in (`SessionDataCleanup` in the app, cr01 CMP-001).
 */
class FamilySnapshotStore @Inject constructor(private val cache: LocalCache) : FamilySnapshots {

    override suspend fun read(): FamilySnapshot? = runCatching {
        cache.get(KEY)?.let { json.decodeFromString(Stored.serializer(), it).toSnapshot() }
    }.getOrNull()

    override suspend fun write(snapshot: FamilySnapshot) {
        cache.put(KEY, json.encodeToString(Stored.serializer(), Stored.of(snapshot)))
        markFamily(mayOpen = !FamilyRules.hasNewTerms(snapshot.context))
    }

    override suspend fun markFamily(mayOpen: Boolean) = cache.put(MARK_KEY, if (mayOpen) MARKED else "")

    override suspend fun hasFamily(): Boolean = cache.get(MARK_KEY) == MARKED

    /** The cache deletes only everything at once: empty entries, taken as nothing stored. */
    override suspend fun clear() {
        cache.put(MARK_KEY, "")
        cache.put(KEY, "")
    }

    @Serializable
    private data class Stored(
        val context: StoredContext,
        val family: StoredFamily,
        val members: List<StoredMember>,
        val invites: List<StoredInvite>,
        val profiles: Map<String, StoredProfile>,
        val savedAt: Long,
    ) {
        fun toSnapshot() = FamilySnapshot(
            context.toDomain(),
            FamilySummary(family.familyId, family.name, family.adminMemberIds, family.activeMemberCount),
            members.map { it.toDomain() },
            invites.map { PendingInvite(it.inviteId, it.type, it.targetMemberId, it.invitedName, it.state, it.expiresAt) },
            profiles.mapValues { MemberProfile(it.value.member.toDomain(), it.value.email) },
            savedAt,
        )

        companion object {
            fun of(s: FamilySnapshot) = Stored(
                StoredContext.of(s.context),
                StoredFamily(s.family.familyId, s.family.name, s.family.adminMemberIds, s.family.activeMemberCount),
                s.members.map(StoredMember::of),
                s.invites.map { StoredInvite(it.inviteId, it.type, it.targetMemberId, it.invitedName, it.state, it.expiresAt) },
                s.profiles.mapValues { StoredProfile(StoredMember.of(it.value.member), it.value.email) },
                s.savedAt,
            )
        }
    }

    @Serializable
    private data class StoredContext(
        val userId: String,
        val displayName: String,
        val family: StoredContextFamily?,
        val guardianOf: List<String>,
        val termsAcceptedVersion: String? = null,
        val termsAcceptedAt: String? = null,
    ) {
        fun toDomain() = MyContext(userId, displayName, family?.let { ContextFamily(it.familyId, it.name, it.memberId, it.kind, it.role) }, guardianOf, termsAcceptedVersion, termsAcceptedAt)

        companion object {
            fun of(c: MyContext) = StoredContext(
                c.userId,
                c.displayName,
                c.family?.let { StoredContextFamily(it.familyId, it.name, it.memberId, it.kind, it.role) },
                c.guardianOf,
                c.termsAcceptedVersion,
                c.termsAcceptedAt,
            )
        }
    }

    @Serializable
    private data class StoredContextFamily(val familyId: String, val name: String, val memberId: String, val kind: MemberKind, val role: MemberRole?)

    @Serializable
    private data class StoredFamily(val familyId: String, val name: String, val adminMemberIds: List<String>, val activeMemberCount: Int)

    @Serializable
    private data class StoredMember(
        val memberId: String,
        val displayName: String,
        val kind: MemberKind,
        val role: MemberRole?,
        val status: MemberStatus,
        val hasLinkedAccount: Boolean,
        val isGuardianOf: Boolean,
    ) {
        fun toDomain() = MemberItem(memberId, displayName, kind, role, status, hasLinkedAccount, isGuardianOf)

        companion object {
            fun of(m: MemberItem) = StoredMember(m.memberId, m.displayName, m.kind, m.role, m.status, m.hasLinkedAccount, m.isGuardianOf)
        }
    }

    @Serializable
    private data class StoredInvite(val inviteId: String, val type: InviteType, val targetMemberId: String, val invitedName: String, val state: InviteState, val expiresAt: String)

    @Serializable
    private data class StoredProfile(val member: StoredMember, val email: String?)

    private companion object {
        const val KEY = "family.snapshot.v1"
        private const val MARK_KEY = "family.member.v1"
        private const val MARKED = "true"
        val json = Json { ignoreUnknownKeys = true }
    }
}
