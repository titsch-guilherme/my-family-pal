package com.myfamilypal.feature.family.fake

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.feature.family.domain.ContextFamily
import com.myfamilypal.feature.family.domain.FamilyGateway
import com.myfamilypal.feature.family.domain.FamilyRules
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
import java.time.Duration
import java.time.Instant

/**
 * [FamilyGateway] em memória (variante `mock` e testes, ADR-0051). Nomes sintéticos; imita as regras
 * principais e os códigos de erro do servico-identidade-familia, que continua sendo a autoridade.
 */
class FakeFamilyGateway(val state: FakeState = FakeState.seed()) : FamilyGateway {

    class FakeUser(val userId: String, val name: String, val email: String, var familyId: String? = null, var removedFromFamilyName: String? = null)
    class FakeMember(val memberId: String, var displayName: String, var kind: MemberKind, var role: MemberRole?, var status: MemberStatus, var userId: String? = null)
    class FakeInvite(val inviteId: String, val type: InviteType, val targetMemberId: String, val token: String, var status: String, val expiresAt: Instant)
    class FakeFamily(val familyId: String, var name: String, val members: MutableList<FakeMember>, val invites: MutableList<FakeInvite>)

    class FakeState(val users: MutableMap<String, FakeUser>, val families: MutableMap<String, FakeFamily>, var currentUserId: String, var now: () -> Instant) {
        var recentSignIn = true

        /** What the service says is in force to who has no account yet, and the only version it registers; `null` as an older service. */
        var termsWithoutAccount: String? = null

        /** By member; who has none gets the app's own (RF-SAU-TREINO-019 C03). */
        val trainingDefaults = mutableMapOf<String, TrainingDefaults>()

        /** A Lia com a conta vinculada de dependente (RF-IDF-MEMBRO-005) é quem está no app. */
        fun signInAsLinkedDependent() {
            users["u-lia"] = FakeUser("u-lia", "Lia Silva", "lia@example.test", "f-1")
            families.getValue("f-1").members.first { it.memberId == "m-lia1" }.userId = "u-lia"
            currentUserId = "u-lia"
        }

        companion object {
            /** Família de Guilherme: Guilherme (admin, logado), Marina, Pedro (pendente), Ana (expirado), Lia (dependente). */
            fun seed(now: () -> Instant = { Instant.now() }): FakeState {
                val at = now()
                fun days(n: Long) = at.plus(Duration.ofDays(n))
                val users = mutableMapOf(
                    "u-guilherme" to FakeUser("u-guilherme", "Guilherme Silva", "guilherme@example.test", "f-1"),
                    "u-marina" to FakeUser("u-marina", "Marina Souza", "marina@example.test", "f-1"),
                    "u-casey" to FakeUser("u-casey", "Casey Lima", "casey@example.test"),
                    "u-pedro" to FakeUser("u-pedro", "Pedro Alves", "pedro@example.test"),
                )
                val family = FakeFamily(
                    "f-1", "Família de Guilherme",
                    mutableListOf(
                        FakeMember("m-guilherme", "Guilherme", MemberKind.Adult, MemberRole.Admin, MemberStatus.Active, "u-guilherme"),
                        FakeMember("m-marina1", "Marina", MemberKind.Adult, MemberRole.Member, MemberStatus.Active, "u-marina"),
                        FakeMember("m-pedro2", "Pedro", MemberKind.Adult, MemberRole.Member, MemberStatus.Pending),
                        FakeMember("m-ana3", "Ana", MemberKind.Adult, MemberRole.Member, MemberStatus.Pending),
                        FakeMember("m-lia1", "Lia", MemberKind.Dependent, null, MemberStatus.Active),
                    ),
                    mutableListOf(
                        FakeInvite("i-pedro", InviteType.Join, "m-pedro2", PEDRO_TOKEN, "open", days(5)),
                        FakeInvite("i-ana", InviteType.Join, "m-ana3", ANA_TOKEN, "open", days(-3)),
                    ),
                )
                return FakeState(users, mutableMapOf("f-1" to family), "u-guilherme", now)
            }

            /**
             * Relógio da família semente no app sem serviço (variante `mock`): o "hoje" dos protótipos
             * aprovados e dos dados de exemplo (8 de dezembro de 2026, meio-dia em Brasília), que corre a partir da abertura.
             * Assim o convite do Pedro "Vale até 13 de dezembro" e o da Ana "Expirou em 5 de dezembro", como no
             * MembroPendente, e a captura do Maestro compara a mesma data. O relógio do aparelho não muda.
             */
            fun prototypeClock(): () -> Instant {
                val start = System.nanoTime()
                return { PROTOTYPE_NOW.plusNanos(System.nanoTime() - start) }
            }

            val PROTOTYPE_NOW: Instant = Instant.parse("2026-12-08T15:00:00Z")

            const val PEDRO_TOKEN = "token-pedro-0000000000000"
            const val ANA_TOKEN = "token-ana-00000000000000000"
        }
    }

