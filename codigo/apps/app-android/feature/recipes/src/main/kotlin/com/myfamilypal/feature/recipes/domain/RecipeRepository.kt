package com.myfamilypal.feature.recipes.domain

import com.myfamilypal.core.common.MfpResult

/** Outbound port of the `recipes` module (the HTTP/cache implementation comes with the matching service). */
interface RecipeRepository {
    suspend fun list(): MfpResult<List<Recipe>>
}
