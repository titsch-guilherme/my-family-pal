package com.myfamilypal.feature.family.adapters.outbound

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.family.domain.FamilyMember
import com.myfamilypal.feature.family.domain.FamilyRepository
import com.myfamilypal.feature.family.domain.MemberKind
import com.myfamilypal.feature.family.domain.MemberRole
import com.myfamilypal.feature.family.domain.MemberStatus

/** Adaptador em memória para previews e testes (sem rede). */
class FakeFamilyRepository(
    private val result: MfpResult<List<FamilyMember>> = MfpResult.Success(sampleMembers),
) : FamilyRepository {
    override suspend fun listMembers(): MfpResult<List<FamilyMember>> = result

    companion object {
        val sampleMembers = listOf(
            FamilyMember("m-1", "Marina", MemberKind.Adult, MemberRole.Admin, MemberStatus.Active),
            FamilyMember("m-2", "Caio", MemberKind.Adult, MemberRole.Member, MemberStatus.Pending),
            FamilyMember("m-3", "Alice", MemberKind.Dependent, MemberRole.Member, MemberStatus.Active),
        )
    }
}
