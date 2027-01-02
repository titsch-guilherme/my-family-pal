package com.myfamilypal.feature.family.adapters.outbound

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.core.contracts.AcceptInviteBody
import com.myfamilypal.core.contracts.AddDependentBody
import com.myfamilypal.core.contracts.ApiPaths
import com.myfamilypal.core.contracts.ChangeMemberRoleBody
import com.myfamilypal.core.contracts.CommandAck
import com.myfamilypal.core.contracts.CommandResult
import com.myfamilypal.core.contracts.CreateFamilyBody
import com.myfamilypal.core.contracts.CreateInviteBody
import com.myfamilypal.core.contracts.EmptyBody
import com.myfamilypal.core.contracts.FamilyContracts as C
import com.myfamilypal.core.contracts.FamilyDto
import com.myfamilypal.core.contracts.FamilyIdResult
import com.myfamilypal.core.contracts.FamilyMemberDto
import com.myfamilypal.core.contracts.FamilyRefBody
import com.myfamilypal.core.contracts.InviteLinkDto
import com.myfamilypal.core.contracts.InvitePreviewDto
import com.myfamilypal.core.contracts.ListFamilyMembersResponse
import com.myfamilypal.core.contracts.InviteShareLinkDto
import com.myfamilypal.core.contracts.ListPendingInvitesResponse
import com.myfamilypal.core.contracts.MemberIdResult
import com.myfamilypal.core.contracts.MemberProfileDto
import com.myfamilypal.core.contracts.MemberRefBody
import com.myfamilypal.core.contracts.MyContextDto
import com.myfamilypal.core.contracts.RegisterUserAccountBody
import com.myfamilypal.core.contracts.RenameFamilyBody
import com.myfamilypal.core.contracts.RevokeInviteBody
import com.myfamilypal.core.contracts.ServiceSlug
import com.myfamilypal.core.contracts.UpdateMemberProfileBody
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.feature.family.domain.ContextFamily
import com.myfamilypal.feature.family.domain.FamilyGateway
import com.myfamilypal.feature.family.domain.FamilySummary
import com.myfamilypal.feature.family.domain.InviteLink
import com.myfamilypal.feature.family.domain.InvitePreview
import com.myfamilypal.feature.family.domain.InviteState
import com.myfamilypal.feature.family.domain.InviteType
import com.myfamilypal.feature.family.domain.MemberItem
import com.myfamilypal.feature.family.domain.MemberKind
import com.myfamilypal.feature.family.domain.MemberProfile
import com.myfamilypal.feature.family.domain.MemberRole
import com.myfamilypal.feature.family.domain.MemberStatus
import com.myfamilypal.feature.family.domain.ContextReading
import com.myfamilypal.feature.family.domain.MyContext
import com.myfamilypal.feature.family.domain.PendingInvite
import com.myfamilypal.feature.family.domain.TrainingDefaults
import kotlinx.coroutines.delay
import kotlinx.serialization.Serializable
import javax.inject.Inject
import javax.inject.Singleton
import kotlin.time.Duration.Companion.milliseconds

/**
 * HTTP adapter of [FamilyGateway] over `:core:networking`. Invite links of this run stay in memory only. Reads after a
 * command wait for the version it wrote (ADR-0078): the family's in the family queries, the account's in GetMyContext.
 */
@Singleton
class HttpFamilyGateway @Inject constructor(private val api: ApiClient, private val versions: ReadYourWrites) : FamilyGateway {
    /** The signed-in account (its aggregate id): from the context and from the registration. */
    @Volatile private var me: String? = null
    private val versioned = java.util.concurrent.atomic.AtomicInteger()

    override fun versionedCommands(): Int = versioned.get()

    /** A query of [aggregateId], with the version a command of this run wrote, until the projection has it. */
    private suspend inline fun <reified T> get(path: String, params: Map<String, String>, aggregateId: String?): MfpResult<T> =
        versions.read(aggregateId) { minVersion -> api.query<T>(path, if (minVersion == null) params else params + ("minVersion" to minVersion.toString())) }

    private fun recorded(written: List<com.myfamilypal.core.contracts.AggregateVersion>) {
        if (versions.record(written)) versioned.incrementAndGet()
    }

    override suspend fun getMyContext(): MfpResult<MyContext?> = readContext().map { it.context }

    override suspend fun readContext(): MfpResult<ContextReading> =
        when (val result = get<MyContextDto>(C.getMyContextPath, emptyMap(), me)) {
            is MfpResult.Success -> MfpResult.Success(ContextReading(result.value.toDomain().also { me = it.userId }))
            is MfpResult.Failure -> (result.error as? MfpError.NotFound)?.let { MfpResult.Success(ContextReading(null, it.currentTermsVersion)) } ?: result
        }

    override suspend fun getFamily(familyId: String) =
        get<FamilyDto>(C.getFamilyPath, mapOf("familyId" to familyId), familyId).map { FamilySummary(it.familyId, it.name, it.adminMemberIds, it.activeMemberCount) }

