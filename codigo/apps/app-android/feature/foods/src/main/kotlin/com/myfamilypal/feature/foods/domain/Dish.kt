package com.myfamilypal.feature.foods.domain

import com.myfamilypal.core.common.nutrition.NutritionNames
import kotlin.math.ceil
import kotlin.math.max

// The ingredients of a dish on its way to the diary, or already there (RN-ALI-DIARIO-021, -022): how much of each one the
// member ate and what that is worth, the same as the web-app's `domain/dish.ts`. It only adds up; the service calculates
// again when the entry is saved (ADR-0092).

/** The food's own measure the recipe uses ("grande", "fatia"): the amount is told in it. */
data class IngredientMeasure(val measureId: String, val measureName: String, val baseAmount: Double)

data class DishIngredient(
    val foodId: String,
    val name: String,
    val liquid: Boolean = false,
    val measure: IngredientMeasure? = null,
    val flexible: Boolean = false,
    /** What the recipe takes for this portion, in g or mL: the mark of the bar. */
    val recipeAmount: Double,
    /** What was eaten; 0 when it was taken out. */
    val amount: Double,
    /** Calories and macros of [recipeAmount]. */
    val recipeValues: Macros,
) {
    /** A pinch may round to 0 g in the recipe: it counts as it is there. */
    val eaten get() = amount > 0 || recipeAmount == 0.0
    val changed get() = FoodRules.round2(amount) != FoodRules.round2(recipeAmount)
    val values get() = if (recipeAmount > 0) recipeValues * (amount / recipeAmount) else recipeValues

    /** 0 to 3 times the recipe, by 5 g or mL, or by a quarter of the food's own measure (RN-ALI-DIARIO-022). */
    val bar: IngredientBar
        get() {
            val step = measure?.let { it.baseAmount / 4 } ?: 5.0
            return IngredientBar(max(1.0, ceil(recipeAmount * 3 / step - 1e-6)) * step, step, FoodRules.round2(recipeAmount))
        }
}

/** The bar of a flexible ingredient, from 0 to [max]; [mark] is the recipe's amount. */
data class IngredientBar(val max: Double, val step: Double, val mark: Double)

data class IngredientAmount(val foodId: String, val amount: Double)

/** The ingredients a dish lists: the first [shown] always, the others after "Mais N ingredientes". */
data class ListedIngredients(val list: List<DishIngredient>, val shown: Int)

/**
 * [portion] is what the ingredients are for: the servings of a recipe, or the g or mL of a composite food. [leaving] is the
 * ingredient whose field says zero while it is still being typed: it may be the start of "0,5", so it only leaves the dish
 * when the field is left or the dish is saved ([settled]).
 */
data class Dish(val portion: Double, val ingredients: List<DishIngredient>, val leaving: String? = null) {
    val values get() = ingredients.fold(Macros.Zero) { sum, i -> sum + i.values }
    val hasFlexible get() = ingredients.any { it.flexible }

    /** Another portion multiplies every ingredient, the changed ones too; what was taken out stays out. */
    fun at(portion: Double): Dish {
        if (portion == this.portion) return this
        val k = portion / this.portion
        return copy(portion = portion, ingredients = ingredients.map { it.copy(recipeAmount = it.recipeAmount * k, amount = it.amount * k, recipeValues = it.recipeValues * k) })
    }

    /** The dish with these amounts, or null when nothing would be left in it (RN-ALI-DIARIO-022). */
    fun withAmounts(amounts: List<IngredientAmount>): Dish? {
        val next = ingredients.map { i -> i.copy(amount = amounts.firstOrNull { it.foodId == i.foodId }?.amount ?: i.amount) }
        return copy(ingredients = next, leaving = leaving?.takeIf { id -> amounts.none { it.foodId == id } }).takeIf { next.any { it.eaten } }
    }

    /** What is saved: a button does not take the focus from the field, so the zero in it counts here. The last ingredient stays. */
    val settled: Dish get() = if (leaving == null) this else withAmounts(listOf(IngredientAmount(leaving, 0.0))) ?: copy(leaving = null)

    /** "Voltar à receita": the ingredients that are not flexible, each back to the recipe's amount. */
    fun backToRecipe() = copy(ingredients = ingredients.map { if (it.flexible) it else it.copy(amount = it.recipeAmount) }, leaving = null)

    /** What to send: the ingredients that differ from what the service would record on its own, which is [start] at this portion. */
    fun changesFrom(start: Dish): List<IngredientAmount> = ingredients.zip(start.at(portion).ingredients)
        .filter { (now, before) -> FoodRules.round2(now.amount) != FoodRules.round2(before.amount) }
        .map { (now, _) -> IngredientAmount(now.foodId, FoodRules.round2(now.amount)) }

    companion object {
        private const val SHOWN = 4

        /** Measures of the kitchen have no whole piece to count: the amount stays in g or mL, as in the service. */
        private val KITCHEN = Regex("x[ií]cara|colher|concha|escumadeira|cup|spoon|ladle", RegexOption.IGNORE_CASE)

        /** One serving of a recipe; null without its ingredients (the search does not bring them). */
        fun of(recipe: RecipeHit): Dish? {
            val servings = recipe.servings?.takeIf { it > 0 } ?: return null
            return recipe.ingredients.takeIf { it.isNotEmpty() }?.let { Dish(1.0, oneServing(it, servings)) }
        }

        /** One serving of a composite food; null in a simple one. */
        fun of(composite: Composition?): Dish? = composite?.takeIf { it.ingredients.isNotEmpty() }?.let { Dish(it.servingAmount, oneServing(it.ingredients, it.servings)) }

        /** RN-ALI-DIARIO-021: the ones eaten, most calories first; the first are the 4 with most, always with the flexible ones. */
        fun listed(all: List<DishIngredient>): ListedIngredients {
            val byKcal = all.filter { it.eaten }.sortedByDescending { it.values.kcal }
            if (byKcal.size <= SHOWN) return ListedIngredients(byKcal, byKcal.size)
            val others = byKcal.filterNot { it.flexible }.take(max(0, SHOWN - byKcal.count { it.flexible }))
            val (first, rest) = byKcal.partition { it.flexible || it in others }
            return ListedIngredients(first + rest, first.size)
        }

        private fun oneServing(ingredients: List<FoodIngredient>, servings: Int) = ingredients.map { i ->
            val amount = i.baseAmount / servings
            DishIngredient(i.foodId, i.name, i.liquid, ownMeasure(i), i.flexible, recipeAmount = amount, amount = amount, recipeValues = i.values * (1.0 / servings))
        }

        private fun ownMeasure(i: FoodIngredient): IngredientMeasure? {
            val plain = NutritionNames.universalMeasures.any { it.id == i.measureId } || i.measureName == "serving" || KITCHEN.containsMatchIn(i.measureName)
            return if (plain || i.quantity <= 0) null else IngredientMeasure(i.measureId, i.measureName, i.baseAmount / i.quantity)
        }
    }
}

operator fun Macros.times(k: Double) = Macros(kcal * k, proteinG * k, carbsG * k, fatG * k)
operator fun Macros.plus(other: Macros) = Macros(kcal + other.kcal, proteinG + other.proteinG, carbsG + other.carbsG, fatG + other.fatG)
