package com.myfamilypal.feature.foods

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.adapters.outbound.FakeFoodRepository
import com.myfamilypal.feature.foods.application.ListFoods
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

class ListFoodsTest {
    @Test
    fun `devolve os itens do repositorio`() = runTest {
        val result = ListFoods(FakeFoodRepository())()

        assertEquals(FakeFoodRepository.sample, assertIs<MfpResult.Success<*>>(result).value)
    }
}
