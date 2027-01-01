package com.myfamilypal.feature.menu.domain

import kotlin.math.ceil

// "Ajustar refeição" with the bars (RF-ALI-CARDAPIO-015, RN-ALI-CARDAPIO-020): what each member eats of the dish and what
// that does to the day. It only adds up; the service calculates again when it is saved (ADR-0092). In a meal with items
// (RN-ALI-CARDAPIO-026) each one has its amount, and the servings are of the whole plate. As the web-app's menu
// `domain/adjust.ts`.

/**
 * What one member eats of the meal: the serving and the g or mL of each flexible ingredient, by food. In a meal with items,
 * also the quantity of each one, by its id, and the ingredients by [flexibleKey].
 */
data class Portion(val servings: Double, val amounts: Map<String, Double>) {
    /**
     * Another serving: the flexible ingredients follow it, in the same proportion (prototype Cardapio, `refeicaoFlexivel`), and
     * so do the [items] of a plate, each in amounts a person can measure (`refeicaoVarios`).
     */
    fun withServings(servings: Double, items: List<MenuItem> = emptyList()): Portion {
        val k = servings / this.servings
        val quantities = items.associate { item ->
            val now = amounts[item.itemId] ?: 0.0
            item.itemId to when {
                now == 0.0 -> 0.0
                now == item.quantityAt(this.servings) || now == item.quantity -> item.quantityAt(servings)
                else -> item.measurable(now * k)
            }
        }
        fun factorOf(key: String): Double {
            val item = quantities.keys.firstOrNull { key.startsWith(flexibleKey(it, "")) } ?: return k
            val now = amounts[item] ?: 0.0
            return if (now > 0) quantities.getValue(item) / now else 1.0
        }
        return Portion(servings, amounts.mapValues { (key, amount) -> quantities[key] ?: cents(amount * factorOf(key)) })
    }

    fun withAmount(key: String, amount: Double) = copy(amounts = amounts + (key to cents(amount)))

    /** Another quantity of an item: its flexible ingredients follow it. */
    fun withQuantity(item: MenuItem, quantity: Double): Portion {
        val now = amounts[item.itemId] ?: 0.0
        val followed = item.flexibleIngredients.associate { i ->
            val key = flexibleKey(item.itemId, i.foodId)
            key to cents(if (now > 0) (amounts[key] ?: 0.0) * quantity / now else i.amountPerServing * quantity)
        }
        return copy(amounts = amounts + followed + (item.itemId to cents(quantity)))
    }
}

/** What was set by hand, as CMD-UpdateMenuMeal and the preview of the adjust take it. */
data class HandChanges(val servings: List<ServingChange> = emptyList(), val items: List<ItemChange> = emptyList(), val amounts: List<AmountChange> = emptyList()) {
    val isEmpty get() = servings.isEmpty() && items.isEmpty() && amounts.isEmpty()

    operator fun plus(other: HandChanges) = HandChanges(servings + other.servings, items + other.items, amounts + other.amounts)

    fun without(memberId: String) = HandChanges(servings.filter { it.memberId != memberId }, items.filter { it.memberId != memberId }, amounts.filter { it.memberId != memberId })

    /** The changes of a member after the ones already sent in a preview: another serving of the plate says everything again. */
    fun then(memberId: String, next: HandChanges): HandChanges {
        val before = if (next.servings.isEmpty()) this else without(memberId)
        return HandChanges(
            before.servings + next.servings,
            before.items.filterNot { b -> next.items.any { it.memberId == b.memberId && it.itemId == b.itemId } } + next.items,
            before.amounts.filterNot { b -> next.amounts.any { it.memberId == b.memberId && it.itemId == b.itemId && it.foodId == b.foodId } } + next.amounts,
        )
    }

    /** The changes that still count with these [items]. What was set of a dish alone is now of that item of the plate. */
    fun on(shown: MenuMeal, items: List<PickedItem>): HandChanges {
        val itemId = shown.recipeId
        val ofPlate = if (shown.items.isNotEmpty()) this else HandChanges(
            items = servings.map { ItemChange(it.memberId, itemId, cents(it.servings * (shown.serving?.quantity ?: 1.0))) },
            amounts = amounts.map { it.copy(itemId = itemId) },
        )
        fun stays(id: String?) = id == null || items.any { it.itemId == id }
        return HandChanges(ofPlate.servings, ofPlate.items.filter { stays(it.itemId) }, ofPlate.amounts.filter { stays(it.itemId) })
    }
}

/** The ends, the step and the mark (what the recipe gives) of a bar. */
data class BarScale(val min: Double, val max: Double, val step: Double, val mark: Double)

fun flexibleKey(itemId: String, foodId: String) = "$itemId|$foodId"

/** The service stores amounts with two decimals. */
private fun cents(value: Double) = Math.round(value * 100) / 100.0

