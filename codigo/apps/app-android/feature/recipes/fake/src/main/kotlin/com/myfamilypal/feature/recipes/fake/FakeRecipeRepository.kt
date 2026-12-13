package com.myfamilypal.feature.recipes.fake

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.recipes.domain.Recipe
import com.myfamilypal.feature.recipes.domain.RecipeRepository

/** Adaptador em memória da variante `mock` e dos testes (ADR-0051). Em dev e prod a porta é ligada pelo :app. */
class FakeRecipeRepository : RecipeRepository {
    override suspend fun list(): MfpResult<List<Recipe>> = MfpResult.Success(sample)

    companion object {
        val sample = listOf(
            Recipe("1", "Omelete de legumes", "15 min (exemplo)"),
            Recipe("2", "Sopa de abóbora", "40 min (exemplo)"),
        )
    }
}
