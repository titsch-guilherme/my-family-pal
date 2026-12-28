package com.myfamilypal.feature.foods.domain

// Composite food (RF-ALI-ALIMENTO-018, -021; RN-ALI-ALIMENTO-020, -023): a family food made of others. The serving is the
// sum of the ingredients, divided by the servings they make, and has a name; no value is typed.

/** Ingredient of a composite food: a food in one of its measures, with its values. */
data class FoodIngredient(
    val foodId: String,
    val measureId: String,
    val name: String,
    val measureName: String,
    val quantity: Double,
    val values: Macros,
    val baseAmount: Double,
    val liquid: Boolean = false,
    /** Marked in the recipe as the one that varies (RN-ALI-RECEITA-014); a composite food has none. */
    val flexible: Boolean = false,
)

/** What a composite food is made of; [servingAmount] is one of the [servings] that the ingredients make. */
data class Composition(val servingName: String, val servingAmount: Double, val ingredients: List<FoodIngredient>, val servings: Int = 1)

/** Body of CMD-CreateCompositeFood; an edit does not send [menuMeals], which have their own screen. */
data class CompositeFoodInput(
    val name: String,
    val servingName: String,
    val ingredients: List<FoodIngredient>,
    val category: String? = null,
    val menuMeals: List<Meal> = emptyList(),
    val servings: Int = 1,
)

data class CompositeServing(val amount: Double, val values: Macros)

object CompositeRules {
    /** RN-ALI-ALIMENTO-023: "Rende (porções)" takes a whole number in this range. */
    private val SERVINGS = 1..50

    /** The servings typed, or null when the text is not a whole number from 1 to 50. */
    fun servings(text: String): Int? = text.trim().takeIf { t -> t.isNotEmpty() && t.all { it in '0'..'9' } }?.toIntOrNull()?.takeIf { it in SERVINGS }

    /** One serving: the sum of the ingredients, milliliters counted as grams, divided by the [servings] they make. */
    fun serving(ingredients: List<FoodIngredient>, servings: Int = 1) = CompositeServing(
        FoodRules.round2(ingredients.sumOf { it.baseAmount } / servings),
        Macros(
            FoodRules.round1(ingredients.sumOf { it.values.kcal } / servings),
            FoodRules.round1(ingredients.sumOf { it.values.proteinG } / servings),
            FoodRules.round1(ingredients.sumOf { it.values.carbsG } / servings),
            FoodRules.round1(ingredients.sumOf { it.values.fatG } / servings),
        ),
    )

    /** [quantity] of [measure] of a food, with the values it adds. */
    fun ingredient(food: FoodDetail, measure: Measure, quantity: Double): FoodIngredient {
        val amount = FoodRules.round2(measure.baseAmount * quantity)
        return FoodIngredient(food.foodId, measure.measureId, food.name, measure.name ?: measure.kind, quantity, FoodRules.scale(food.per100, amount), amount, food.liquid)
    }
}

/** Fields of the composite form with an error; no ingredients disables "Salvar" instead (C06). */
fun FoodForm.compositeErrors(): Map<FormField, FieldError> = buildMap {
    if (cleanName(name).let { it.isEmpty() || it.length > 80 }) put(FormField.Name, FieldError.Name)
    if (CompositeRules.servings(servings) == null) put(FormField.Servings, FieldError.Servings)
    if (cleanName(servingName).isEmpty()) put(FormField.ServingName, FieldError.ServingName)
}

/** The command's body when the form is valid. */
fun FoodForm.compositeInput(): CompositeFoodInput? {
    val makes = CompositeRules.servings(servings)
    if (makes == null || compositeErrors().isNotEmpty() || ingredients.isEmpty()) return null
    return CompositeFoodInput(cleanName(name), cleanName(servingName), ingredients, category.ifEmpty { null }, MenuMealGroup.meals(menuGroups), makes)
}

/** A name as the service keeps it: no spaces around, one between words. */
internal fun cleanName(text: String) = text.trim().replace(Regex("\\s+"), " ")
