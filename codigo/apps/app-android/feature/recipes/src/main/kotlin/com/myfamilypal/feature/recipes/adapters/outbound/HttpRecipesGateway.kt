package com.myfamilypal.feature.recipes.adapters.outbound

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.core.contracts.AddRecipeToFamilyBody
import com.myfamilypal.core.contracts.BaseRecipeDetailDto
import com.myfamilypal.core.contracts.BaseRecipePageDto
import com.myfamilypal.core.contracts.CommandAck
import com.myfamilypal.core.contracts.CommandResult
import com.myfamilypal.core.contracts.CreateRecipeBody
import com.myfamilypal.core.contracts.DietaryRestrictionsDto
import com.myfamilypal.core.contracts.FamilyContracts
import com.myfamilypal.core.contracts.FoodDetailDto
import com.myfamilypal.core.contracts.FoodPageDto
import com.myfamilypal.core.contracts.IngredientInputDto
import com.myfamilypal.core.contracts.ListFamilyMembersResponse
import com.myfamilypal.core.contracts.MacrosDto
import com.myfamilypal.core.contracts.MyContextDto
import com.myfamilypal.core.contracts.NutritionContracts as N
import com.myfamilypal.core.contracts.RecentAndFavoritesDto
import com.myfamilypal.core.contracts.RecipeDetailDto
import com.myfamilypal.core.contracts.RecipeIdResult
import com.myfamilypal.core.contracts.RecipeIngredientDto
import com.myfamilypal.core.contracts.RecipePageDto
import com.myfamilypal.core.contracts.RecipeRefBody
import com.myfamilypal.core.contracts.SetFavoriteItemBody
import com.myfamilypal.core.contracts.UpdateRecipeBody
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.NutritionApi
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.networking.ReadYourWrites.Companion.withMinVersion
import com.myfamilypal.feature.recipes.domain.AppRecipeDetail
import com.myfamilypal.feature.recipes.domain.AppRecipeSummary
import com.myfamilypal.feature.recipes.domain.FoodDetail
import com.myfamilypal.feature.recipes.domain.FoodSummary
import com.myfamilypal.feature.recipes.domain.Macros
import com.myfamilypal.feature.recipes.domain.Meal
import com.myfamilypal.feature.recipes.domain.Measure
import com.myfamilypal.feature.recipes.domain.MemberRestrictions
import com.myfamilypal.feature.recipes.domain.RecipeDetail
import com.myfamilypal.feature.recipes.domain.RecipeIngredient
import com.myfamilypal.feature.recipes.domain.RecipeInput
import com.myfamilypal.feature.recipes.domain.RecipeSummary
import com.myfamilypal.feature.recipes.domain.RecipesContext
import com.myfamilypal.feature.recipes.domain.RecipesGateway
import java.util.Locale
import javax.inject.Inject
import javax.inject.Singleton

/**
 * HTTP adapter of [RecipesGateway] over `:core:networking`: servico-alimentacao (slug nutrition); the family, the role
 * and the user's name come from the identity service (QRY-GetMyContext, QRY-ListFamilyMembers).
 */
@Singleton
class HttpRecipesGateway @Inject constructor(private val api: ApiClient, private val versions: ReadYourWrites) : RecipesGateway {
    private val nutrition = NutritionApi(api, versions)


    override suspend fun getContext(): MfpResult<RecipesContext?> {
        val me = when (val r = api.query<MyContextDto>(FamilyContracts.getMyContextPath)) {
            is MfpResult.Success -> r.value
            is MfpResult.Failure -> return if (r.error is MfpError.NotFound) MfpResult.Success(null) else r
        }
        val family = me.family ?: return MfpResult.Success(null)
        // The name only decorates the restriction warning.
        val page = versions.read(family.familyId) { minVersion ->
            api.query<ListFamilyMembersResponse>(FamilyContracts.listFamilyMembersPath, mapOf("familyId" to family.familyId, "limit" to "100").withMinVersion(minVersion))
        }
        val members = (page as? MfpResult.Success)?.value?.items.orEmpty()
        return MfpResult.Success(
            RecipesContext(
                familyId = family.familyId,
                memberId = family.memberId,
                displayName = members.firstOrNull { it.memberId == family.memberId }?.displayName.orEmpty(),
                canEdit = family.kind != "dependent" && family.role != null,
            ),
        )
    }

