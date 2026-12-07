package com.myfamilypal.feature.recipes

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.recipes.adapters.outbound.FakeRecipeRepository
import com.myfamilypal.feature.recipes.application.ListRecipes
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

class ListRecipesTest {
    @Test
    fun `devolve os itens do repositorio`() = runTest {
        val result = ListRecipes(FakeRecipeRepository())()

        assertEquals(FakeRecipeRepository.sample, assertIs<MfpResult.Success<*>>(result).value)
    }
}
