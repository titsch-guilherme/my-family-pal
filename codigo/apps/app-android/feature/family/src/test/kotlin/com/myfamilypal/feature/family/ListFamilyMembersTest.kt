package com.myfamilypal.feature.family

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.family.adapters.outbound.FakeFamilyRepository
import com.myfamilypal.feature.family.application.ListFamilyMembers
import com.myfamilypal.feature.family.domain.FamilyMember
import com.myfamilypal.feature.family.domain.MemberStatus
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

class ListFamilyMembersTest {

    @Test
    fun `ativos vem antes dos pendentes e ordenados por nome`() = runTest {
        val useCase = ListFamilyMembers(FakeFamilyRepository())

        val result = useCase()

        val members = assertIs<MfpResult.Success<List<FamilyMember>>>(result).value
        assertEquals(listOf("Alice", "Marina", "Caio"), members.map { it.displayName })
        assertEquals(MemberStatus.Pending, members.last().status)
    }

    @Test
    fun `propaga a falha do repositorio sem alterar`() = runTest {
        val failure = MfpResult.Failure(MfpError.Unauthorized)
        val useCase = ListFamilyMembers(FakeFamilyRepository(result = failure))

        assertEquals(failure, useCase())
    }
}