    /** Every page (50 recipes each): the screen filters the whole list on the device (RF-ALI-RECEITA-001). */
    override suspend fun searchRecipes(familyId: String, text: String?): MfpResult<List<RecipeSummary>> {
        val params = buildMap { put("familyId", familyId); if (!text.isNullOrEmpty()) put("text", text) }
        return everyPage(params, RecipePageDto::nextCursor, { nutrition.query(N.searchRecipes, it) }) { page ->
            page.items.map { RecipeSummary(it.recipeId, it.name, it.perServing.toDomain(), it.servings, meals(it.meals), it.prepMinutes, it.allergens.orEmpty()) }
        }
    }

    /** A page that fails is an error, not a shorter list. */
    private suspend fun <P, T> everyPage(
        params: Map<String, String>,
        cursorOf: (P) -> String?,
        read: suspend (Map<String, String>) -> MfpResult<P>,
        items: (P) -> List<T>,
    ): MfpResult<List<T>> {
        val all = mutableListOf<T>()
        var cursor: String? = null
        do {
            when (val page = read(params + listOfNotNull(cursor?.let { "cursor" to it }))) {
                is MfpResult.Failure -> return page
                is MfpResult.Success -> {
                    all += items(page.value)
                    cursor = cursorOf(page.value)
                }
            }
        } while (cursor != null)
        return MfpResult.Success(all)
    }

    override suspend fun getRecipe(familyId: String, recipeId: String) =
        nutrition.query<RecipeDetailDto>(N.getRecipe, mapOf("familyId" to familyId, "recipeId" to recipeId)).map { it.toDomain() }

    override suspend fun createRecipe(familyId: String, input: RecipeInput): MfpResult<String> {
        val body = CreateRecipeBody(familyId, input.name, input.servings, input.meals.map { it.wire }, input.ingredients.map { IngredientInputDto(it.foodId, it.measureId, it.quantity, it.flexible) }, input.instructions, input.prepMinutes, appLocale())
        return nutrition.command<CreateRecipeBody, CommandResult<RecipeIdResult>>(N.createRecipe, body).map { it.result.recipeId }
    }

    override suspend fun updateRecipe(familyId: String, recipeId: String, input: RecipeInput): MfpResult<Unit> {
        val body = UpdateRecipeBody(
            familyId, recipeId, input.name, input.servings, input.meals.map { it.wire },
            input.ingredients.map { IngredientInputDto(it.foodId, it.measureId, it.quantity, it.flexible) },
            // An emptied text is sent as "" so the service clears it.
            input.instructions.orEmpty(), input.prepMinutes, appLocale(),
        )
        return nutrition.command<UpdateRecipeBody, CommandAck>(N.updateRecipe, body).map { }
    }

    override suspend fun deleteRecipe(familyId: String, recipeId: String) =
        nutrition.command<RecipeRefBody, CommandAck>(N.deleteRecipe, RecipeRefBody(familyId, recipeId)).map { }

    override suspend fun searchAppRecipes(familyId: String, text: String?): MfpResult<List<AppRecipeSummary>> {
        val params = buildMap { put("familyId", familyId); if (!text.isNullOrEmpty()) put("text", text); put("locale", appLocale()) }
        return everyPage(params, BaseRecipePageDto::nextCursor, { nutrition.query(N.searchBaseRecipes, it) }) { page ->
            page.items.map { AppRecipeSummary(RecipeSummary(it.baseRecipeId, it.name, it.perServing.toDomain(), it.servings, meals(it.meals), allergens = it.allergens.orEmpty()), it.familyRecipeId) }
        }
    }

