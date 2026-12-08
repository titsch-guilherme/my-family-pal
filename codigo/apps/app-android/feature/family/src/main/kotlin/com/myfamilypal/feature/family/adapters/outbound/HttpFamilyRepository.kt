package com.myfamilypal.feature.family.adapters.outbound

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.core.contracts.FamilyContracts
import com.myfamilypal.core.contracts.FamilyMemberDto
import com.myfamilypal.core.contracts.ListFamilyMembersResponse
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.feature.family.domain.FamilyMember
import com.myfamilypal.feature.family.domain.FamilyRepository
import com.myfamilypal.feature.family.domain.MemberKind
import com.myfamilypal.feature.family.domain.MemberRole
import com.myfamilypal.feature.family.domain.MemberStatus
import javax.inject.Inject

/** Adaptador HTTP: `GET /api/family/v1/queries/ListFamilyMembers` via `:core:networking`. */
class HttpFamilyRepository @Inject constructor(private val api: ApiClient) : FamilyRepository {
    override suspend fun listMembers(): MfpResult<List<FamilyMember>> =
        api.query<ListFamilyMembersResponse>(FamilyContracts.listFamilyMembersPath)
            .map { response -> response.members.map { it.toDomain() } }
}

// Valores desconhecidos caem no padrão mais restritivo: o servidor pode ganhar valores novos.
internal fun FamilyMemberDto.toDomain() = FamilyMember(
    id = id,
    displayName = displayName,
    kind = if (kind == "dependent") MemberKind.Dependent else MemberKind.Adult,
    role = if (role == "admin") MemberRole.Admin else MemberRole.Member,
    status = if (status == "pending") MemberStatus.Pending else MemberStatus.Active,
)
