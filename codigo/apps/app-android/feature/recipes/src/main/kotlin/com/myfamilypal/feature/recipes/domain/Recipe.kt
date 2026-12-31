package com.myfamilypal.feature.recipes.domain

import com.myfamilypal.core.common.typedNumber
import kotlin.math.floor
import kotlin.math.roundToLong

// Recipes of the family (capability catalogo-de-receitas, RF-ALI-RECEITA-*): pure rules and the shapes of the nutrition
// contracts (QRY-SearchRecipes, QRY-GetRecipe, CMD-CreateRecipe...). The same rules as the web-app's domain/recipe.ts.

enum class Meal(val wire: String) {
    Breakfast("breakfast"), Lunch("lunch"), AfternoonSnack("afternoon_snack"), Dinner("dinner"), LateSnack("late_snack");

    companion object {
        fun of(wire: String?) = entries.firstOrNull { it.wire == wire }
    }
}

/** The three choices of the form and the list chips (RN-ALI-RECEITA-002, revision r02 of module 02). */
enum class MealGroup(val meals: List<Meal>) {
    Breakfast(listOf(Meal.Breakfast)),
    LunchAndDinner(listOf(Meal.Lunch, Meal.Dinner)),
    Snacks(listOf(Meal.AfternoonSnack, Meal.LateSnack)),
}

data class Macros(val kcal: Double, val proteinG: Double, val carbsG: Double, val fatG: Double) {
    operator fun plus(o: Macros) = Macros(kcal + o.kcal, proteinG + o.proteinG, carbsG + o.carbsG, fatG + o.fatG)
    operator fun times(k: Double) = Macros(kcal * k, proteinG * k, carbsG * k, fatG * k)

    companion object {
        val Zero = Macros(0.0, 0.0, 0.0, 0.0)
    }
}

data class RecipeSummary(
    val recipeId: String,
    val name: String,
    val perServing: Macros,
    val servings: Int? = null,
    val meals: List<Meal> = emptyList(),
    val prepMinutes: Int? = null,
    val allergens: List<String> = emptyList(),
)

data class RecipeIngredient(
    val foodId: String,
    val name: String,
    val quantity: Double,
    /** Values of the whole quantity in the recipe. */
    val values: Macros,
    val measureId: String? = null,
    val measureName: String? = null,
    val baseAmount: Double? = null,
    val liquid: Boolean = false,
    val allergens: List<String> = emptyList(),
    /** The menu may change its amount to reach each member's target (RN-ALI-RECEITA-014). */
    val flexible: Boolean = false,
)

data class RecipeDetail(
    val recipeId: String,
    val name: String,
    val servings: Int,
    val meals: List<Meal>,
    val ingredients: List<RecipeIngredient>,
    val perServing: Macros,
    val nutrientsPerServing: Map<String, Double> = emptyMap(),
    val partialNutrients: List<String> = emptyList(),
    val instructions: String? = null,
    val prepMinutes: Int? = null,
    val allergens: List<String> = emptyList(),
    val notForDiets: List<String> = emptyList(),
    val createdBy: String? = null,
    /** Mondays of the weeks not over yet whose menu uses the recipe (RF-ALI-RECEITA-004 C02, -005 C02). */
    val menuWeeks: List<String> = emptyList(),
)

/**
 * A recipe of the app on the list (RN-ALI-RECEITA-011): [recipe]'s id is the app's, and [familyRecipeId] the copy of the
 * family, while it has one (RN-ALI-RECEITA-012).
 */
data class AppRecipeSummary(val recipe: RecipeSummary, val familyRecipeId: String?)

/** QRY-GetBaseRecipe: read only and without preparation (DEC-521). */
data class AppRecipeDetail(val recipe: RecipeDetail, val familyRecipeId: String?)

data class IngredientInput(val foodId: String, val measureId: String, val quantity: Double, val flexible: Boolean = false)

data class RecipeInput(
    val name: String,
    val servings: Int,
    val meals: List<Meal>,
    val ingredients: List<IngredientInput>,
    val instructions: String? = null,
    val prepMinutes: Int? = null,
)

data class Measure(val measureId: String, val kind: String, val name: String?, val baseAmount: Double)

/** Line of QRY-SearchFoods, as the ingredient search shows it. */
data class FoodSummary(val foodId: String, val family: Boolean, val name: String, val verified: Boolean, val perDefault: Macros, val baseAmount: Double = 100.0, val liquid: Boolean = false)

/** QRY-GetFood: what the ingredient needs (values per 100, measures, allergens). */
data class FoodDetail(
    val foodId: String,
    val family: Boolean,
    val name: String,
    val liquid: Boolean,
    val per100: Macros,
    val measures: List<Measure>,
    val verified: Boolean,
    val defaultMeasureId: String? = null,
    val allergens: List<String> = emptyList(),
    val nutrientsPer100: Map<String, Double> = emptyMap(),
)

/** Who is using the recipes: adults create, edit and delete (RN-ALI-RECEITA-001). */
data class RecipesContext(val familyId: String, val memberId: String, val displayName: String, val canEdit: Boolean)

/** The member's restrictions (QRY-GetDietaryRestrictions), for the warnings (RF-ALI-RESTRICAO-005). */
data class MemberRestrictions(val diet: String?, val restrictions: List<String>, val excludedAllergens: List<String>)

data class Split(val carbs: Int, val protein: Int, val fat: Int) {
    val any get() = carbs + protein + fat > 0
}

