package com.myfamilypal.feature.recipes.fake

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.nutrition.NutritionNames
import com.myfamilypal.feature.recipes.domain.AppRecipeDetail
import com.myfamilypal.feature.recipes.domain.AppRecipeSummary
import com.myfamilypal.feature.recipes.domain.FoodDetail
import com.myfamilypal.feature.recipes.domain.FoodSummary
import com.myfamilypal.feature.recipes.domain.Measure
import com.myfamilypal.feature.recipes.domain.MemberRestrictions
import com.myfamilypal.feature.recipes.domain.RecipeDetail
import com.myfamilypal.feature.recipes.domain.RecipeIngredient
import com.myfamilypal.feature.recipes.domain.RecipeInput
import com.myfamilypal.feature.recipes.domain.RecipeRules
import com.myfamilypal.feature.recipes.domain.RecipeSummary
import com.myfamilypal.feature.recipes.domain.RecipesContext
import com.myfamilypal.feature.recipes.domain.RecipesGateway
import java.text.Normalizer

/** Who uses the fake: the adult Guilherme, the dependent Lia, or an adult whose family has no recipes yet. */
enum class FakeRecipesPersona {
    Adult, Dependent, EmptyFamily,
    /** The curry with flexible chicken and rice, as in the prototype's `detalheFlexivel` (RF-ALI-RECEITA-012). */
    Flexible,
}

/** Mutable state of the fake (the same example family as the web-app fake). Tests read and change it directly. */
class FakeRecipesState(persona: FakeRecipesPersona = FakeRecipesPersona.Adult) {
    var context: RecipesContext? =
        if (persona == FakeRecipesPersona.Dependent) RecipesContext(FAMILY, "lia", "Lia", canEdit = false)
        else RecipesContext(FAMILY, "guilherme", "Guilherme", canEdit = true)
    var recipes: List<RecipeDetail> = if (persona == FakeRecipesPersona.EmptyFamily) emptyList() else FAKE_RECIPES.map { if (persona == FakeRecipesPersona.Flexible && it.recipeId == FLEXIBLE_RECIPE) flexible(it) else it }
    var foods: List<FoodDetail> = FAKE_RECIPE_FOODS

    /** The family of the prototype has the rice already (badge "Na família"), though its list does not show it: here the button opens the feijoada. */
    var appRecipes: List<AppRecipeDetail> =
        if (persona == FakeRecipesPersona.EmptyFamily) FAKE_APP_RECIPES
        else FAKE_APP_RECIPES.map { if (it.recipe.recipeId == "receita-arroz-branco-soltinho") it.copy(familyRecipeId = "receita-feijoada") else it }

    /** How many reads of a recipe still miss it, as while the projection is behind a command. */
    var recipeReadsBehind = 0
    val favorites: MutableMap<String, List<String>> = mutableMapOf()
    var restrictions: Map<String, MemberRestrictions> = mapOf(
        "guilherme" to restrictionsOf(null, listOf("lactose-intolerance")),
        "marina" to restrictionsOf("vegetarian", emptyList()),
        "lia" to restrictionsOf(null, listOf("allergy-peanut")),
    )
    /** When set, every call fails with it (error states of the screens). */
    var failWith: MfpError? = null
    var seq = 0

    companion object {
        const val FAMILY = "familia-guilherme"
        private const val FLEXIBLE_RECIPE = "receita-frango-ao-curry-com-arroz"
        private val FLEXIBLE_FOODS = setOf("alimento-peito-de-frango", "alimento-arroz-branco-cru")
        private fun flexible(r: RecipeDetail) = r.copy(ingredients = r.ingredients.map { it.copy(flexible = it.foodId in FLEXIBLE_FOODS) })
        /** The curry is on the approved menu of 7 to 13 December (prototype Cardapio). */
        const val MENU_RECIPE = "receita-frango-ao-curry-com-arroz"

        fun restrictionsOf(diet: String?, ids: List<String>) = MemberRestrictions(
            diet, ids, ids.flatMap { id -> NutritionNames.restrictions.firstOrNull { it.id == id }?.allergens.orEmpty() }.distinct(),
        )
    }
}

