package com.myfamilypal.feature.family.domain

import com.myfamilypal.core.common.MfpResult

// Modelo de leitura do servico-identidade-familia e as regras que as telas usam para decidir o que mostrar.
// O serviço continua sendo a autoridade (RN-IDF-MEMBRO-012): toda ação é verificada de novo lá.

enum class MemberKind { Adult, Dependent }
enum class MemberRole { Admin, Member }
enum class MemberStatus { Pending, Active }
enum class InviteType { Join, Link }
enum class InviteState { Open, Expired }

data class ContextFamily(val familyId: String, val name: String, val memberId: String, val kind: MemberKind, val role: MemberRole?)

data class MyContext(val userId: String, val displayName: String, val family: ContextFamily?, val guardianOf: List<String> = emptyList())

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

/** Quem está olhando a tela (papel e se é dependente). */
data class Viewer(val familyId: String, val memberId: String, val isAdmin: Boolean, val isDependent: Boolean) {
    /** Todo adulto ativo (administrador ou membro) é responsável por todo dependente (RN-IDF-MEMBRO-004, DIV-015). */
    val isGuardian: Boolean get() = !isDependent
}

const val NAME_MAX_LENGTH = 60

/** Versão dos Termos de Uso e da Política de Privacidade aceita ao criar a conta (PQ-051: textos a definir). */
const val CURRENT_TERMS_VERSION = "terms-0.1+privacy-0.1"

object FamilyRules {
    /**
     * Convites que falharam e exigem ação do administrador (RF-APP-NAV-006, RN-APP-NAV-007): os expirados, que ele
     * precisa gerar de novo. Quem não é administrador não resolve convite, então não vê selo.
     */
    fun failedInviteCount(invites: List<PendingInvite>, isAdmin: Boolean): Int =
        if (isAdmin) invites.count { it.state == InviteState.Expired } else 0

    fun normalizeName(value: String): String = value.trim().replace(Regex("\\s+"), " ")
    fun isValidName(value: String): Boolean = normalizeName(value).let { it.isNotEmpty() && it.length <= NAME_MAX_LENGTH }
    fun firstName(name: String): String = name.trim().split(Regex("\\s+")).firstOrNull().orEmpty()

    fun viewerOf(context: MyContext): Viewer? = context.family?.let {
        Viewer(it.familyId, it.memberId, isAdmin = it.kind == MemberKind.Adult && it.role == MemberRole.Admin, isDependent = it.kind == MemberKind.Dependent)
    }

    /** Você primeiro; depois a ordem do serviço. */
    fun ordered(members: List<MemberItem>, viewer: Viewer): List<MemberItem> =
        members.sortedBy { if (it.memberId == viewer.memberId) 0 else 1 }

    fun inviteOf(invites: List<PendingInvite>, memberId: String, type: InviteType? = null): PendingInvite? =
        invites.firstOrNull { it.targetMemberId == memberId && (type == null || it.type == type) }

    fun isOnlyAdmin(family: FamilySummary, memberId: String): Boolean = family.adminMemberIds == listOf(memberId)

    fun activeAdults(members: List<MemberItem>) = members.filter { it.kind == MemberKind.Adult && it.status == MemberStatus.Active }

    fun isOnlyActiveAdult(members: List<MemberItem>, memberId: String): Boolean = activeAdults(members).map { it.memberId } == listOf(memberId)

    fun otherActiveAdults(members: List<MemberItem>, memberId: String) = activeAdults(members).filter { it.memberId != memberId }

    fun dependents(members: List<MemberItem>) = members.filter { it.kind == MemberKind.Dependent }

    /** Um dependente abre só o próprio perfil (RN-IDF-MEMBRO-012). */
    fun canOpen(viewer: Viewer, member: MemberItem): Boolean = !viewer.isDependent || member.memberId == viewer.memberId

    /**
     * Membros que a lista mostra. O dependente vê só os nomes: sem convites pendentes, os adultos primeiro e ele
     * por último (InicioDependente, estado `familia`; RF-APP-NAV-008, RF-IDF-MEMBRO-005).
     */
    fun visibleMembers(viewer: Viewer, members: List<MemberItem>): List<MemberItem> {
        if (!viewer.isDependent) return members
        val visible = members.filter { it.status != MemberStatus.Pending }
        return visible.filter { it.memberId != viewer.memberId } + visible.filter { it.memberId == viewer.memberId }
    }

    /** O dependente vê o Badge de situação só na própria linha. */
    fun showsStatusBadge(viewer: Viewer, member: MemberItem): Boolean = !viewer.isDependent || member.memberId == viewer.memberId
}

/** Porta para o servico-identidade-familia (queries e commands de `codigo/contratos/family`). */
interface FamilyGateway {
    suspend fun getMyContext(): MfpResult<MyContext?>
    suspend fun getFamily(familyId: String): MfpResult<FamilySummary>
    suspend fun listMembers(familyId: String): MfpResult<List<MemberItem>>
    suspend fun getMemberProfile(familyId: String, memberId: String): MfpResult<MemberProfile>
    suspend fun listPendingInvites(familyId: String): MfpResult<List<PendingInvite>>
    suspend fun getInvitePreview(token: String): MfpResult<InvitePreview>
    /** O mesmo link de um convite válido, para compartilhar de novo (QRY-GetInviteShareLink, RF-IDF-CONVITE-006, ADR-0041). */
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
    suspend fun acceptInvite(token: String): MfpResult<Unit>
    suspend fun registerUserAccount(termsVersion: String): MfpResult<Unit>
    suspend fun deleteUserAccount(): MfpResult<Unit>
}