/** 5 g or 5 mL, or a quarter of any other measure (RN-ALI-CARDAPIO-026 c). */
private val MenuItem.step get() = if (serving?.measureId in listOf("gram", "milliliter")) 5.0 else 0.25
private fun MenuItem.measurable(quantity: Double) = (Math.round(quantity / step) * step).coerceIn(step, MenuRules.ITEM_QUANTITY_MAX)

/** What [servings] of the plate give of an item: one is what was picked, as it was picked. */
fun MenuItem.quantityAt(servings: Double) = if (servings == 1.0) quantity else measurable(quantity * servings)

object Adjust {
    val SERVING_BAR = BarScale(MenuRules.SERVING_MIN, MenuRules.SERVING_MAX, step = 0.25, mark = 1.0)

    /** What [servings] of the recipe give of its flexible ingredient. */
    fun usual(ingredient: FlexibleIngredient, servings: Double) = cents(ingredient.amountPerServing * servings)

    private fun given(flexible: List<FlexibleIngredient>, memberId: String, servings: Double, keyOf: (foodId: String) -> String) =
        flexible.associate { i -> keyOf(i.foodId) to (i.members.firstOrNull { it.memberId == memberId }?.amount ?: usual(i, servings)) }

    fun portionOf(meal: MenuMeal, memberId: String): Portion {
        val servings = MenuRules.servingOf(meal, memberId)
        if (meal.items.isEmpty()) return Portion(servings, given(meal.flexibleIngredients, memberId, servings) { it })
        return Portion(
            servings,
            meal.items.fold(emptyMap()) { all, item ->
                val quantity = item.members.firstOrNull { it.memberId == memberId }?.quantity ?: item.quantityAt(servings)
                all + (item.itemId to quantity) + given(item.flexibleIngredients, memberId, quantity) { flexibleKey(item.itemId, it) }
            },
        )
    }

    /**
     * The portion of the member in the meal [to] that the service answered with, when it was asked with [before] on screen in
     * [from] and it is [now] what is there: only what changed while it worked goes on top of the answer (DEC-2770). [touched]
     * are the amounts whose own bar was moved; the others only followed the serving, rounded at each step of it, and follow it
     * again from the answer. Null when nothing changed.
     */
    fun rebased(from: MenuMeal, to: MenuMeal, memberId: String, before: Portion, now: Portion, touched: Set<String>): Portion? {
        val given = portionOf(to, memberId)
        val moved = now.servings != before.servings
        val mine = now.amounts.filterKeys { it in touched }
        val answer = when {
            // A dish alone that is now one of the items: its serving is the quantity of that item.
            from.items.isEmpty() && to.items.isNotEmpty() -> {
                val quantity = (from.recipeId to cents(now.servings * (from.serving?.quantity ?: 1.0))).takeIf { moved }
                given.withAmounts(mine.mapKeys { flexibleKey(from.recipeId, it.key) } + listOfNotNull(quantity), to.items)
            }
            // And the other way round; none of the only dish of a meal is not a serving of it.
            from.items.isNotEmpty() && to.items.isEmpty() -> {
                val own = flexibleKey(to.recipeId, "")
                val followed = if (moved) before.withServings(now.servings, from.items) else before
                val quantity = mine[to.recipeId] ?: followed.amounts[to.recipeId]
                if (quantity == null || quantity == 0.0) return null
                val servings = (quantity / (to.serving?.quantity ?: 1.0)).coerceIn(MenuRules.SERVING_MIN, MenuRules.SERVING_MAX)
                (if (quantity != before.amounts[to.recipeId]) given.withServings(servings) else given)
                    .withAmounts(mine.filterKeys { it.startsWith(own) }.mapKeys { it.key.removePrefix(own) }, to.items)
            }
            else -> (if (moved) given.withServings(now.servings, to.items) else given).withAmounts(mine, to.items)
        }
        return answer.takeIf { it != given }
    }

    /** With these [amounts], of what the portion has: the ingredients of an item follow it, unless they are said too. */
    private fun Portion.withAmounts(amounts: Map<String, Double>, items: List<MenuItem>): Portion {
        val ofItems = items.fold(this) { portion, item -> amounts[item.itemId]?.let { portion.withQuantity(item, it) } ?: portion }
        return ofItems.copy(amounts = ofItems.amounts + amounts.filterKeys { it in ofItems.amounts })
    }

    /** What the amount of an ingredient is worth; null in a menu from before the values were kept. */
    fun ingredientValues(ingredients: List<MenuIngredient>, foodId: String, amount: Double): Macros? =
        ingredients.firstOrNull { it.foodId == foodId && it.amountPerServing > 0 }?.let { Macros.NONE.plus(it.values, amount / it.amountPerServing) }