    override suspend fun listMembers(familyId: String): MfpResult<List<MemberItem>> {
        val items = mutableListOf<MemberItem>()
        var next: String? = null
        do {
            val params = buildMap { put("familyId", familyId); put("limit", "100"); next?.let { put("nextToken", it) } }
            when (val page = get<ListFamilyMembersResponse>(C.listFamilyMembersPath, params, familyId)) {
                is MfpResult.Failure -> return page
                is MfpResult.Success -> {
                    items += page.value.items.filter { it.status != "removed" }.map { it.toDomain() }
                    next = page.value.nextToken
                }
            }
        } while (next != null)
        return MfpResult.Success(items)
    }

    override suspend fun getMemberProfile(familyId: String, memberId: String) =
        get<MemberProfileDto>(C.getMemberProfilePath, mapOf("familyId" to familyId, "memberId" to memberId), familyId).map {
            MemberProfile(FamilyMemberDto(it.memberId, it.displayName, it.kind, it.role, it.status, it.hasLinkedAccount, it.isGuardianOf).toDomain(), it.email)
        }

    override suspend fun listPendingInvites(familyId: String) =
        get<ListPendingInvitesResponse>(C.listPendingInvitesPath, mapOf("familyId" to familyId), familyId).map { response ->
            response.items.map {
                PendingInvite(it.inviteId, inviteType(it.type), it.targetMemberId, it.invitedName, if (it.state == "open") InviteState.Open else InviteState.Expired, it.expiresAt)
            }
        }

    /**
     * The link can be opened before the invite is projected, and the service answers "unavailable" for both: it reads
     * again for up to 2 s, the p95 target for a command to show up in the queries (RNF-CQRS-CONS-001).
     */
    override suspend fun getInvitePreview(token: String): MfpResult<InvitePreview> {
        var preview = readInvitePreview(token)
        for (wait in listOf(500.milliseconds, 1500.milliseconds)) {
            if ((preview as? MfpResult.Success)?.value != InvitePreview.Unavailable) break
            delay(wait)
            preview = readInvitePreview(token)
        }
        return preview
    }

    private suspend fun readInvitePreview(token: String): MfpResult<InvitePreview> =
        api.query<InvitePreviewDto>(C.getInvitePreviewPath, mapOf("inviteToken" to token)).map {
            if (it.state == "valid" && it.familyName != null && it.inviterFirstName != null && it.invitedName != null) {
                InvitePreview.Valid(inviteType(it.type), it.familyName!!, it.inviterFirstName!!, it.invitedName!!)
            } else {
                InvitePreview.Unavailable
            }
        }

    override suspend fun getInviteShareLink(familyId: String, inviteId: String) =
        get<InviteShareLinkDto>(C.getInviteShareLinkPath, mapOf("familyId" to familyId, "inviteId" to inviteId), familyId).map { it.url }

    private suspend inline fun <reified B : Any> acked(path: String, body: B): MfpResult<CommandAck> =
        api.command<B, CommandAck>(path, body).also { if (it is MfpResult.Success) recorded(it.value.versions) }

    private suspend inline fun <reified B : Any> ack(path: String, body: B): MfpResult<Unit> = acked(path, body).map { }

    private suspend inline fun <reified B : Any, reified R> result(path: String, body: B): MfpResult<CommandResult<R>> =
        api.command<B, CommandResult<R>>(path, body).also { if (it is MfpResult.Success) recorded(it.value.versions) }

    private suspend inline fun <reified B : Any> invite(path: String, body: B): MfpResult<InviteLink> =
        result<B, InviteLinkDto>(path, body).map { reply ->
            val it = reply.result
            InviteLink(it.inviteId, it.memberId, inviteType(it.type), it.url, it.expiresAt, it.validityDays)
        }

