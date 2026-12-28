package com.myfamilypal.feature.foods.fake

import com.myfamilypal.feature.foods.domain.DiaryEntry
import com.myfamilypal.feature.foods.domain.Dish
import com.myfamilypal.feature.foods.domain.DishIngredient
import com.myfamilypal.feature.foods.domain.FoodIngredient
import com.myfamilypal.feature.foods.domain.IngredientAmount
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.RecipeHit
import com.myfamilypal.feature.foods.domain.times
import kotlin.math.roundToLong

// Ingredients of the example recipes and what the fake keeps of them in a diary entry (RN-ALI-DIARIO-021, -022), as
// servico-alimentacao does and the web-app's `fake-dishes.ts`. One serving each, in the amounts of the Diario and
// AdicionarAlimento prototypes.

private fun plain(foodId: String, name: String, amount: Double, values: Macros, liquid: Boolean = false, flexible: Boolean = false) =
    (if (liquid) "milliliter" else "gram").let { FoodIngredient(foodId, it, name, it, amount, values, amount, liquid, flexible) }

private val PER_SERVING: Map<String, List<FoodIngredient>> = mapOf(
    "receita-frango-ao-curry-com-arroz" to listOf(
        plain("alimento-arroz-branco-cru", "Arroz branco cru", 46.0, Macros(166.6, 3.2, 36.8, 0.2), flexible = true),
        plain("alimento-peito-de-frango", "Peito de frango", 125.0, Macros(206.3, 38.8, 0.0, 4.5), flexible = true),
        plain("alimento-creme-de-leite", "Creme de leite", 50.0, Macros(100.0, 0.6, 5.4, 8.4)),
        plain("alimento-leite-de-coco", "Leite de coco", 50.0, Macros(95.0, 0.2, 18.0, 2.5), liquid = true),
        plain("alimento-azeite", "Azeite", 3.0, Macros(29.2, 0.0, 0.0, 3.2)),
        plain("alimento-cebola", "Cebola", 44.0, Macros(18.0, 0.2, 4.3, 0.0)),
        plain("alimento-curry-em-po", "Curry em pó", 1.5, Macros(4.9, 0.0, 0.5, 0.2)),
    ),
    "receita-omelete-de-legumes" to listOf(
        FoodIngredient("alimento-ovo", "medida-un", "Ovo", "un", 2.0, Macros(155.2, 12.6, 1.2, 10.6), 100.0),
        plain("alimento-queijo-minas", "Queijo minas", 40.0, Macros(105.6, 7.0, 1.2, 8.0)),
        plain("alimento-azeite", "Azeite", 10.0, Macros(91.6, 0.0, 0.0, 10.4)),
        plain("alimento-legumes", "Legumes", 100.0, Macros(57.6, 7.4, 3.6, 2.0)),
    ),
)

private fun round1(n: Double) = (n * 10).roundToLong() / 10.0
private fun round2(n: Double) = (n * 100).roundToLong() / 100.0
private fun rounded(m: Macros) = Macros(round1(m.kcal), round1(m.proteinG), round1(m.carbsG), round1(m.fatG))

/** QRY-GetRecipe: the ingredients of the whole recipe. */
internal fun recipeIngredients(recipeId: String, servings: Int): List<FoodIngredient> = PER_SERVING[recipeId].orEmpty().map { i ->
    i.copy(quantity = round2(i.quantity * servings), baseAmount = round2(i.baseAmount * servings), values = i.values * servings.toDouble())
}

private fun recipeDish(recipeId: String, servings: Double): Dish? =
    Dish.of(RecipeHit(recipeId, "", Macros.Zero, servings = 1, ingredients = recipeIngredients(recipeId, 1)))?.at(servings)

/** The ingredients as GetFoodDiary returns them. */
private fun Dish.listed() = ingredients.map { it.copy(recipeAmount = round2(it.recipeAmount), amount = round2(it.amount), recipeValues = rounded(it.recipeValues)) }

/** What the menu has for a member, with the flexible amounts it adjusted; [portion] in servings. */
internal fun plannedIngredients(recipeId: String, portion: Double, adjusted: List<IngredientAmount> = emptyList()): List<DishIngredient> =
    recipeDish(recipeId, portion)!!.withAmounts(adjusted)!!.listed()

/** What the entry is worth as the recipe has it, without the changed ingredients: logging it again from "Recentes" records that (DEC-2134). */
internal val DiaryEntry.unchangedValues: Macros
    get() = ingredients?.takeIf { all -> all.any { it.changed } }
        ?.let { all -> rounded(Dish(1.0, all.map { it.copy(amount = it.recipeAmount) }).values) } ?: values

/** RN-ALI-DIARIO-022: the entry with these amounts; at least one ingredient stays in the dish. */
internal fun DiaryEntry.changeIngredients(changes: List<IngredientAmount>): DiaryEntry {
    val all = ingredients
    if (all == null) {
        if (changes.isNotEmpty()) throw Refused("no-ingredients")
        return this
    }
    if (changes.any { c -> all.none { it.foodId == c.foodId } }) throw Refused("ingredient-not-in-dish")
    val dish = Dish(1.0, all).withAmounts(changes) ?: throw Refused("ingredient-required")
    return copy(values = rounded(dish.values), ingredients = dish.listed())
}

/** The new entry with what it is made of: the recipe's or the composite food's ingredients, or what the menu had ([planned]). */
internal fun DiaryEntry.withIngredients(composite: Dish? = null, changes: List<IngredientAmount> = emptyList(), planned: Dish? = null): DiaryEntry {
    val dish = planned?.at(quantity ?: 1.0) ?: composite?.at(baseAmount ?: composite.portion) ?: sourceId?.let { recipeDish(it, quantity ?: 1.0) }
    return (if (dish != null) copy(ingredients = dish.listed()) else this).changeIngredients(changes)
}

/** Another quantity multiplies every ingredient of the entry as it was [before]; what was taken out stays out. */
internal fun DiaryEntry.rescaled(before: DiaryEntry): DiaryEntry {
    fun portion(e: DiaryEntry) = e.baseAmount ?: e.quantity ?: 1.0
    val dish = before.ingredients?.let { Dish(portion(before), it).at(portion(this)) } ?: return this
    return copy(ingredients = dish.listed()).changeIngredients(emptyList())
}
