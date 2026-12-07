package com.myfamilypal.feature.family.domain

import com.myfamilypal.core.common.MfpResult

/** Porta de saída: de onde vêm os membros da família (HTTP, cache, fake). */
interface FamilyRepository {
    suspend fun listMembers(): MfpResult<List<FamilyMember>>
}