    private class Fail(val error: MfpError) : RuntimeException()

    private var sequence = 0
    private fun nextId(prefix: String) = "$prefix-new-${++sequence}"
    private fun fail(error: MfpError): Nothing = throw Fail(error)

    private inline fun <T> run(block: () -> T): MfpResult<T> = try {
        MfpResult.Success(block())
    } catch (f: Fail) {
        MfpResult.Failure(f.error)
    }

    private fun me() = state.users[state.currentUserId] ?: fail(MfpError.NotFound("account-not-registered"))
    private fun familyOf(id: String) = state.families[id] ?: fail(MfpError.Forbidden("not-a-family-member"))
    private fun viewerIn(f: FakeFamily) = f.members.firstOrNull { it.userId == state.currentUserId && it.status == MemberStatus.Active } ?: fail(MfpError.Forbidden("not-a-family-member"))
    private fun isAdmin(m: FakeMember) = m.kind == MemberKind.Adult && m.role == MemberRole.Admin && m.status == MemberStatus.Active
    private fun requireAdmin(f: FakeFamily) = viewerIn(f).also { if (!isAdmin(it)) fail(MfpError.Forbidden("admin-required")) }
    // Every active adult is a guardian of every dependent (RN-IDF-MEMBRO-004, DIV-015).
    private fun isGuardian(m: FakeMember) = m.kind == MemberKind.Adult && m.status == MemberStatus.Active
    private fun requireGuardian(f: FakeFamily) = viewerIn(f).also { if (!isGuardian(it)) fail(MfpError.Forbidden("adult-required")) }
    private fun memberOf(f: FakeFamily, id: String) = f.members.firstOrNull { it.memberId == id } ?: fail(MfpError.NotFound("member-not-found"))
    private fun isOpen(i: FakeInvite) = i.status == "open" && i.expiresAt.isAfter(state.now())
    private fun name(value: String) = FamilyRules.normalizeName(value).also { if (!FamilyRules.isValidName(it)) fail(MfpError.Validation(code = "invalid-name")) }
    private fun item(viewer: FakeMember, m: FakeMember) =
        MemberItem(m.memberId, m.displayName, m.kind, if (m.kind == MemberKind.Adult) m.role else null, m.status, m.userId != null, isGuardian(viewer) && m.kind == MemberKind.Dependent)
    private fun admins(f: FakeFamily) = f.members.filter(::isAdmin)
    private fun activeAdults(f: FakeFamily) = f.members.filter { it.kind == MemberKind.Adult && it.status == MemberStatus.Active }

    private fun issue(f: FakeFamily, type: InviteType, target: String): InviteLink {
        f.invites.filter { it.targetMemberId == target && it.status == "open" }.forEach { it.status = "replaced" }
        val token = "${nextId("tok")}-${"x".repeat(24)}"
        val invite = FakeInvite(nextId("i"), type, target, token, "open", state.now().plus(Duration.ofDays(7)))
        f.invites += invite
        val url = "https://dev.my-family-pal.com/invite/$token"
        return InviteLink(invite.inviteId, target, type, url, invite.expiresAt.toString(), 7)
    }

    private fun removeFromFamily(f: FakeFamily, m: FakeMember) {
        f.members.remove(m)
        f.invites.filter { it.targetMemberId == m.memberId && it.status == "open" }.forEach { it.status = "revoked" }
        m.userId?.let { state.users[it]?.familyId = null }
        if (activeAdults(f).isEmpty()) {
            f.members.mapNotNull { it.userId }.forEach { state.users[it]?.familyId = null }
            state.families.remove(f.familyId)
        }
    }

