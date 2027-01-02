package com.myfamilypal.feature.family.domain

import com.myfamilypal.core.common.MfpResult

// Read model of servico-identidade-familia and the rules the screens use to decide what to show.
// The service remains the authority (RN-IDF-MEMBRO-012): every action is checked again there.

enum class MemberKind { Adult, Dependent }
enum class MemberRole { Admin, Member }
enum class MemberStatus { Pending, Active }
enum class InviteType { Join, Link }
enum class InviteState { Open, Expired }

data class ContextFamily(val familyId: String, val name: String, val memberId: String, val kind: MemberKind, val role: MemberRole?)

data class MyContext(
    val userId: String,
    val displayName: String,
    val family: ContextFamily?,
    val guardianOf: List<String> = emptyList(),
    /** `terms-X+privacy-Y` and when it was accepted (RF-IDF-SOBRE-003). */
    val termsAcceptedVersion: String? = null,
    val termsAcceptedAt: String? = null,
    /** Family someone else removed this person from, until they create or join another (RF-IDF-FAMILIA-006 C01). */
    val removedFromFamilyName: String? = null,
    /** Version in force on the service (cr01 IDF-003); `null` from services older than that field. */
    val currentTermsVersion: String? = null,
)

/** The account (`null` while it does not exist) and the version of the terms in force; `null` from a service that does not say it. */
data class ContextReading(val context: MyContext?, val currentTermsVersion: String? = context?.currentTermsVersion)

data class FamilySummary(val familyId: String, val name: String, val adminMemberIds: List<String>, val activeMemberCount: Int)

data class MemberItem(
    val memberId: String,
    val displayName: String,
    val kind: MemberKind,
    val role: MemberRole?,
    val status: MemberStatus,
    val hasLinkedAccount: Boolean = false,
    val isGuardianOf: Boolean = false,
)

data class MemberProfile(val member: MemberItem, val email: String? = null)

data class PendingInvite(val inviteId: String, val type: InviteType, val targetMemberId: String, val invitedName: String, val state: InviteState, val expiresAt: String)

sealed interface InvitePreview {
    data class Valid(val type: InviteType, val familyName: String, val inviterFirstName: String, val invitedName: String) : InvitePreview
    data object Unavailable : InvitePreview
}

data class InviteLink(val inviteId: String, val memberId: String, val type: InviteType, val url: String, val expiresAt: String, val validityDays: Int)

/** Who is looking at the screen (role and whether a dependent). */
data class Viewer(val familyId: String, val memberId: String, val isAdmin: Boolean, val isDependent: Boolean) {
    /** Every active adult (admin or member) is a guardian of every dependent (RN-IDF-MEMBRO-004, DIV-015). */
    val isGuardian: Boolean get() = !isDependent
}

const val NAME_MAX_LENGTH = 60

/** Version of the legal texts of this build: used only when the service does not say which one is in force (DIV-2765). */
const val CURRENT_TERMS_VERSION = "terms-0.1+privacy-0.1"

object FamilyRules {
    /**
     * Invites that failed and need the admin's action (RF-APP-NAV-006, RN-APP-NAV-007): the expired ones, which they
     * have to create again. A non-admin does not handle invites, so they see no badge.
     */
    fun failedInviteCount(invites: List<PendingInvite>, isAdmin: Boolean): Int =
        if (isAdmin) invites.count { it.state == InviteState.Expired } else 0

    private val inviteTokenFormat = Regex("[A-Za-z0-9_-]{22,128}")

    /** The format of the token of an invite link, the one of the QRY-GetInvitePreview contract (the web's `isInviteToken`). */
    fun isInviteToken(token: String): Boolean = inviteTokenFormat.matches(token)

    fun normalizeName(value: String): String = value.trim().replace(Regex("\\s+"), " ")
    fun isValidName(value: String): Boolean = normalizeName(value).let { it.isNotEmpty() && it.length <= NAME_MAX_LENGTH }
    fun firstName(name: String): String = name.trim().split(Regex("\\s+")).firstOrNull().orEmpty()

    fun viewerOf(context: MyContext): Viewer? = context.family?.let {
        Viewer(it.familyId, it.memberId, isAdmin = it.kind == MemberKind.Adult && it.role == MemberRole.Admin, isDependent = it.kind == MemberKind.Dependent)
    }

    /** A version of the terms other than the accepted one is in force (RN-IDF-AUTH-011). */
    fun hasNewTerms(context: MyContext): Boolean =
        context.termsAcceptedVersion != null && context.termsAcceptedVersion != (context.currentTermsVersion?.takeIf { it.isNotBlank() } ?: CURRENT_TERMS_VERSION)

    /** The version in force that the service told, or the one of this build. */
    fun termsInForce(reading: ContextReading): String = reading.currentTermsVersion?.takeIf { it.isNotBlank() } ?: CURRENT_TERMS_VERSION

    /** You first; then the service order. */
    fun ordered(members: List<MemberItem>, viewer: Viewer): List<MemberItem> =
        members.sortedBy { if (it.memberId == viewer.memberId) 0 else 1 }