    override suspend fun getAppRecipe(familyId: String, baseRecipeId: String) =
        nutrition.query<BaseRecipeDetailDto>(N.getBaseRecipe, mapOf("familyId" to familyId, "baseRecipeId" to baseRecipeId, "locale" to appLocale())).map { r ->
            AppRecipeDetail(RecipeDetail(r.baseRecipeId, r.name, r.servings, meals(r.meals), r.ingredients.map { it.toDomain() }, r.perServing.toDomain(), allergens = r.allergens.orEmpty()), r.familyRecipeId)
        }

    override suspend fun addAppRecipeToFamily(familyId: String, baseRecipeId: String) =
        nutrition.command<AddRecipeToFamilyBody, CommandResult<RecipeIdResult>>(N.addRecipeToFamily, AddRecipeToFamilyBody(familyId, baseRecipeId, appLocale())).map { it.result.recipeId }

    override suspend fun searchFoods(familyId: String, text: String) =
        nutrition.query<FoodPageDto>(N.searchFoods, mapOf("familyId" to familyId, "text" to text, "locale" to appLocale())).map { page ->
            page.items.map { FoodSummary(it.foodId, it.source == "family", it.name, it.verified, it.perDefault.toDomain(), it.baseAmount ?: 100.0, it.baseUnit == "mL") }
        }

    override suspend fun getFood(familyId: String, foodId: String) =
        nutrition.query<FoodDetailDto>(N.getFood, mapOf("familyId" to familyId, "foodId" to foodId, "locale" to appLocale())).map { it.toDomain() }

    override suspend fun listFavoriteRecipes(familyId: String, memberId: String) =
        nutrition.query<RecentAndFavoritesDto>(N.listRecentAndFavoriteItems, mapOf("familyId" to familyId, "memberId" to memberId)).map { r ->
            r.favorites.filter { it.itemKind == "recipe" }.map { it.itemId }
        }

    override suspend fun setFavoriteRecipe(familyId: String, memberId: String, recipeId: String, favorite: Boolean) =
        nutrition.command<SetFavoriteItemBody, CommandAck>(N.setFavoriteItem, SetFavoriteItemBody(familyId, memberId, "recipe", recipeId, favorite)).map { }

    override suspend fun getDietaryRestrictions(familyId: String, memberId: String) =
        nutrition.query<DietaryRestrictionsDto>(N.getDietaryRestrictions, mapOf("familyId" to familyId, "memberId" to memberId)).map {
            MemberRestrictions(it.diet, it.restrictions, it.excludedAllergens)
        }
}

private fun MacrosDto.toDomain() = Macros(kcal, proteinG, carbsG, fatG)
private fun meals(list: List<String>?) = list.orEmpty().mapNotNull { Meal.of(it) }

private fun RecipeIngredientDto.toDomain() =
    RecipeIngredient(foodId, name, quantity, values.toDomain(), measureId, measureName, baseAmount, baseUnit == "mL", allergens.orEmpty(), flexible == true)

private fun RecipeDetailDto.toDomain() = RecipeDetail(
    recipeId = recipeId,
    name = name,
    servings = servings,
    meals = meals(meals),
    ingredients = ingredients.map { it.toDomain() },
    perServing = perServing.toDomain(),
    nutrientsPerServing = nutrientsPerServing.orEmpty(),
    partialNutrients = partialNutrients.orEmpty(),
    instructions = instructions,
    prepMinutes = prepMinutes,
    allergens = allergens.orEmpty(),
    notForDiets = notForDiets.orEmpty(),
    createdBy = createdBy,
    menuWeeks = menuWeeks.orEmpty(),
)

private fun FoodDetailDto.toDomain() = FoodDetail(
    foodId = foodId,
    family = source == "family",
    name = name,
    liquid = state == "liquid",
    per100 = per100.toDomain(),
    measures = measures.map { Measure(it.measureId, it.kind, it.name, it.baseAmount) },
    verified = verified,
    defaultMeasureId = defaultMeasureId,
    allergens = allergens.orEmpty(),
    nutrientsPer100 = nutrientsPer100.orEmpty(),
)

/** Language of the base items' names (ADR-0075 option D): pt-BR unless the app runs in English, as the exercises. */
internal fun appLocale(locale: Locale = Locale.getDefault()): String = if (locale.language == "en") "en-US" else "pt-BR"
