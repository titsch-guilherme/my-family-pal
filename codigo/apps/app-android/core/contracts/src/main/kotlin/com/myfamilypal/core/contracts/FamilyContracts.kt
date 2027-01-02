package com.myfamilypal.core.contracts

import kotlinx.serialization.Serializable

// Contracts of servico-identidade-familia (`codigo/contratos/family`, v1). Written by hand from the schemas
// until generation (ADR-0018). Enums stay as open Strings: the server may gain new values.

@Serializable
data class MyContextFamilyDto(
    val familyId: String,
    val name: String,
    val memberId: String,
    /** `adult` | `dependent` */
    val kind: String,
    /** `admin` | `member` | null */
    val role: String? = null,
)

@Serializable
data class MyContextDto(
    val userId: String,
    val displayName: String,
    val family: MyContextFamilyDto? = null,
    /** Family someone else removed this person from, until they create or join another (RF-IDF-FAMILIA-006 C01). */
    val removedFromFamilyName: String? = null,
    val guardianOf: List<String> = emptyList(),
    val termsAcceptedVersion: String? = null,
    /** When the accepted version was accepted (ISO 8601), for About the app (RF-IDF-SOBRE-003). */
    val termsAcceptedAt: String? = null,
    /** Version in force on the service (RN-IDF-AUTH-011, cr01 IDF-003); absent from older services. */
    val currentTermsVersion: String? = null,
)

@Serializable
data class FamilyDto(val familyId: String, val name: String, val adminMemberIds: List<String> = emptyList(), val activeMemberCount: Int = 0)

@Serializable
data class FamilyMemberDto(
    val memberId: String,
    val displayName: String,
    val kind: String,
    val role: String? = null,
    /** `pending` | `active` | `removed` */
    val status: String,
    val hasLinkedAccount: Boolean = false,
    val isGuardianOf: Boolean = false,
)

@Serializable
data class ListFamilyMembersResponse(val items: List<FamilyMemberDto> = emptyList(), val nextToken: String? = null)

@Serializable
data class MemberProfileDto(
    val memberId: String,
    val displayName: String,
    val kind: String,
    val role: String? = null,
    val status: String,
    val hasLinkedAccount: Boolean = false,
    val isGuardianOf: Boolean = false,
    val email: String? = null,
    val joinedAt: String? = null,
)

@Serializable
data class PendingInviteDto(
    val inviteId: String,
    /** `join` | `link` */
    val type: String,
    val targetMemberId: String,
    val invitedName: String,
    /** `open` | `expired` */
    val state: String,
    val expiresAt: String,
)

@Serializable
data class ListPendingInvitesResponse(val items: List<PendingInviteDto> = emptyList())

/** Result of `QRY-GetInviteShareLink`: the same invite link and the same validity (RF-IDF-CONVITE-006, ADR-0041). */
@Serializable
data class InviteShareLinkDto(val inviteId: String, val url: String, val expiresAt: String)

/** `state = valid` brings the other fields; `unavailable` only the state (expired, used, cancelled and unknown are the same). */
@Serializable
data class InvitePreviewDto(
    val state: String,
    val type: String? = null,
    val familyName: String? = null,
    val inviterFirstName: String? = null,
    val invitedName: String? = null,
)

/** Resultado de CreateInvite, RenewInvite e CreateAccountLinkInvite. */
@Serializable
data class InviteLinkDto(
    val inviteId: String,
    val memberId: String,
    val type: String,
    val url: String,
    val expiresAt: String,
    val validityDays: Int = 7,
)

@Serializable data class CreateFamilyBody(val name: String)
/** One aggregate a command changed and the version it reached (`CommandAccepted.versions`, ADR-0078). */
@Serializable data class AggregateVersion(val aggregateId: String, val version: Int)

/** A command reply that says the versions it wrote. */
interface VersionedReply { val versions: List<AggregateVersion> }