    /** The values of [servings] of a dish, plus what each flexible ingredient has more or less than the recipe gives. */
    private fun dishValues(perServing: Macros, flexible: List<FlexibleIngredient>, ingredients: List<MenuIngredient>, servings: Double, amountOf: (foodId: String) -> Double?): Macros =
        flexible.fold(Macros.NONE.plus(perServing, servings)) { sum, i ->
            val extra = (amountOf(i.foodId) ?: 0.0) - i.amountPerServing * servings
            ingredientValues(ingredients, i.foodId, extra)?.let { sum.plus(it) } ?: sum
        }

    /** What the quantity of an item in the portion is worth. */
    fun itemValues(item: MenuItem, portion: Portion): Macros {
        val quantity = portion.amounts[item.itemId] ?: 0.0
        if (quantity == 0.0) return Macros.NONE
        return dishValues(item.perServing, item.flexibleIngredients, item.ingredients, quantity / (item.serving?.quantity ?: 1.0)) { portion.amounts[flexibleKey(item.itemId, it)] }
    }

    fun valuesOf(meal: MenuMeal, portion: Portion): Macros =
        if (meal.items.isEmpty()) {
            dishValues(meal.perServing, meal.flexibleIngredients, meal.ingredients, portion.servings) { portion.amounts[it] }
        } else {
            meal.items.fold(Macros.NONE) { sum, i -> sum.plus(itemValues(i, portion)) }
        }

    /** The day of the member with the portion [to] in place of [from], the one the day was added up with. */
    fun dayWith(day: Macros, meal: MenuMeal, from: Portion, to: Portion): Macros = day.plus(valuesOf(meal, from), -1.0).plus(valuesOf(meal, to))

    /** Set by hand and saved: "Voltar ao calculado" has something to undo. */
    fun isManual(meal: MenuMeal, memberId: String): Boolean =
        meal.servings.any { it.memberId == memberId && it.manual } ||
            (meal.flexibleIngredients + meal.items.flatMap { it.flexibleIngredients }).any { i -> i.members.any { it.memberId == memberId && it.manual } } ||
            meal.items.any { i -> i.members.any { it.memberId == memberId && it.manual } }

    /** Whether the service works the plate out again with these [items]: every change but one item in the place of another (RN-ALI-CARDAPIO-009). */
    fun reworks(meal: MenuMeal, items: List<PickedItem>): Boolean {
        val before = meal.picked
        val other = items.filterIndexed { n, i -> before.getOrNull(n)?.sameAs(i) != true }
        return items.size != before.size || other.size > 1 || other.any { i -> before.any { it.itemId == i.itemId } }
    }

    /**
     * What CMD-UpdateMenuMeal needs to leave the member with [portion], starting from what the service [calculated]. With
     * [whole], everything on the plate is said, for a command in which the service would work out again what is not.
     */
    fun changesOf(meal: MenuMeal, memberId: String, calculated: Portion, portion: Portion, whole: Boolean = false): HandChanges {
        val moved = whole || portion.servings != calculated.servings
        // With another serving, the flexible ingredients go as they are on screen: the service does not choose others for them.
        fun ingredients(flexible: List<FlexibleIngredient>, itemId: String?) = flexible.mapNotNull { i ->
            val key = if (itemId == null) i.foodId else flexibleKey(itemId, i.foodId)
            val amount = portion.amounts.getValue(key)
            if (moved || amount != calculated.amounts[key]) AmountChange(memberId, i.foodId, amount, itemId) else null
        }
        return HandChanges(
            if (moved) listOf(ServingChange(memberId, portion.servings)) else emptyList(),
            meal.items.mapNotNull { item ->
                val quantity = portion.amounts.getValue(item.itemId)
                val starting = if (moved) item.quantityAt(portion.servings) else calculated.amounts[item.itemId]
                if (quantity != starting) ItemChange(memberId, item.itemId, quantity) else null
            },
            // Of an item the member does not eat, the service keeps no ingredient.
            ingredients(meal.flexibleIngredients.takeIf { meal.items.isEmpty() }.orEmpty(), null) +
                meal.items.filter { portion.amounts.getValue(it.itemId) > 0 }.flatMap { ingredients(it.flexibleIngredients, it.itemId) },
        )
    }

    /** 0 to 3 times the picked quantity; the mark is what one serving of the plate has (RN-ALI-CARDAPIO-026 e). */
    fun itemBar(item: MenuItem): BarScale = BarScale(0.0, minOf(ceil(item.quantity * 3 / item.step - 1e-6) * item.step, MenuRules.ITEM_QUANTITY_MAX), item.step, item.quantity)

    /** 0 to 3 times the recipe, by 5 g or mL, or by a quarter of the food's own measure. The mark follows the serving. */
    fun ingredientBar(ingredient: FlexibleIngredient, servings: Double): BarScale {
        val mark = ingredient.amountPerServing * servings
        val step = ingredient.measure?.let { it.baseAmount / 4 } ?: 5.0
        return BarScale(0.0, ceil(mark * 3 / step - 1e-6) * step, step, cents(mark))
    }
}
