package com.myfamilypal.feature.recipes.application

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.recipes.domain.Recipe
import com.myfamilypal.feature.recipes.domain.RecipeRepository

/** Caso de uso placeholder (ListRecipes): uma intenção do usuário, dependendo só de `domain`. */
class ListRecipes(private val repository: RecipeRepository) {
    suspend operator fun invoke(): MfpResult<List<Recipe>> = repository.list()
}