    override suspend fun createFamily(name: String) = result<CreateFamilyBody, FamilyIdResult>(C.createFamily, CreateFamilyBody(name)).map { it.result.familyId }
    override suspend fun renameFamily(familyId: String, name: String) = ack(C.renameFamily, RenameFamilyBody(familyId, name))
    override suspend fun changeMemberRole(familyId: String, memberId: String, role: MemberRole) =
        ack(C.changeMemberRole, ChangeMemberRoleBody(familyId, memberId, if (role == MemberRole.Admin) "admin" else "member"))
    override suspend fun removeMember(familyId: String, memberId: String) = ack(C.removeMember, MemberRefBody(familyId, memberId))
    override suspend fun leaveFamily(familyId: String) = ack(C.leaveFamily, FamilyRefBody(familyId))
    override suspend fun addDependent(familyId: String, displayName: String) =
        result<AddDependentBody, MemberIdResult>(C.addDependent, AddDependentBody(familyId, displayName)).map { it.result.memberId }
    override suspend fun updateMemberProfile(familyId: String, memberId: String, displayName: String) =
        ack(C.updateMemberProfile, UpdateMemberProfileBody(familyId, memberId, displayName))
    override suspend fun unlinkAccount(familyId: String, memberId: String) = ack(C.unlinkAccount, MemberRefBody(familyId, memberId))
    override suspend fun convertDependentToAdult(familyId: String, memberId: String) = ack(C.convertDependentToAdult, MemberRefBody(familyId, memberId))
    override suspend fun createInvite(familyId: String, invitedName: String) = invite(C.createInvite, CreateInviteBody(familyId, invitedName))
    override suspend fun renewInvite(familyId: String, memberId: String) = invite(C.renewInvite, MemberRefBody(familyId, memberId))
    override suspend fun createAccountLinkInvite(familyId: String, memberId: String) = invite(C.createAccountLinkInvite, MemberRefBody(familyId, memberId))
    override suspend fun revokeInvite(familyId: String, inviteId: String) =
        ack(C.revokeInvite, RevokeInviteBody(familyId, inviteId))
    override suspend fun acceptInvite(token: String, leaveCurrentFamily: Boolean) =
        result<AcceptInviteBody, FamilyIdResult>(C.acceptInvite, AcceptInviteBody(token, leaveCurrentFamily.takeIf { it })).map { reply ->
            // A new account registers through the account module, so this gateway may not know it yet. Its context must
            // still wait for the version the acceptance wrote, or the first read answers 404 ("no family") while the
            // projection is behind (E2E against dev, 2026-12-20). The account is the aggregate that is not the family.
            if (me == null) me = reply.versions.lastOrNull { it.aggregateId != reply.result.familyId }?.aggregateId
        }
    override suspend fun registerUserAccount(termsVersion: String) =
        acked(C.registerUserAccount, RegisterUserAccountBody(termsVersion)).map { reply -> reply.aggregateId?.let { me = it }; Unit }
    // The account is gone and the app signs out: the next account to sign in in this run must not read its context with
    // the deleted account's version (ADR-0078; review of PR 380).
    override suspend fun deleteUserAccount() = ack(C.deleteUserAccount, EmptyBody()).also { if (it is MfpResult.Success) me = null }

    // The training defaults live in the health service, whose aggregate is the document: the read waits by `versions` (DEC-900).
    override suspend fun getTrainingDefaults(familyId: String, memberId: String): MfpResult<TrainingDefaults> {
        val params = mapOf("familyId" to familyId, "memberId" to memberId)
        return versions.readMany({ it == "trainingdefaults/$memberId" }) { pending ->
            api.query<TrainingDefaultsDto>(GET_TRAINING_DEFAULTS, if (pending.isEmpty()) params else params + ("versions" to ReadYourWrites.versionsParam(pending)))
        }.map { TrainingDefaults(it.sets, it.reps, it.durationSeconds, it.restSeconds) }
    }

    override suspend fun setTrainingDefaults(familyId: String, memberId: String, defaults: TrainingDefaults) =
        ack(SET_TRAINING_DEFAULTS, SetTrainingDefaultsBody(familyId, memberId, defaults.sets, defaults.reps, defaults.durationSeconds, defaults.restSeconds))

    private companion object {
        val GET_TRAINING_DEFAULTS = ApiPaths.query(ServiceSlug.Health, 1, "GetTrainingDefaults")
        val SET_TRAINING_DEFAULTS = ApiPaths.command(ServiceSlug.Health, 1, "SetTrainingDefaults")
    }
}

/** QRY-GetTrainingDefaults and CMD-SetTrainingDefaults (`codigo/contratos/health`, v1), by hand until generation (ADR-0018). */
@Serializable
internal data class TrainingDefaultsDto(val sets: Int, val reps: Int, val durationSeconds: Int, val restSeconds: Int)

@Serializable
internal data class SetTrainingDefaultsBody(val familyId: String, val memberId: String, val sets: Int, val reps: Int, val durationSeconds: Int, val restSeconds: Int)

// Unknown values fall back to the most restrictive default.
internal fun inviteType(value: String?) = if (value == "link") InviteType.Link else InviteType.Join
internal fun kindOf(value: String) = if (value == "dependent") MemberKind.Dependent else MemberKind.Adult
internal fun roleOf(value: String?) = when (value) {
    "admin" -> MemberRole.Admin
    "member" -> MemberRole.Member
    else -> null
}

internal fun FamilyMemberDto.toDomain() = MemberItem(
    memberId = memberId,
    displayName = displayName,
    kind = kindOf(kind),
    role = roleOf(role),
    status = if (status == "pending") MemberStatus.Pending else MemberStatus.Active,
    hasLinkedAccount = hasLinkedAccount,
    isGuardianOf = isGuardianOf,
)

internal fun MyContextDto.toDomain() = MyContext(
    userId = userId,
    displayName = displayName,
    family = family?.let { ContextFamily(it.familyId, it.name, it.memberId, kindOf(it.kind), roleOf(it.role)) },
    guardianOf = guardianOf,
    termsAcceptedVersion = termsAcceptedVersion,
    termsAcceptedAt = termsAcceptedAt,
    removedFromFamilyName = removedFromFamilyName,
    currentTermsVersion = currentTermsVersion,
)