/** Envelope of a command reply: the service answers `{ commandId, status, aggregateId, result, versions }`. */
@Serializable data class CommandResult<T>(val result: T, override val versions: List<AggregateVersion> = emptyList()) : VersionedReply
@Serializable data class FamilyIdResult(val familyId: String)
@Serializable data class RenameFamilyBody(val familyId: String, val name: String)
@Serializable data class ChangeMemberRoleBody(val familyId: String, val memberId: String, val role: String)
@Serializable data class MemberRefBody(val familyId: String, val memberId: String)
@Serializable data class FamilyRefBody(val familyId: String)
@Serializable data class AddDependentBody(val familyId: String, val displayName: String)
@Serializable data class MemberIdResult(val memberId: String)
@Serializable data class UpdateMemberProfileBody(val familyId: String, val memberId: String, val displayName: String)
@Serializable data class CreateInviteBody(val familyId: String, val invitedName: String)
@Serializable data class RevokeInviteBody(val familyId: String, val inviteId: String)
/** [leaveCurrentFamily]: leave the current family in the same transaction (RF-IDF-CONVITE-013, cr01 IDF-006); omitted when null. */
@Serializable data class AcceptInviteBody(val inviteToken: String, val leaveCurrentFamily: Boolean? = null)
@Serializable data class AcceptInviteResult(val familyId: String, val memberId: String)
@Serializable data class RegisterUserAccountBody(val termsVersion: String)
/** E-mail and password account (ADR-0071). The generated `toString` would print the password: never in a log. */
@Serializable data class SignUpWithPasswordBody(val email: String, val password: String, val displayName: String, val locale: String) {
    override fun toString() = "SignUpWithPasswordBody"
}
@Serializable data class EmailBody(val email: String)
@Serializable data class ConfirmPasswordResetBody(val email: String, val code: String, val password: String) {
    override fun toString() = "ConfirmPasswordResetBody"
}
@Serializable data class ChangePasswordBody(val currentPassword: String, val newPassword: String) {
    override fun toString() = "ChangePasswordBody"
}
@Serializable class EmptyBody

/** Command response without a result of interest: the aggregate and the versions it wrote (ADR-0078). */
@Serializable data class CommandAck(val aggregateId: String? = null, override val versions: List<AggregateVersion> = emptyList()) : VersionedReply

/** `QRY-GetMyMcpAccess` (ADR-0084): with `not_granted`, only [access] comes. The instants are ISO 8601. */
@Serializable
data class MyMcpAccessDto(
    /** `granted` | `not_granted` */
    val access: String,
    val serverUrl: String? = null,
    val notice: McpNoticeDto? = null,
    val clients: List<McpClientDto> = emptyList(),
    val requests: List<McpRequestDto> = emptyList(),
)

@Serializable data class McpNoticeDto(val currentVersion: Int, val acceptedVersion: Int? = null, val acceptedAt: String? = null)
@Serializable data class McpClientDto(val connectionId: String, val name: String, val connectedAt: String, val lastUsedAt: String? = null)
@Serializable data class McpRequestDto(val connectionId: String, val name: String, val site: String? = null, val requestedAt: String, val worksUntil: String? = null)

/** [timeZone]: of the device, for the day of the acceptance in what the service writes to the person (DEC-2452). */
@Serializable data class AcceptMcpNoticeBody(val noticeVersion: Int, val timeZone: String)
@Serializable data class McpConnectionBody(val connectionId: String)

object FamilyContracts {
    private fun q(name: String) = ApiPaths.query(ServiceSlug.Family, 1, name)
    private fun c(name: String) = ApiPaths.command(ServiceSlug.Family, 1, name)

    const val LIST_FAMILY_MEMBERS = "ListFamilyMembers"
    val listFamilyMembersPath: String = q(LIST_FAMILY_MEMBERS)
    val getMyContextPath = q("GetMyContext")
    val getFamilyPath = q("GetFamily")
    val getMemberProfilePath = q("GetMemberProfile")
    val listPendingInvitesPath = q("ListPendingInvites")
    val getInvitePreviewPath = q("GetInvitePreview")
    val getInviteShareLinkPath = q("GetInviteShareLink")

    val getMyMcpAccessPath = q("GetMyMcpAccess")

    val createFamily = c("CreateFamily")
    val renameFamily = c("RenameFamily")
    val changeMemberRole = c("ChangeMemberRole")
    val removeMember = c("RemoveMember")
    val leaveFamily = c("LeaveFamily")
    val addDependent = c("AddDependent")
    val updateMemberProfile = c("UpdateMemberProfile")
    val unlinkAccount = c("UnlinkAccountFromMember")
    val convertDependentToAdult = c("ConvertDependentToAdult")
    val createInvite = c("CreateInvite")
    val renewInvite = c("RenewInvite")
    val createAccountLinkInvite = c("CreateAccountLinkInvite")
    val revokeInvite = c("RevokeInvite")
    val acceptInvite = c("AcceptInvite")
    val registerUserAccount = c("RegisterUserAccount")
    val deleteUserAccount = c("DeleteUserAccount")
    val acceptMcpNotice = c("AcceptMcpNotice")
    val withdrawMcpNotice = c("WithdrawMcpNotice")
    val allowMcpClient = c("AllowMcpClient")
    val refuseMcpClient = c("RefuseMcpClient")
    val disconnectMcpClient = c("DisconnectMcpClient")
    val signUpWithPassword = c("SignUpWithPassword")
    val resendSignUpCode = c("ResendSignUpCode")
    val requestPasswordCode = c("RequestPasswordCode")
    val confirmPasswordReset = c("ConfirmPasswordReset")

    /** With the session: "Trocar senha". */
    val changePassword = c("ChangePassword")
}