private fun normalize(text: String) = Normalizer.normalize(text, Normalizer.Form.NFD).replace(Regex("\\p{M}"), "").lowercase().trim()

/** Measures of a food for an ingredient: its own and the universal ones of its unit (RF-ALI-RECEITA-008). */
fun fakeMeasures(f: FoodDetail): List<Measure> =
    f.measures + NutritionNames.universalMeasures.filter { it.volume == f.liquid }.map { Measure(it.id, "custom", it.id, it.baseAmount) }

/** In-memory [RecipesGateway] with the rules of the service, mirroring the web-app's fake-recipes-gateway.ts. */
class FakeRecipesGateway(val state: FakeRecipesState = FakeRecipesState()) : RecipesGateway {

    private fun <T> run(block: () -> T): MfpResult<T> {
        state.failWith?.let { return MfpResult.Failure(it) }
        return try {
            MfpResult.Success(block())
        } catch (e: FakeError) {
            MfpResult.Failure(e.error)
        }
    }

    private class FakeError(val error: MfpError) : RuntimeException()

    private fun fail(code: String): Nothing = throw FakeError(
        when (code) {
            "food-not-found", "recipe-not-found", "base-recipe-not-found" -> MfpError.NotFound(code)
            "adult-required" -> MfpError.Forbidden(code)
            else -> MfpError.Validation(code = code)
        },
    )
    private fun adult() { if (state.context?.canEdit != true) fail("adult-required") }
    private fun find(id: String) = state.recipes.firstOrNull { it.recipeId == id } ?: fail("recipe-not-found")

    override suspend fun getContext() = run { state.context }

    override suspend fun searchRecipes(familyId: String, text: String?) = run {
        val needle = text?.let(::normalize).orEmpty()
        state.recipes.filter { needle.isEmpty() || normalize(it.name).contains(needle) }
            .sortedBy { normalize(it.name) }
            .map { RecipeSummary(it.recipeId, it.name, it.perServing, it.servings, it.meals, it.prepMinutes, it.allergens) }
    }

    override suspend fun getRecipe(familyId: String, recipeId: String) = run {
        if (state.recipeReadsBehind > 0) {
            state.recipeReadsBehind--
            fail("recipe-not-found")
        }
        find(recipeId).copy(menuWeeks = if (recipeId == FakeRecipesState.MENU_RECIPE) listOf("2026-12-07") else emptyList())
    }

    private fun ingredient(i: com.myfamilypal.feature.recipes.domain.IngredientInput): RecipeIngredient {
        val f = state.foods.firstOrNull { it.foodId == i.foodId } ?: fail("food-not-found")
        val m = fakeMeasures(f).firstOrNull { it.measureId == i.measureId } ?: fail("invalid-measure")
        val (base, values) = RecipeRules.ingredientValues(f, m, i.quantity)
        return RecipeIngredient(f.foodId, f.name, i.quantity, values, m.measureId, m.name ?: m.kind, base, f.liquid, f.allergens, i.flexible && f.per100.kcal > 0)
    }

    private fun derive(r: RecipeDetail): RecipeDetail {
        val per = RecipeRules.perServing(r.ingredients, r.servings)
        val ids = r.ingredients.flatMap { i -> state.foods.firstOrNull { it.foodId == i.foodId }?.nutrientsPer100?.keys.orEmpty() }.toSet()
        val partial = mutableSetOf<String>()
        val nutrients = ids.associateWith { id ->
            var sum = 0.0
            for (i in r.ingredients) {
                val v = state.foods.firstOrNull { it.foodId == i.foodId }?.nutrientsPer100?.get(id)
                if (v == null) partial += id else sum += v * (i.baseAmount ?: 0.0) / 100
            }
            RecipeRules.round2(sum / r.servings)
        }
        return r.copy(
            perServing = per.copy(kcal = RecipeRules.round1(per.kcal), proteinG = RecipeRules.round1(per.proteinG), carbsG = RecipeRules.round1(per.carbsG), fatG = RecipeRules.round1(per.fatG)),
            nutrientsPerServing = nutrients,
            partialNutrients = partial.toList(),
            allergens = r.ingredients.flatMap { it.allergens }.distinct().sorted(),
        )
    }