    fun inviteOf(invites: List<PendingInvite>, memberId: String, type: InviteType? = null): PendingInvite? =
        invites.firstOrNull { it.targetMemberId == memberId && (type == null || it.type == type) }

    fun isOnlyAdmin(family: FamilySummary, memberId: String): Boolean = family.adminMemberIds == listOf(memberId)

    fun activeAdults(members: List<MemberItem>) = members.filter { it.kind == MemberKind.Adult && it.status == MemberStatus.Active }

    fun isOnlyActiveAdult(members: List<MemberItem>, memberId: String): Boolean = activeAdults(members).map { it.memberId } == listOf(memberId)

    fun otherActiveAdults(members: List<MemberItem>, memberId: String) = activeAdults(members).filter { it.memberId != memberId }

    fun dependents(members: List<MemberItem>) = members.filter { it.kind == MemberKind.Dependent }

    /** A dependent opens only their own profile (RN-IDF-MEMBRO-012). */
    fun canOpen(viewer: Viewer, member: MemberItem): Boolean = !viewer.isDependent || member.memberId == viewer.memberId

    /**
     * Members the list shows. The dependent only sees the names: no pending invites, adults first and themself
     * last (InicioDependente, `familia` state; RF-APP-NAV-008, RF-IDF-MEMBRO-005).
     */
    fun visibleMembers(viewer: Viewer, members: List<MemberItem>): List<MemberItem> {
        if (!viewer.isDependent) return members
        val visible = members.filter { it.status != MemberStatus.Pending }
        return visible.filter { it.memberId != viewer.memberId } + visible.filter { it.memberId == viewer.memberId }
    }

    /** The dependent sees the status Badge only on their own row. */
    fun showsStatusBadge(viewer: Viewer, member: MemberItem): Boolean = !viewer.isDependent || member.memberId == viewer.memberId
}

/** Port to servico-identidade-familia (queries and commands of `codigo/contratos/family`). */
interface FamilyGateway {
    suspend fun getMyContext(): MfpResult<MyContext?>
    /** [getMyContext] with the version of the terms in force, which the service also tells before the account exists (DIV-2765). */
    suspend fun readContext(): MfpResult<ContextReading>
    suspend fun getFamily(familyId: String): MfpResult<FamilySummary>
    suspend fun listMembers(familyId: String): MfpResult<List<MemberItem>>
    suspend fun getMemberProfile(familyId: String, memberId: String): MfpResult<MemberProfile>
    suspend fun listPendingInvites(familyId: String): MfpResult<List<PendingInvite>>
    suspend fun getInvitePreview(token: String): MfpResult<InvitePreview>
    /** The same link of a valid invite, to share again (QRY-GetInviteShareLink, RF-IDF-CONVITE-006, ADR-0041). */
    suspend fun getInviteShareLink(familyId: String, inviteId: String): MfpResult<String>

    suspend fun createFamily(name: String): MfpResult<String>
    suspend fun renameFamily(familyId: String, name: String): MfpResult<Unit>
    suspend fun changeMemberRole(familyId: String, memberId: String, role: MemberRole): MfpResult<Unit>
    suspend fun removeMember(familyId: String, memberId: String): MfpResult<Unit>
    suspend fun leaveFamily(familyId: String): MfpResult<Unit>
    suspend fun addDependent(familyId: String, displayName: String): MfpResult<String>
    suspend fun updateMemberProfile(familyId: String, memberId: String, displayName: String): MfpResult<Unit>
    suspend fun unlinkAccount(familyId: String, memberId: String): MfpResult<Unit>
    suspend fun convertDependentToAdult(familyId: String, memberId: String): MfpResult<Unit>
    suspend fun createInvite(familyId: String, invitedName: String): MfpResult<InviteLink>
    suspend fun renewInvite(familyId: String, memberId: String): MfpResult<InviteLink>
    suspend fun createAccountLinkInvite(familyId: String, memberId: String): MfpResult<InviteLink>
    suspend fun revokeInvite(familyId: String, inviteId: String): MfpResult<Unit>
    /**
     * RF-IDF-CONVITE-010/-013. [leaveCurrentFamily]: leave the current family and accept in one transaction (cr01 IDF-006);
     * if the invite can no longer be accepted, nothing changes in the current family.
     */
    suspend fun acceptInvite(token: String, leaveCurrentFamily: Boolean = false): MfpResult<Unit>
    suspend fun registerUserAccount(termsVersion: String): MfpResult<Unit>
    suspend fun deleteUserAccount(): MfpResult<Unit>

    /** What an exercise that enters a workout of the member starts with (RF-SAU-TREINO-019), from the health service. */
    suspend fun getTrainingDefaults(familyId: String, memberId: String): MfpResult<TrainingDefaults>
    /** One's own, or a dependent's by an adult; anyone else is refused (RN-SAU-TREINO-019). */
    suspend fun setTrainingDefaults(familyId: String, memberId: String, defaults: TrainingDefaults): MfpResult<Unit>

    /**
     * How many commands of this run answered with the versions they wrote (ADR-0078). While it grows, the reads that
     * follow already wait for the projection, and the screens stop guessing by time. A gateway without versions: never.
     */
    fun versionedCommands(): Int = 0
}
