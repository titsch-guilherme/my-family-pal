package com.myfamilypal.feature.family.application

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.feature.family.domain.FamilyMember
import com.myfamilypal.feature.family.domain.FamilyRepository
import com.myfamilypal.feature.family.domain.MemberStatus

/**
 * Caso de uso: listar os membros da família (RF-IDF-FAMILIA-002).
 * Regra de apresentação: ativos primeiro, depois pendentes; dentro de cada grupo, por nome.
 */
class ListFamilyMembers(private val repository: FamilyRepository) {
    suspend operator fun invoke(): MfpResult<List<FamilyMember>> =
        repository.listMembers().map { members ->
            members.sortedWith(
                compareBy<FamilyMember> { it.status == MemberStatus.Pending }
                    .thenBy(String.CASE_INSENSITIVE_ORDER) { it.displayName },
            )
        }
}