    private fun check(input: RecipeInput) {
        if (input.ingredients.isEmpty()) fail("ingredient-required")
        if (input.meals.isEmpty()) fail("meal-required")
        if (input.ingredients.map { it.foodId }.toSet().size != input.ingredients.size) fail("duplicate-ingredient")
    }

    override suspend fun createRecipe(familyId: String, input: RecipeInput) = run {
        adult()
        check(input)
        val recipe = derive(
            RecipeDetail(
                recipeId = "receita-nova-${++state.seq}", name = input.name, servings = input.servings, meals = input.meals,
                ingredients = input.ingredients.map(::ingredient), perServing = RecipeRules.perServing(emptyList(), 1),
                instructions = input.instructions, prepMinutes = input.prepMinutes, createdBy = state.context?.memberId,
            ),
        )
        state.recipes = state.recipes + recipe
        recipe.recipeId
    }

    override suspend fun updateRecipe(familyId: String, recipeId: String, input: RecipeInput) = run {
        adult()
        check(input)
        val current = find(recipeId)
        val next = derive(
            current.copy(
                name = input.name, servings = input.servings, meals = input.meals, ingredients = input.ingredients.map(::ingredient),
                instructions = input.instructions, prepMinutes = input.prepMinutes,
            ),
        )
        state.recipes = state.recipes.map { if (it.recipeId == recipeId) next else it }
    }

    override suspend fun deleteRecipe(familyId: String, recipeId: String) = run {
        adult()
        find(recipeId)
        state.recipes = state.recipes.filter { it.recipeId != recipeId }
        state.appRecipes = state.appRecipes.map { if (it.familyRecipeId == recipeId) it.copy(familyRecipeId = null) else it }
    }

    private fun findApp(id: String) = state.appRecipes.firstOrNull { it.recipe.recipeId == id } ?: fail("base-recipe-not-found")

    override suspend fun searchAppRecipes(familyId: String, text: String?) = run {
        val needle = text?.let(::normalize).orEmpty()
        state.appRecipes.filter { normalize(it.recipe.name).contains(needle) }.sortedBy { normalize(it.recipe.name) }.map { (r, copy) ->
            AppRecipeSummary(RecipeSummary(r.recipeId, r.name, r.perServing, r.servings, r.meals, null, r.allergens), copy)
        }
    }

    override suspend fun getAppRecipe(familyId: String, baseRecipeId: String) = run { findApp(baseRecipeId) }

    override suspend fun addAppRecipeToFamily(familyId: String, baseRecipeId: String) = run {
        adult()
        val app = findApp(baseRecipeId)
        if (app.familyRecipeId != null) fail("already-in-family")
        val id = "receita-nova-${++state.seq}"
        state.recipes = state.recipes + app.recipe.copy(recipeId = id, createdBy = state.context?.memberId)
        state.appRecipes = state.appRecipes.map { if (it.recipe.recipeId == baseRecipeId) it.copy(familyRecipeId = id) else it }
        id
    }

    override suspend fun searchFoods(familyId: String, text: String) = run {
        val needle = normalize(text)
        state.foods.filter { normalize(it.name).contains(needle) }
            .sortedWith(compareBy<FoodDetail> { !it.family }.thenBy { normalize(it.name) })
            .map { FoodSummary(it.foodId, it.family, it.name, it.verified, it.per100, 100.0, it.liquid) }
    }

    override suspend fun getFood(familyId: String, foodId: String) = run { state.foods.firstOrNull { it.foodId == foodId } ?: fail("food-not-found") }

    override suspend fun listFavoriteRecipes(familyId: String, memberId: String) = run { state.favorites.values.flatten().distinct() }

    override suspend fun setFavoriteRecipe(familyId: String, memberId: String, recipeId: String, favorite: Boolean) = run {
        // The family's (DEC-1563): unmarking takes it out for everyone.
        state.favorites.keys.toList().forEach { who -> state.favorites[who] = state.favorites.getValue(who).filter { it != recipeId } }
        if (favorite) state.favorites[memberId] = state.favorites[memberId].orEmpty() + recipeId
    }

    override suspend fun getDietaryRestrictions(familyId: String, memberId: String) = run {
        state.restrictions[memberId] ?: MemberRestrictions(null, emptyList(), emptyList())
    }
}