    override suspend fun getMyContext(): MfpResult<MyContext?> {
        val user = state.users[state.currentUserId] ?: return MfpResult.Success(null)
        val family = user.familyId?.let { state.families[it] }
        val member = family?.members?.firstOrNull { it.userId == user.userId }
        return MfpResult.Success(
            MyContext(
                user.userId,
                user.name,
                if (family != null && member != null) ContextFamily(family.familyId, family.name, member.memberId, member.kind, member.role) else null,
                if (member != null && family != null && isGuardian(member)) family.members.filter { it.kind == MemberKind.Dependent }.map { it.memberId } else emptyList(),
                // Accepted at sign-up on the prototype day (Termos, 8 December).
                termsAcceptedVersion = "terms-0.1+privacy-0.1",
                termsAcceptedAt = "2026-12-08T14:00:00Z",
                removedFromFamilyName = user.removedFromFamilyName.takeIf { member == null },
            ),
        )
    }

    override suspend fun readContext() = getMyContext().map { if (it == null) ContextReading(null, state.termsWithoutAccount) else ContextReading(it) }

    override suspend fun getFamily(familyId: String) = run {
        val f = familyOf(familyId)
        viewerIn(f)
        FamilySummary(f.familyId, f.name, admins(f).map { it.memberId }, f.members.count { it.status == MemberStatus.Active })
    }

    override suspend fun listMembers(familyId: String) = run {
        val f = familyOf(familyId)
        val viewer = viewerIn(f)
        f.members.map { item(viewer, it) }
    }

    override suspend fun getMemberProfile(familyId: String, memberId: String) = run {
        val f = familyOf(familyId)
        val viewer = viewerIn(f)
        val m = memberOf(f, memberId)
        if (viewer.kind == MemberKind.Dependent && viewer.memberId != memberId) fail(MfpError.Forbidden("not-allowed"))
        // E-mail: o do próprio perfil e, para o responsável, o da conta vinculada do dependente (RF-IDF-MEMBRO-004).
        val showsEmail = m.memberId == viewer.memberId || (m.kind == MemberKind.Dependent && isGuardian(viewer))
        MemberProfile(item(viewer, m), if (showsEmail) m.userId?.let { state.users[it]?.email } else null)
    }

    override suspend fun listPendingInvites(familyId: String) = run {
        val f = familyOf(familyId)
        val viewer = requireGuardian(f)
        f.invites.filter { it.status == "open" && (isAdmin(viewer) || it.type == InviteType.Link) }.map {
            PendingInvite(it.inviteId, it.type, it.targetMemberId, memberOf(f, it.targetMemberId).displayName, if (isOpen(it)) InviteState.Open else InviteState.Expired, it.expiresAt.toString())
        }
    }

    private fun findByToken(token: String) = state.families.values.firstNotNullOfOrNull { f -> f.invites.firstOrNull { it.token == token }?.let { f to it } }

    override suspend fun getInvitePreview(token: String) = run {
        val found = findByToken(token)
        if (found == null || !isOpen(found.second)) {
            InvitePreview.Unavailable
        } else {
            val (f, invite) = found
            val inviter = admins(f).firstOrNull()
            InvitePreview.Valid(invite.type, f.name, FamilyRules.firstName(inviter?.displayName ?: f.name), memberOf(f, invite.targetMemberId).displayName)
        }
    }

    override suspend fun getInviteShareLink(familyId: String, inviteId: String) = run {
        val f = familyOf(familyId)
        val invite = f.invites.firstOrNull { it.inviteId == inviteId } ?: fail(MfpError.NotFound("invite-not-found"))
        if (invite.type == InviteType.Join) requireAdmin(f) else requireGuardian(f)
        if (!isOpen(invite)) fail(MfpError.Conflict("invite-not-open"))
        "https://dev.my-family-pal.com/invite/${invite.token}"
    }

    override suspend fun createFamily(name: String) = run {
        val user = me()
        if (user.familyId != null) fail(MfpError.Conflict("already-in-family"))
        val f = FakeFamily(nextId("f"), name(name), mutableListOf(FakeMember(nextId("m"), FamilyRules.firstName(user.name), MemberKind.Adult, MemberRole.Admin, MemberStatus.Active, user.userId)), mutableListOf())
        state.families[f.familyId] = f
        user.familyId = f.familyId
        user.removedFromFamilyName = null
        f.familyId
    }

    override suspend fun renameFamily(familyId: String, name: String) = run {
        val f = familyOf(familyId)
        requireAdmin(f)
        f.name = name(name)
    }

