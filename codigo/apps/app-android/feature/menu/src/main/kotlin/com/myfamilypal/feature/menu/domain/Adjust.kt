package com.myfamilypal.feature.menu.domain

import kotlin.math.ceil

// "Ajustar refeição" with the bars (RF-ALI-CARDAPIO-015, RN-ALI-CARDAPIO-020): what each member eats of the dish and what
// that does to the day. It only adds up; the service calculates again when it is saved (ADR-0092). As the web-app's
// menu `domain/adjust.ts`.

/** What one member eats of the dish: the serving and the g or mL of each flexible ingredient, by food. */
data class Portion(val servings: Double, val amounts: Map<String, Double>) {
    /** Another serving: the flexible ingredients follow it, in the same proportion (prototype Cardapio, `refeicaoFlexivel`). */
    fun withServings(servings: Double) = Portion(servings, amounts.mapValues { cents(it.value * servings / this.servings) })

    fun withAmount(foodId: String, amount: Double) = copy(amounts = amounts + (foodId to cents(amount)))
}

/** The ends, the step and the mark (what the recipe gives) of a bar. */
data class BarScale(val min: Double, val max: Double, val step: Double, val mark: Double)

/** The service stores amounts with two decimals. */
private fun cents(value: Double) = Math.round(value * 100) / 100.0

object Adjust {
    val SERVING_BAR = BarScale(MenuRules.SERVING_MIN, MenuRules.SERVING_MAX, step = 0.25, mark = 1.0)

    fun portionOf(meal: MenuMeal, memberId: String): Portion {
        val servings = MenuRules.servingOf(meal, memberId)
        return Portion(
            servings,
            meal.flexibleIngredients.associate { i -> i.foodId to (i.members.firstOrNull { it.memberId == memberId }?.amount ?: cents(i.amountPerServing * servings)) },
        )
    }

    /** What the amount of an ingredient is worth; null in a menu from before the values were kept. */
    fun ingredientValues(meal: MenuMeal, foodId: String, amount: Double): Macros? =
        meal.ingredients.firstOrNull { it.foodId == foodId && it.amountPerServing > 0 }?.let { Macros.NONE.plus(it.values, amount / it.amountPerServing) }

    /** The recipe's values for the serving, plus what each flexible ingredient has more or less than the recipe gives. */
    fun valuesOf(meal: MenuMeal, portion: Portion): Macros =
        meal.flexibleIngredients.fold(Macros.NONE.plus(meal.perServing, portion.servings)) { sum, i ->
            val extra = (portion.amounts[i.foodId] ?: 0.0) - i.amountPerServing * portion.servings
            ingredientValues(meal, i.foodId, extra)?.let { sum.plus(it) } ?: sum
        }

    /** The day of the member with the portion [to] in place of [from], the one the day was added up with. */
    fun dayWith(day: Macros, meal: MenuMeal, from: Portion, to: Portion): Macros = day.plus(valuesOf(meal, from), -1.0).plus(valuesOf(meal, to))

    /** Set by hand and saved: "Voltar ao calculado" has something to undo. */
    fun isManual(meal: MenuMeal, memberId: String): Boolean =
        meal.servings.any { it.memberId == memberId && it.manual } || meal.flexibleIngredients.any { i -> i.members.any { it.memberId == memberId && it.manual } }

    /** 0 to 3 times the recipe, by 5 g or mL, or by a quarter of the food's own measure. The mark follows the serving. */
    fun ingredientBar(ingredient: FlexibleIngredient, servings: Double): BarScale {
        val mark = ingredient.amountPerServing * servings
        val step = ingredient.measure?.let { it.baseAmount / 4 } ?: 5.0
        return BarScale(0.0, ceil(mark * 3 / step - 1e-6) * step, step, cents(mark))
    }
}
