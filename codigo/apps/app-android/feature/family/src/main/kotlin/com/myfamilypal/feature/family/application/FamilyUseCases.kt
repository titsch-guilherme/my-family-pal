package com.myfamilypal.feature.family.application

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.family.domain.CURRENT_TERMS_VERSION
import com.myfamilypal.feature.family.domain.FamilyGateway
import com.myfamilypal.feature.family.domain.FamilyRules
import com.myfamilypal.feature.family.domain.InvitePreview
import com.myfamilypal.feature.family.domain.MemberRole
import com.myfamilypal.feature.family.domain.TrainingDefaults

/** One use case per intent; names are normalized and validated before going to the service. */
class FamilyUseCases(val gateway: FamilyGateway) {

    private inline fun <T> withName(raw: String, block: (String) -> MfpResult<T>): MfpResult<T> =
        if (FamilyRules.isValidName(raw)) block(FamilyRules.normalizeName(raw)) else MfpResult.Failure(MfpError.Validation(code = INVALID_NAME))

    /** RF-IDF-FAMILIA-001 */
    suspend fun createFamily(name: String) = withName(name) { gateway.createFamily(it) }

    /** RF-IDF-FAMILIA-003 */
    suspend fun renameFamily(familyId: String, name: String) = withName(name) { gateway.renameFamily(familyId, it) }

    /** RF-IDF-FAMILIA-004/-005 */
    suspend fun changeRole(familyId: String, memberId: String, role: MemberRole) = gateway.changeMemberRole(familyId, memberId, role)

    /** RF-IDF-FAMILIA-006/-007 */
    suspend fun removeMember(familyId: String, memberId: String) = gateway.removeMember(familyId, memberId)

    /** RF-IDF-FAMILIA-008 */
    suspend fun leaveFamily(familyId: String) = gateway.leaveFamily(familyId)

    /** RF-IDF-MEMBRO-001 */
    suspend fun addDependent(familyId: String, name: String) = withName(name) { gateway.addDependent(familyId, it) }

    /** RF-IDF-MEMBRO-009, RF-IDF-CONVITE-005 */
    suspend fun rename(familyId: String, memberId: String, name: String) = withName(name) { gateway.updateMemberProfile(familyId, memberId, it) }

    /** RF-IDF-MEMBRO-006 */
    suspend fun unlinkAccount(familyId: String, memberId: String) = gateway.unlinkAccount(familyId, memberId)

    /** RF-IDF-MEMBRO-007 */
    suspend fun convertToAdult(familyId: String, memberId: String) = gateway.convertDependentToAdult(familyId, memberId)

    /** RF-IDF-CONVITE-001 */
    suspend fun inviteAdult(familyId: String, name: String) = withName(name) { gateway.createInvite(familyId, it) }

    /** RF-IDF-CONVITE-008 */
    suspend fun renewInvite(familyId: String, memberId: String) = gateway.renewInvite(familyId, memberId)

    /** RF-IDF-MEMBRO-004 */
    suspend fun inviteAccountLink(familyId: String, memberId: String) = gateway.createAccountLinkInvite(familyId, memberId)

    /** RF-IDF-CONVITE-007 */
    suspend fun revokeInvite(familyId: String, inviteId: String) = gateway.revokeInvite(familyId, inviteId)

    /** RF-IDF-CONVITE-009/-011: a token that cannot be of an invite is unavailable, without asking the service (it answers 400). */
    suspend fun invitePreview(token: String): MfpResult<InvitePreview> =
        if (FamilyRules.isInviteToken(token)) gateway.getInvitePreview(token) else MfpResult.Success(InvitePreview.Unavailable)

    /** RF-IDF-CONVITE-010/-014; whoever has no account yet accepts the terms shown on the screen (RF-IDF-AUTH-011). */
    suspend fun acceptInvite(token: String, registerFirst: Boolean = false): MfpResult<Unit> {
        if (registerFirst) {
            val registered = gateway.registerUserAccount(CURRENT_TERMS_VERSION)
            if (registered is MfpResult.Failure) return registered
        }
        return gateway.acceptInvite(token)
    }

    /**
     * RF-IDF-CONVITE-013: leave the current family and accept in one command (cr01 IDF-006). Two commands left the sole
     * adult without any family when the accept failed after the leave had deleted theirs.
     */
    suspend fun switchFamilyAndAccept(token: String): MfpResult<Unit> = gateway.acceptInvite(token, leaveCurrentFamily = true)

    /** RF-IDF-AUTH-010 (pede login recente: `reauthentication-required`). */
    suspend fun deleteAccount() = gateway.deleteUserAccount()

    /** RF-SAU-TREINO-019 */
    suspend fun trainingDefaults(familyId: String, memberId: String) = gateway.getTrainingDefaults(familyId, memberId)

    /** RF-SAU-TREINO-019 C01/C05: the four values together. */
    suspend fun setTrainingDefaults(familyId: String, memberId: String, defaults: TrainingDefaults) = gateway.setTrainingDefaults(familyId, memberId, defaults)

    companion object {
        const val INVALID_NAME = "invalid-name"
    }
}
