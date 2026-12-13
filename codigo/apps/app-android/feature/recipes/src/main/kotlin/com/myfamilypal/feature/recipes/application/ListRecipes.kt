package com.myfamilypal.feature.recipes.application

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.recipes.domain.Recipe
import com.myfamilypal.feature.recipes.domain.RecipeRepository

/** Placeholder use case (ListRecipes): one user intent, depending only on `domain`. */
class ListRecipes(private val repository: RecipeRepository) {
    suspend operator fun invoke(): MfpResult<List<Recipe>> = repository.list()
}
