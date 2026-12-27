package com.myfamilypal.feature.recipes.application

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.recipes.domain.RecipeForm
import com.myfamilypal.feature.recipes.domain.RecipeRules
import com.myfamilypal.feature.recipes.domain.RecipesContext
import com.myfamilypal.feature.recipes.domain.RecipesGateway

/**
 * Intents of the family's recipes (RF-ALI-RECEITA-*): who is using them, search, detail, favorites and the adults'
 * changes. The form is validated here before anything goes to the service.
 */
class RecipesUseCases(val gateway: RecipesGateway) {

    /** No family in the context (the account exists but is not in a family). */
    val noFamily: MfpError = MfpError.NotFound("no-family")

    suspend fun context(): MfpResult<RecipesContext> = when (val r = gateway.getContext()) {
        is MfpResult.Failure -> r
        is MfpResult.Success -> r.value?.let { MfpResult.Success(it) } ?: MfpResult.Failure(noFamily)
    }

    suspend fun search(context: RecipesContext, text: String = "") = gateway.searchRecipes(context.familyId, searchText(text).ifEmpty { null })

    suspend fun recipe(context: RecipesContext, recipeId: String) = gateway.getRecipe(context.familyId, recipeId)

    /** RF-ALI-RECEITA-010 */
    suspend fun searchApp(context: RecipesContext, text: String = "") = gateway.searchAppRecipes(context.familyId, searchText(text).ifEmpty { null })

    suspend fun appRecipe(context: RecipesContext, baseRecipeId: String) = gateway.getAppRecipe(context.familyId, baseRecipeId)

    suspend fun addToFamily(context: RecipesContext, baseRecipeId: String) = gateway.addAppRecipeToFamily(context.familyId, baseRecipeId)

    suspend fun favorites(context: RecipesContext) = gateway.listFavoriteRecipes(context.familyId, context.memberId)

    suspend fun setFavorite(context: RecipesContext, recipeId: String, favorite: Boolean) = gateway.setFavoriteRecipe(context.familyId, context.memberId, recipeId, favorite)

    /** The user's restrictions, for the warnings (RF-ALI-RESTRICAO-005). */
    suspend fun restrictions(context: RecipesContext) = gateway.getDietaryRestrictions(context.familyId, context.memberId)

    /** RF-ALI-RECEITA-003, -004: creates (returns the new id) or updates (returns [recipeId]) from a valid form. */
    suspend fun save(context: RecipesContext, form: RecipeForm, recipeId: String?): MfpResult<String> {
        if (RecipeRules.validate(form).isNotEmpty()) return MfpResult.Failure(MfpError.Validation(code = "invalid-form"))
        val input = RecipeRules.input(form)
        if (recipeId == null) return gateway.createRecipe(context.familyId, input)
        return when (val r = gateway.updateRecipe(context.familyId, recipeId, input)) {
            is MfpResult.Failure -> r
            is MfpResult.Success -> MfpResult.Success(recipeId)
        }
    }

    /** RF-ALI-RECEITA-005 */
    suspend fun delete(context: RecipesContext, recipeId: String) = gateway.deleteRecipe(context.familyId, recipeId)

    suspend fun searchFoods(context: RecipesContext, text: String) = gateway.searchFoods(context.familyId, searchText(text))

    suspend fun food(context: RecipesContext, foodId: String) = gateway.getFood(context.familyId, foodId)

    companion object {
        /** The search text that goes to the service: trimmed, ignored below 2 characters. */
        fun searchText(text: String) = text.trim().takeIf { it.length >= 2 }.orEmpty()
    }
}
