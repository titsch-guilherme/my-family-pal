package com.myfamilypal.feature.menu

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.adapters.outbound.FakeMenuRepository
import com.myfamilypal.feature.menu.application.ListPlannedMeals
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

class ListPlannedMealsTest {
    @Test
    fun `devolve os itens do repositorio`() = runTest {
        val result = ListPlannedMeals(FakeMenuRepository())()

        assertEquals(FakeMenuRepository.sample, assertIs<MfpResult.Success<*>>(result).value)
    }
}
