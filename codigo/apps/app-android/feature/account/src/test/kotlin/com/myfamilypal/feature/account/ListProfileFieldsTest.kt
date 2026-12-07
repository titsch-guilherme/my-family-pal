package com.myfamilypal.feature.account

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.account.adapters.outbound.FakeProfileRepository
import com.myfamilypal.feature.account.application.ListProfileFields
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

class ListProfileFieldsTest {
    @Test
    fun `devolve os itens do repositorio`() = runTest {
        val result = ListProfileFields(FakeProfileRepository())()

        assertEquals(FakeProfileRepository.sample, assertIs<MfpResult.Success<*>>(result).value)
    }
}
