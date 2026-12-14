package com.myfamilypal.feature.recipes.domain

import com.myfamilypal.core.common.MfpResult

/** Outbound port of the recipes module: servico-alimentacao (codigo/contratos/nutrition) and the user's context. */
interface RecipesGateway {
    suspend fun getContext(): MfpResult<RecipesContext?>

    /** QRY-SearchRecipes; without text it lists them all, ordered by name. */
    suspend fun searchRecipes(familyId: String, text: String? = null): MfpResult<List<RecipeSummary>>
    suspend fun getRecipe(familyId: String, recipeId: String): MfpResult<RecipeDetail>
    suspend fun createRecipe(familyId: String, input: RecipeInput): MfpResult<String>
    suspend fun updateRecipe(familyId: String, recipeId: String, input: RecipeInput): MfpResult<Unit>
    suspend fun deleteRecipe(familyId: String, recipeId: String): MfpResult<Unit>

    /** QRY-SearchFoods, for the ingredients. */
    suspend fun searchFoods(familyId: String, text: String): MfpResult<List<FoodSummary>>
    suspend fun getFood(familyId: String, foodId: String): MfpResult<FoodDetail>

    /** The member's favorite recipes (QRY-ListRecentAndFavoriteItems, items of kind recipe). */
    suspend fun listFavoriteRecipes(familyId: String, memberId: String): MfpResult<List<String>>
    suspend fun setFavoriteRecipe(familyId: String, memberId: String, recipeId: String, favorite: Boolean): MfpResult<Unit>
    suspend fun getDietaryRestrictions(familyId: String, memberId: String): MfpResult<MemberRestrictions>
}