    override suspend fun changeMemberRole(familyId: String, memberId: String, role: MemberRole) = run {
        val f = familyOf(familyId)
        val viewer = requireAdmin(f)
        val target = memberOf(f, memberId)
        if (target.kind != MemberKind.Adult || target.status != MemberStatus.Active) fail(MfpError.Validation(code = "not-an-active-adult"))
        if (role == MemberRole.Member && admins(f).map { it.memberId } == listOf(memberId)) fail(MfpError.Conflict("last-admin"))
        target.role = role
        check(viewer.status == MemberStatus.Active)
    }

    override suspend fun removeMember(familyId: String, memberId: String) = run {
        val f = familyOf(familyId)
        val target = memberOf(f, memberId)
        val viewer = if (target.kind == MemberKind.Dependent) requireGuardian(f) else requireAdmin(f)
        if (viewer.memberId == memberId) fail(MfpError.Validation(code = "use-leave-family"))
        removeFromFamily(f, target)
        target.userId?.let { state.users[it]?.removedFromFamilyName = f.name }
        Unit
    }

    override suspend fun leaveFamily(familyId: String) = run { leave(familyOf(familyId)) }

    private fun leave(f: FakeFamily) {
        val viewer = viewerIn(f)
        // RN-IDF-FAMILIA-009: o dependente não sai por conta própria; só o responsável o remove.
        if (viewer.kind == MemberKind.Dependent) fail(MfpError.Forbidden("dependent-cannot-leave"))
        val onlyAdult = activeAdults(f).map { it.memberId } == listOf(viewer.memberId)
        if (isAdmin(viewer) && admins(f).size == 1 && !onlyAdult) fail(MfpError.Conflict("last-admin"))
        if (onlyAdult) {
            f.members.mapNotNull { it.userId }.forEach { state.users[it]?.familyId = null }
            state.families.remove(f.familyId)
        } else {
            removeFromFamily(f, viewer)
        }
    }

    override suspend fun addDependent(familyId: String, displayName: String) = run {
        val f = familyOf(familyId)
        requireGuardian(f)
        val m = FakeMember(nextId("m"), name(displayName), MemberKind.Dependent, null, MemberStatus.Active)
        f.members += m
        m.memberId
    }

    override suspend fun updateMemberProfile(familyId: String, memberId: String, displayName: String) = run {
        val f = familyOf(familyId)
        val viewer = viewerIn(f)
        val target = memberOf(f, memberId)
        // RN-IDF-MEMBRO-010: one's own name; a guardian (every active adult), a dependent's; an admin, a pending member's.
        val allowed = viewer.memberId == memberId || (target.kind == MemberKind.Dependent && isGuardian(viewer)) || (target.status == MemberStatus.Pending && isAdmin(viewer))
        if (!allowed) fail(MfpError.Forbidden("profile-edit-not-allowed"))
        target.displayName = name(displayName)
    }

    override suspend fun unlinkAccount(familyId: String, memberId: String) = run {
        val f = familyOf(familyId)
        requireGuardian(f)
        val target = memberOf(f, memberId)
        val linked = target.userId ?: fail(MfpError.Conflict("account-not-linked"))
        state.users[linked]?.familyId = null
        target.userId = null
    }

    override suspend fun convertDependentToAdult(familyId: String, memberId: String) = run {
        val f = familyOf(familyId)
        requireGuardian(f)
        val target = memberOf(f, memberId)
        if (target.kind != MemberKind.Dependent) fail(MfpError.Validation(code = "not-a-dependent"))
        if (target.userId == null) fail(MfpError.Conflict("account-not-linked"))
        target.kind = MemberKind.Adult
        target.role = MemberRole.Member
    }

    override suspend fun createInvite(familyId: String, invitedName: String) = run {
        val f = familyOf(familyId)
        requireAdmin(f)
        val m = FakeMember(nextId("m"), name(invitedName), MemberKind.Adult, MemberRole.Member, MemberStatus.Pending)
        f.members += m
        issue(f, InviteType.Join, m.memberId)
    }

    override suspend fun renewInvite(familyId: String, memberId: String) = run {
        val f = familyOf(familyId)
        val m = memberOf(f, memberId)
        requireAdmin(f)
        // Like the service: only a pending member's invite is renewed. A dependent's link invite is created again.
        if (m.status != MemberStatus.Pending) fail(MfpError.Validation(code = "not-a-pending-member"))
        issue(f, InviteType.Join, memberId)
    }

