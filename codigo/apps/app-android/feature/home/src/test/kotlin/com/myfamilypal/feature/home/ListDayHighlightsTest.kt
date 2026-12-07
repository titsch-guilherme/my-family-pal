package com.myfamilypal.feature.home

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.home.adapters.outbound.FakeDayHighlightRepository
import com.myfamilypal.feature.home.application.ListDayHighlights
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

class ListDayHighlightsTest {
    @Test
    fun `devolve os itens do repositorio`() = runTest {
        val result = ListDayHighlights(FakeDayHighlightRepository())()

        assertEquals(FakeDayHighlightRepository.sample, assertIs<MfpResult.Success<*>>(result).value)
    }
}
