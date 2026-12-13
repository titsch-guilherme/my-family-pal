package com.myfamilypal.feature.family.application

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.family.domain.CURRENT_TERMS_VERSION
import com.myfamilypal.feature.family.domain.FamilyGateway
import com.myfamilypal.feature.family.domain.FamilyRules
import com.myfamilypal.feature.family.domain.MemberRole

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

    /** RF-IDF-CONVITE-010/-014; whoever has no account yet accepts the terms shown on the screen (RF-IDF-AUTH-011). */
    suspend fun acceptInvite(token: String, registerFirst: Boolean = false): MfpResult<Unit> {
        if (registerFirst) {
            val registered = gateway.registerUserAccount(CURRENT_TERMS_VERSION)
            if (registered is MfpResult.Failure) return registered
        }
        return gateway.acceptInvite(token)
    }

    /** RF-IDF-CONVITE-013: leave the current family and accept (each account belongs to one family at a time). */
    suspend fun switchFamilyAndAccept(currentFamilyId: String, token: String): MfpResult<Unit> =
        when (val left = gateway.leaveFamily(currentFamilyId)) {
            is MfpResult.Failure -> left
            is MfpResult.Success -> gateway.acceptInvite(token)
        }

    /** RF-IDF-AUTH-010 (pede login recente: `reauthentication-required`). */
    suspend fun deleteAccount() = gateway.deleteUserAccount()

    companion object {
        const val INVALID_NAME = "invalid-name"
    }
}
