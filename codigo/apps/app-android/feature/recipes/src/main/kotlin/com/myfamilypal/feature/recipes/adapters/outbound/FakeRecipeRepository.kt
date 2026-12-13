package com.myfamilypal.feature.recipes.adapters.outbound

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.recipes.domain.Recipe
import com.myfamilypal.feature.recipes.domain.RecipeRepository

/** In-memory adapter (placeholder). Will be replaced by an HTTP adapter through `:core:networking`. */
class FakeRecipeRepository : RecipeRepository {
    override suspend fun list(): MfpResult<List<Recipe>> = MfpResult.Success(sample)

    companion object {
        val sample = listOf(
            Recipe("1", "Omelete de legumes", "15 min (exemplo)"),
            Recipe("2", "Sopa de abóbora", "40 min (exemplo)"),
        )
    }
}