    override suspend fun createAccountLinkInvite(familyId: String, memberId: String) = run {
        val f = familyOf(familyId)
        requireGuardian(f)
        val m = memberOf(f, memberId)
        if (m.kind != MemberKind.Dependent) fail(MfpError.Validation(code = "not-a-dependent"))
        if (m.userId != null) fail(MfpError.Conflict("account-already-linked"))
        issue(f, InviteType.Link, memberId)
    }

    override suspend fun revokeInvite(familyId: String, inviteId: String) = run {
        val f = familyOf(familyId)
        val invite = f.invites.firstOrNull { it.inviteId == inviteId } ?: fail(MfpError.NotFound("invite-not-found"))
        if (invite.type == InviteType.Join) requireAdmin(f) else requireGuardian(f)
        invite.status = "revoked"
        val target = memberOf(f, invite.targetMemberId)
        if (invite.type == InviteType.Join && target.status == MemberStatus.Pending) f.members.remove(target)
    }

    override suspend fun acceptInvite(token: String, leaveCurrentFamily: Boolean) = run {
        val user = me()
        val (f, invite) = findByToken(token) ?: fail(MfpError.Validation(code = "invite-unavailable"))
        if (user.familyId == f.familyId) fail(MfpError.Conflict("already-member-of-this-family"))
        if (invite.status == "accepted") fail(MfpError.Conflict("invite-already-used"))
        if (!isOpen(invite)) fail(MfpError.Validation(code = "invite-unavailable"))
        // Like the service: every check on the invite passes before the current family changes (cr01 IDF-006).
        user.familyId?.takeIf { leaveCurrentFamily }?.let { leave(familyOf(it)) }
        if (user.familyId != null) fail(MfpError.Conflict("already-in-family"))
        val target = memberOf(f, invite.targetMemberId)
        target.userId = user.userId
        target.status = MemberStatus.Active
        invite.status = "accepted"
        user.familyId = f.familyId
        user.removedFromFamilyName = null
    }

    override suspend fun registerUserAccount(termsVersion: String) = run {
        if (termsVersion != (state.termsWithoutAccount ?: com.myfamilypal.feature.family.domain.CURRENT_TERMS_VERSION)) fail(MfpError.Validation(code = "terms-version-outdated"))
        state.users.getOrPut(state.currentUserId) { FakeUser(state.currentUserId, "Pessoa de Teste", "pessoa@example.test") }
        Unit
    }

    override suspend fun deleteUserAccount() = run {
        val user = me()
        if (!state.recentSignIn) fail(MfpError.Forbidden("reauthentication-required"))
        user.familyId?.let { id ->
            val f = state.families[id]
            val m = f?.members?.firstOrNull { it.userId == user.userId }
            if (f != null && m != null) {
                val sole = admins(f).map { it.memberId } == listOf(m.memberId) || activeAdults(f).map { it.memberId } == listOf(m.memberId)
                if (sole) {
                    f.members.mapNotNull { it.userId }.forEach { state.users[it]?.familyId = null }
                    state.families.remove(id)
                } else {
                    removeFromFamily(f, m)
                }
            }
        }
        state.users.remove(user.userId)
        Unit
    }

    override suspend fun getTrainingDefaults(familyId: String, memberId: String) = run {
        val f = familyOf(familyId)
        val viewer = viewerIn(f)
        memberOf(f, memberId)
        if (viewer.kind == MemberKind.Dependent && viewer.memberId != memberId) fail(MfpError.Forbidden("not-allowed"))
        state.trainingDefaults[memberId] ?: TrainingDefaults(sets = 3, reps = 12, durationSeconds = 60, restSeconds = 90)
    }

    /** RN-SAU-TREINO-019: one's own, or a dependent's by a guardian; the dependent only reads. */
    override suspend fun setTrainingDefaults(familyId: String, memberId: String, defaults: TrainingDefaults) = run {
        val f = familyOf(familyId)
        val viewer = viewerIn(f)
        val target = memberOf(f, memberId)
        if (viewer.kind == MemberKind.Dependent) fail(MfpError.Forbidden("dependent-not-allowed"))
        if (viewer.memberId != memberId && target.kind != MemberKind.Dependent) fail(MfpError.Forbidden("own-training-defaults-only"))
        state.trainingDefaults[memberId] = defaults
    }
}