/** An allergen of the recipe the member excludes and the ingredients that bring it (RF-ALI-RESTRICAO-005 C02). */
data class Conflict(val allergen: String, val ingredients: List<String>)

enum class FormField { Name, Meals, Servings, PrepMinutes, Ingredients }

data class RecipeForm(
    val name: String = "",
    val groups: List<MealGroup> = emptyList(),
    val servings: String = "",
    val prepMinutes: String = "",
    val instructions: String = "",
    val ingredients: List<RecipeIngredient> = emptyList(),
)

object RecipeRules {
    fun round1(n: Double) = (n * 10).roundToLong() / 10.0
    fun round2(n: Double) = (n * 100).roundToLong() / 100.0

    fun mealsOfGroups(groups: Collection<MealGroup>): List<Meal> = Meal.entries.filter { m -> groups.any { m in it.meals } }
    fun groupsOfMeals(meals: Collection<Meal>): List<MealGroup> = MealGroup.entries.filter { g -> g.meals.any { it in meals } }

    /** RN-ALI-RECEITA-004: the sum of the ingredients divided by the servings. */
    fun perServing(ingredients: List<RecipeIngredient>, servings: Int): Macros =
        ingredients.fold(Macros.Zero) { a, i -> a + i.values } * (if (servings > 0) 1.0 / servings else 0.0)

    /** RN-ALI-RECEITA-010: an ingredient's share of one serving (values and grams or milliliters). */
    fun ingredientPerServing(i: RecipeIngredient, servings: Int): Pair<Macros, Double?> = i.values * (1.0 / servings) to i.baseAmount?.let { it / servings }

    /** Values of `quantity` × measure of a food stored per 100 (RF-ALI-RECEITA-008); grams or mL and the values. */
    fun ingredientValues(food: FoodDetail, measure: Measure, quantity: Double): Pair<Double, Macros> {
        val baseAmount = round2(measure.baseAmount * quantity)
        val k = baseAmount / 100
        val p = food.per100
        return baseAmount to Macros(round1(p.kcal * k), round1(p.proteinG * k), round1(p.carbsG * k), round1(p.fatG * k))
    }

    /** Share of calories per macro, largest remainder so they add up to 100 (RN-ALI-ALIMENTO-016). */
    fun calorieSplit(m: Macros): Split {
        val kcal = doubleArrayOf(m.carbsG * 4, m.proteinG * 4, m.fatG * 9)
        val total = kcal.sum()
        if (total <= 0) return Split(0, 0, 0)
        val raw = kcal.map { it / total * 100 }
        val floors = raw.map { floor(it).toInt() }.toMutableList()
        var left = 100 - floors.sum()
        for (i in raw.indices.sortedWith(compareByDescending<Int> { raw[it] - floor(raw[it]) }.thenBy { it })) {
            if (left <= 0) break
            floors[i] += 1
            left -= 1
        }
        return Split(floors[0], floors[1], floors[2])
    }

    fun restrictionConflicts(recipe: RecipeDetail, excluded: List<String>): List<Conflict> {
        val all = recipe.allergens.ifEmpty { recipe.ingredients.flatMap { it.allergens }.distinct() }
        return all.filter { it in excluded }.map { a -> Conflict(a, recipe.ingredients.filter { a in it.allergens }.map { it.name }) }
    }

    private fun integer(text: String) = text.trim().takeIf { it.isNotEmpty() && it.all(Char::isDigit) }?.toIntOrNull()

    /** RN-ALI-RECEITA-002, -003: the fields with an error; empty when the form can be saved. */
    fun validate(form: RecipeForm): Set<FormField> = buildSet {
        val name = form.name.trim()
        if (name.isEmpty() || name.length > 80) add(FormField.Name)
        if (form.groups.isEmpty()) add(FormField.Meals)
        if (integer(form.servings)?.let { it in 1..50 } != true) add(FormField.Servings)
        if (form.prepMinutes.isNotBlank() && integer(form.prepMinutes)?.let { it in 1..600 } != true) add(FormField.PrepMinutes)
        if (form.ingredients.isEmpty()) add(FormField.Ingredients)
    }

    fun input(form: RecipeForm) = RecipeInput(
        name = form.name.trim(),
        servings = integer(form.servings) ?: 0,
        meals = mealsOfGroups(form.groups),
        ingredients = form.ingredients.map { IngredientInput(it.foodId, it.measureId ?: if (it.liquid) "milliliter" else "gram", it.quantity, it.flexible) },
        instructions = form.instructions.trim().ifEmpty { null },
        prepMinutes = integer(form.prepMinutes),
    )

    fun formOf(r: RecipeDetail) = RecipeForm(
        name = r.name,
        groups = groupsOfMeals(r.meals),
        servings = r.servings.toString(),
        prepMinutes = r.prepMinutes?.toString().orEmpty(),
        instructions = r.instructions.orEmpty(),
        ingredients = r.ingredients,
    )

    /** A quantity typed with comma or point, above 0; the limit is of what is kept ([MAX_QUANTITY]). */
    fun parseQuantity(text: String): Double? = typedNumber(text).toDoubleOrNull()?.takeIf { it > 0 }?.let(::round2)?.takeIf { it > 0 }

    /** The most the service takes of an ingredient, as kept: grams and milliliters even when typed in ounces (CMD-CreateRecipe). */
    const val MAX_QUANTITY = 10_000.0
}
