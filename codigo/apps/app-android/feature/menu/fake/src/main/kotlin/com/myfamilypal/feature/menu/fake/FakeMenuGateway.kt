package com.myfamilypal.feature.menu.fake

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.domain.Adjust
import com.myfamilypal.feature.menu.domain.AdjustedMeal
import com.myfamilypal.feature.menu.domain.AmountChange
import com.myfamilypal.feature.menu.domain.Coverage
import com.myfamilypal.feature.menu.domain.DayPreview
import com.myfamilypal.feature.menu.domain.DayTotal
import com.myfamilypal.feature.menu.domain.Dish
import com.myfamilypal.feature.menu.domain.FlexibleAmount
import com.myfamilypal.feature.menu.domain.FlexibleIngredient
import com.myfamilypal.feature.menu.domain.FoodServing
import com.myfamilypal.feature.menu.domain.ItemAmount
import com.myfamilypal.feature.menu.domain.ItemChange
import com.myfamilypal.feature.menu.domain.MacroTargets
import com.myfamilypal.feature.menu.domain.Macros
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MealAdjust
import com.myfamilypal.feature.menu.domain.MealChange
import com.myfamilypal.feature.menu.domain.Member
import com.myfamilypal.feature.menu.domain.MemberRestrictions
import com.myfamilypal.feature.menu.domain.MenuChoice
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.MenuGuide
import com.myfamilypal.feature.menu.domain.MenuGuideStep
import com.myfamilypal.feature.menu.domain.MenuIngredient
import com.myfamilypal.feature.menu.domain.MenuItem
import com.myfamilypal.feature.menu.domain.MenuMeal
import com.myfamilypal.feature.menu.domain.MenuRules
import com.myfamilypal.feature.menu.domain.MenuServing
import com.myfamilypal.feature.menu.domain.MenuStatus
import com.myfamilypal.feature.menu.domain.PickedItem
import com.myfamilypal.feature.menu.domain.PreviewDay
import com.myfamilypal.feature.menu.domain.RecipeInfo
import com.myfamilypal.feature.menu.domain.RecipeOption
import com.myfamilypal.feature.menu.domain.ShoppingAmount
import com.myfamilypal.feature.menu.domain.ShoppingChange
import com.myfamilypal.feature.menu.domain.ShoppingItem
import com.myfamilypal.feature.menu.domain.ShoppingList
import com.myfamilypal.feature.menu.domain.ShoppingMeasure
import com.myfamilypal.feature.menu.domain.Slot
import com.myfamilypal.feature.menu.domain.Suggestion
import com.myfamilypal.feature.menu.domain.Unavailable
import com.myfamilypal.feature.menu.domain.WeeklyMenu
import com.myfamilypal.feature.menu.domain.quantityAt
import java.time.LocalDate
import java.time.temporal.ChronoUnit

// Fake MenuGateway (mock variant and tests), the web's `fake-menu-gateway.ts` in Kotlin: the example family of the
// prototype Cardapio (Guilherme, Marina and Lia; "today" Saturday 12 December 2026), the approved week of 7 to 13
// December, the past weeks and an empty next week. Generating plans the week from the family's recipes, as a draft,
// with the coverage warnings of the prototype's `avisos` state; the commands follow the service's rules (DEC-104).

/** `FirstMenu`: the family that never planned a menu, with the guide's example (prototype Cardapio, `guia`).
 * `Planning`: the recipes of the prototype's step by step and the menu of the week before (RF-ALI-CARDAPIO-016). */
enum class FakeMenuPersona { Adult, Dependent, EmptyFamily, FirstMenu, Planning }

val FAKE_MENU_TODAY: LocalDate = LocalDate.of(2026, 12, 12)
private const val FAMILY = "familia-exemplo"

val FAKE_MENU_MEMBERS = listOf(
    Member("guilherme", "Guilherme", dependent = false),
    Member("marina", "Marina", dependent = false),
    Member("lia", "Lia", dependent = true),
)

data class FakeMenuRecipe(
    val recipeId: String,
    val name: String,
    val meals: List<Meal>,
    val kcal: Double,
    val protein: Double,
    val carbs: Double,
    val fat: Double,
    val allergens: List<String> = emptyList(),
    val notForDiets: List<String> = emptyList(),
    val allergenSources: Map<String, List<String>> = emptyMap(),
    /** Of a food of the search; null in a recipe. */
    val serving: FoodServing? = null,
) {
    val perServing get() = Macros(kcal, protein, carbs, fat)
}

private val MEAT = listOf("vegetarian", "vegan")

val FAKE_MENU_RECIPES = listOf(
    FakeMenuRecipe("receita-pao-com-ovos-mexidos", "Pão com ovos mexidos", listOf(Meal.Breakfast), 380.0, 28.0, 43.0, 11.0, listOf("egg", "wheat", "gluten-cereals")),
    FakeMenuRecipe("receita-frango-ao-curry-com-arroz", "Frango ao curry com arroz", listOf(Meal.Lunch, Meal.Dinner), 620.0, 43.0, 65.0, 21.0, listOf("milk"), MEAT, mapOf("milk" to listOf("creme de leite"))),
    FakeMenuRecipe("receita-iogurte-com-granola", "Iogurte com granola", listOf(Meal.AfternoonSnack), 234.0, 12.0, 32.0, 6.0, listOf("milk", "gluten-cereals"), allergenSources = mapOf("milk" to listOf("iogurte natural"))),
    FakeMenuRecipe("receita-omelete-de-legumes", "Omelete de legumes", listOf(Meal.Breakfast, Meal.Dinner), 410.0, 36.0, 15.0, 23.0, listOf("egg")),
    FakeMenuRecipe("receita-arroz-com-frango-grelhado", "Arroz com frango grelhado", listOf(Meal.Lunch, Meal.Dinner), 620.0, 39.0, 62.0, 24.0, notForDiets = MEAT),
    FakeMenuRecipe("receita-sopa-de-legumes-com-frango", "Sopa de legumes com frango", listOf(Meal.Dinner), 350.0, 28.0, 32.0, 11.0, notForDiets = MEAT),
    FakeMenuRecipe("receita-salada-de-grao-de-bico", "Salada de grão-de-bico", listOf(Meal.Lunch, Meal.Dinner), 350.0, 16.0, 44.0, 12.0),
    FakeMenuRecipe("receita-mamao-com-aveia", "Mamão com aveia", listOf(Meal.Breakfast, Meal.AfternoonSnack), 210.0, 7.0, 38.0, 4.0, listOf("gluten-cereals")),
)

private fun planRecipe(id: String, name: String, meals: List<Meal>, kcal: Double, protein: Double, carbs: Double, fat: Double) = FakeMenuRecipe(id, name, meals, kcal, protein, carbs, fat)
private val MAIN = listOf(Meal.Lunch, Meal.Dinner)

/** The recipes of "Montar passo a passo" (prototype Cardapio, `montarDia`), in the order the app suggests them. */
val FAKE_PLAN_RECIPES = listOf(
    planRecipe("receita-pao-com-ovos-mexidos", "Pão com ovos mexidos", listOf(Meal.Breakfast), 380.0, 28.5, 42.8, 10.6),
    planRecipe("receita-mingau-de-aveia", "Mingau de aveia com banana", listOf(Meal.Breakfast), 330.0, 14.0, 52.0, 8.0),
    planRecipe("receita-panqueca-de-banana", "Panqueca de banana e aveia", listOf(Meal.Breakfast), 350.0, 18.0, 48.0, 10.0),
    planRecipe("receita-tofu-xadrez", "Tofu xadrez com arroz", listOf(Meal.Lunch), 540.0, 36.0, 58.0, 17.0),
    planRecipe("receita-arroz-feijao-e-ovo", "Arroz, feijão e ovo", listOf(Meal.Lunch), 560.0, 27.0, 78.0, 15.0),
    planRecipe("receita-macarrao-com-lentilha", "Macarrão com lentilha", listOf(Meal.Lunch), 530.0, 28.0, 84.0, 9.0),
    planRecipe("receita-vitamina-de-morango", "Vitamina de morango com soja", listOf(Meal.AfternoonSnack), 230.0, 14.0, 30.0, 6.0),
    planRecipe("receita-fruta-com-castanhas", "Fruta com castanhas", listOf(Meal.AfternoonSnack), 210.0, 5.0, 26.0, 11.0),
    planRecipe("receita-sanduiche-de-homus", "Sanduíche de homus", listOf(Meal.AfternoonSnack), 290.0, 12.0, 40.0, 9.0),
    planRecipe("receita-omelete-de-legumes", "Omelete de legumes", listOf(Meal.Dinner), 410.0, 35.9, 15.4, 22.8),
    planRecipe("receita-sopa-de-lentilha", "Sopa de lentilha", MAIN, 380.0, 24.0, 52.0, 8.0),
    planRecipe("receita-escondidinho-de-legumes", "Escondidinho de legumes", MAIN, 430.0, 22.0, 52.0, 14.0),
    planRecipe("receita-salada-de-grao-de-bico", "Salada de grão-de-bico", MAIN, 350.0, 14.0, 45.0, 12.0),
    planRecipe("receita-frango-ao-curry-com-arroz", "Frango ao curry com arroz", MAIN, 620.0, 43.0, 65.0, 19.0).copy(allergens = listOf("milk"), notForDiets = MEAT, allergenSources = mapOf("milk" to listOf("creme de leite"))),
    planRecipe("receita-feijoada", "Feijoada", MAIN, 810.0, 48.0, 62.0, 40.0).copy(notForDiets = MEAT),
)

private fun plateFood(id: String, name: String, kcal: Double, protein: Double, carbs: Double, fat: Double, serving: FoodServing) = planRecipe(id, name, emptyList(), kcal, protein, carbs, fat).copy(serving = serving)
private fun grams(quantity: Double) = FoodServing(quantity, "gram", "gram", quantity, liquid = false)

/** Foods of the search that nobody marked for the menu (prototype Cardapio, `montarVarios` and `refeicaoVarios`). */
val FAKE_PLATE_FOODS = listOf(
    plateFood("alimento-arroz-integral-cozido", "Arroz integral cozido", 184.5, 4.05, 37.95, 1.5, grams(150.0)),
    plateFood("alimento-feijao-preto-cozido", "Feijão preto cozido", 132.0, 8.9, 23.7, .5, FoodServing(1.0, "medida-concha", "concha", 100.0, liquid = false)),
    plateFood("alimento-ovo-cozido", "Ovo cozido", 78.0, 6.3, .6, 5.3, FoodServing(1.0, "medida-unidade", "unit", 50.0, liquid = false)),
    plateFood("alimento-salada-de-folhas", "Salada de folhas", 12.0, .72, 2.04, .12, grams(60.0)),
)

/** The foods of the plate of the prototype, as the search gives them. */
val FAKE_PLATE = FAKE_PLATE_FOODS.map { PickedItem(isFood = true, it.recipeId, it.serving!!.measureId, it.serving.quantity, it.name) }

/** What each person eats of the whole lunch of four foods in the prototype. */
private val PLATE_SERVINGS = listOf(1.75, 1.5, 1.0)

/** The names of the lunch of Saturday in the prototype (Cardapio, `semanaVarios`). */
private val SHORT_NAMES = listOf("Arroz integral", "Feijão preto", "Ovo", "Salada")

val FAKE_MENU_RESTRICTIONS = mapOf(
    "guilherme" to MemberRestrictions("guilherme", null, listOf("lactose-intolerance", "allergy-peanut"), listOf("milk", "peanut")),
    "marina" to MemberRestrictions("marina", "vegetarian", emptyList(), emptyList()),
    "lia" to MemberRestrictions("lia", null, listOf("allergy-peanut"), listOf("peanut")),
)

private fun recipeOf(id: String) = (FAKE_MENU_RECIPES + FAKE_PLAN_RECIPES).first { it.recipeId == id }

fun fakeMeal(date: LocalDate, meal: Meal, recipeId: String, servings: List<Double>) = dishMeal(date, meal, recipeOf(recipeId), servings)

private fun dishMeal(date: LocalDate, meal: Meal, r: FakeMenuRecipe, servings: List<Double> = listOf(1.0, 1.0, 1.0)): MenuMeal {
    return MenuMeal(date, meal, r.recipeId, r.name, FAKE_MENU_MEMBERS.mapIndexed { i, m -> MenuServing(m.memberId, servings[i]) }, r.perServing, r.serving)
}

/** The quantity of each item follows the serving of the plate, but for what was set [byHand]. */
private fun served(meal: MenuMeal, byHand: List<ItemChange> = emptyList()) = meal.copy(
    items = meal.items.map { item ->
        item.copy(
            members = meal.servings.map { s ->
                val manual = byHand.firstOrNull { it.memberId == s.memberId && it.itemId == item.itemId }
                ItemAmount(s.memberId, manual?.quantity ?: item.quantityAt(s.servings), manual != null)
            },
        )
    },
)

/** What one serving of the plate has of an item. */
private fun MenuItem.valuesInPlate() = Macros.NONE.plus(perServing, if (isFood) 1.0 else quantity)

/** A meal with the [picked] items; the plate's name and values are of all of them. */
private fun plateMeal(date: LocalDate, meal: Meal, picked: List<PickedItem>, dishes: List<FakeMenuRecipe>, servings: List<Double> = listOf(1.0, 1.0, 1.0)): MenuMeal {
    val items = picked.mapNotNull { p ->
        val dish = dishes.firstOrNull { it.recipeId == p.itemId } ?: return@mapNotNull null
        val serving = dish.serving?.let { it.copy(quantity = p.quantity, baseAmount = it.baseAmount * p.quantity / it.quantity) }
        MenuItem(p.isFood, p.itemId, dish.name, p.quantity, serving, Macros.NONE.plus(dish.perServing, dish.serving?.let { p.quantity / it.quantity } ?: 1.0), emptyList())
    }
    val first = items.first()
    return served(
        MenuMeal(
            date, meal, first.itemId, first.name, FAKE_MENU_MEMBERS.mapIndexed { i, m -> MenuServing(m.memberId, servings[i]) },
            items.fold(Macros.NONE) { sum, i -> sum.plus(i.valuesInPlate()) }, first.serving, items = items,
        ),
    )
}

/** The family's usual day (prototype Cardapio, state `semana`). */
private fun usualDay(date: LocalDate) = listOf(
    fakeMeal(date, Meal.Breakfast, "receita-pao-com-ovos-mexidos", listOf(2.0, 1.0, 1.0)),
    fakeMeal(date, Meal.Lunch, "receita-frango-ao-curry-com-arroz", listOf(1.0, 1.0, 1.0)),
    fakeMeal(date, Meal.AfternoonSnack, "receita-iogurte-com-granola", listOf(1.5, 1.75, 1.0)),
    fakeMeal(date, Meal.Dinner, "receita-omelete-de-legumes", listOf(1.0, 1.0, 1.0)),
)

private fun coverageOf(weekStart: LocalDate) = MenuRules.weekDays(weekStart).flatMap { d ->
    listOf(Coverage("guilherme", d, 97.0, 89.0, 79.0, 127.0), Coverage("marina", d, 101.0, 95.0, 82.0, 127.0))
}

private fun week(weekStart: LocalDate, menuId: String, mealCount: Int = 28): WeeklyMenu {
    val days = MenuRules.weekDays(weekStart)
    val meals = if (weekStart == LocalDate.of(2026, 12, 7)) {
        days.take(6).flatMap(::usualDay) + fakeMeal(days[6], Meal.Lunch, "receita-arroz-com-frango-grelhado", listOf(1.5, 1.0, 1.0))
    } else {
        days.flatMap(::usualDay)
    }
    return WeeklyMenu(menuId, weekStart, MenuStatus.Approved, false, meals.take(mealCount), coverageOf(weekStart), emptyList())
}

/**
 * The service's rule in small (DEC-104 items 2 and 5): per day and meal, the least used recipe compatible with every
 * member's restrictions, then the name; none leaves the meal empty.
 */
private fun planWeek(recipes: List<FakeMenuRecipe>, days: List<LocalDate>, lateSnack: Boolean): Pair<List<MenuMeal>, List<String>> {
    val excluded = FAKE_MENU_RESTRICTIONS.values.flatMap { it.excludedAllergens }.toSet()
    val diets = FAKE_MENU_RESTRICTIONS.values.mapNotNull { it.diet }.toSet()
    val limiting = linkedMapOf<String, Int>()
    val eligible = recipes.filter { r ->
        val allergens = r.allergens.filter { it in excluded }
        val notFor = r.notForDiets.filter { it in diets }
        allergens.forEach { limiting.merge("allergen:$it", 1, Int::plus) }
        notFor.forEach { limiting.merge("diet:$it", 1, Int::plus) }
        allergens.isEmpty() && notFor.isEmpty()
    }
    val uses = mutableMapOf<String, Int>()
    val meals = mutableListOf<MenuMeal>()
    val warnings = linkedSetOf<String>()
    val slots = listOf(Meal.Breakfast, Meal.Lunch, Meal.AfternoonSnack, Meal.Dinner) + if (lateSnack) listOf(Meal.LateSnack) else emptyList()
    for (date in days) {
        for (meal in slots) {
            val options = eligible.filter { meal in it.meals || (meal == Meal.LateSnack && Meal.AfternoonSnack in it.meals) }
            if (options.isEmpty()) {
                warnings += "no-recipes:${meal.wire}"
                continue
            }
            val pick = options.sortedWith(compareBy<FakeMenuRecipe> { uses[it.recipeId] ?: 0 }.thenBy { it.name }).first()
            val used = (uses[pick.recipeId] ?: 0) + 1
            uses[pick.recipeId] = used
            if (used > 2) warnings += "repeated-recipes"
            meals += fakeMeal(date, meal, pick.recipeId, listOf(if (meal == Meal.Breakfast) 2.0 else 1.0, if (meal == Meal.AfternoonSnack) 1.75 else 1.0, 1.0))
        }
    }
    if (warnings.isNotEmpty() && limiting.isNotEmpty()) {
        warnings += "restrictions:" + limiting.entries.sortedByDescending { it.value }.take(3).joinToString(",") { it.key }
    }
    return meals to warnings.toList()
}

/** A flexible ingredient of a recipe: g per serving and what each g is worth. */
private class FakeFlexible(val foodId: String, val name: String, val amountPerServing: Double, val perGram: Macros)

/** Worth a little more than in the prototype, whose other meals of the day are rounded: the day comes to its 2.094 kcal and 91% of carbs. */
private val BREAD = FakeFlexible("alimento-pao-frances", "Pão francês", 60.0, Macros(2.71, 0.09, 0.57, 0.02))
private fun rice(amount: Double) = FakeFlexible("alimento-arroz-branco-cru", "Arroz branco cru", amount, Macros(3.622, 0.07, 0.8, 0.005))

/** Flexible ingredients of [FakeMenuState.withFlexible] and of the step by step, by recipe. */
private val FLEXIBLE = mapOf(
    "receita-pao-com-ovos-mexidos" to listOf(BREAD),
    "receita-frango-ao-curry-com-arroz" to listOf(rice(46.25), FakeFlexible("alimento-peito-de-frango", "Peito de frango", 125.0, Macros(1.65, 0.31, 0.0, 0.036))),
    "receita-tofu-xadrez" to listOf(rice(50.0)),
    "receita-arroz-feijao-e-ovo" to listOf(rice(50.0)),
    "receita-macarrao-com-lentilha" to listOf(FakeFlexible("alimento-macarrao", "Macarrão", 80.0, Macros(3.6, 0.12, 0.74, 0.015))),
    "receita-sanduiche-de-homus" to listOf(BREAD),
)

/** What the menu of Saturday changed to reach the targets (prototype Cardapio, `semanaFlexivel`). */
private val ADJUSTED = listOf(
    AmountChange("guilherme", BREAD.foodId, 100.0),
    AmountChange("marina", BREAD.foodId, 80.0),
    AmountChange("guilherme", "alimento-arroz-branco-cru", 80.0),
    AmountChange("marina", "alimento-arroz-branco-cru", 60.0),
)

/** A recipe with a flexible ingredient stays at one serving (RF-ALI-CARDAPIO-017); the others of Saturday follow the target. */
private val FLEXIBLE_SERVINGS = mapOf(Meal.AfternoonSnack to 1.5, Meal.Dinner to 1.25)

val FAKE_MENU_TARGETS = mapOf(
    "guilherme" to MacroTargets(2200.0, 138.0, 248.0, 73.0),
    "marina" to MacroTargets(1800.0, 110.0, 200.0, 62.0),
)

/** In a plate, no recipe is flexible here. */
private fun flexibleOf(meal: MenuMeal) = if (meal.items.isEmpty()) FLEXIBLE[meal.recipeId].orEmpty() else emptyList()

/** The meal with its flexible ingredients: [adjusted] by the menu and [byHand] by an adult, else the recipe's amount. */
private fun flexible(meal: MenuMeal, adjusted: List<AmountChange>, byHand: List<AmountChange> = emptyList()): MenuMeal {
    fun List<AmountChange>.of(foodId: String, memberId: String) = firstOrNull { it.foodId == foodId && it.memberId == memberId }?.amount
    val flexible = flexibleOf(meal)
    return meal.copy(
        flexibleIngredients = flexible.map { f ->
            val members = meal.servings.map { s ->
                val manual = byHand.of(f.foodId, s.memberId)
                val given = f.amountPerServing * s.servings
                val amount = manual ?: adjusted.of(f.foodId, s.memberId) ?: given
                FlexibleAmount(s.memberId, amount, adjusted = amount != given, manual = manual != null)
            }
            FlexibleIngredient(f.foodId, f.name, liquid = false, f.amountPerServing, members, members.sumOf { it.amount })
        },
        ingredients = flexible.map { MenuIngredient(it.foodId, it.name, liquid = false, measure = null, flexible = true, it.amountPerServing, Macros.NONE.plus(it.perGram, it.amountPerServing)) },
    )
}

/** What each member eats in each day with meals, as the service adds it up. */
private fun totalsOf(meals: List<MenuMeal>): List<DayTotal> = meals.map { it.date }.distinct().flatMap { date ->
    FAKE_MENU_MEMBERS.map { m -> DayTotal(m.memberId, date, meals.filter { it.date == date }.fold(Macros.NONE) { sum, x -> sum.plus(Adjust.valuesOf(x, Adjust.portionOf(x, m.memberId))) }) }
}

/** The part of the day's target of each meal (RN-ALI-DIARIO-004, as the prototype's calculation). */
private val SHARE = mapOf(Meal.Breakfast to .22, Meal.Lunch to .35, Meal.AfternoonSnack to .13, Meal.Dinner to .3, Meal.LateSnack to .05)

private fun percentOf(memberId: String, date: LocalDate, v: Macros, part: Double): Coverage {
    val t = FAKE_MENU_TARGETS.getValue(memberId)
    fun of(value: Double, goal: Double?) = Math.round(value / ((goal ?: 1.0) * part) * 100).toDouble()
    return Coverage(memberId, date, of(v.kcal, t.kcal), of(v.proteinG, t.proteinG), of(v.carbsG, t.carbsG), of(v.fatG, t.fatG))
}

/** The amounts of a day, in small: the flexible ingredients cover what is missing; without any, the servings do. */
private fun fitDay(meals: List<MenuMeal>, decided: List<Meal>): Pair<List<MenuMeal>, List<Coverage>> {
    if (meals.isEmpty()) return meals to emptyList()
    val part = decided.sumOf { SHARE.getValue(it) }.coerceAtMost(1.0)
    val kcal = meals.sumOf { it.perServing.kcal }
    val flexible = meals.flatMap(::flexibleOf)
    val flexibleKcal = flexible.sumOf { it.amountPerServing * it.perGram.kcal }
    val servings = mutableMapOf<String, Double>()
    val amounts = FAKE_MENU_TARGETS.flatMap { (memberId, target) ->
        val goal = target.kcal!! * part
        servings[memberId] = if (flexible.isNotEmpty()) 1.0 else (Math.round(goal / kcal * 4) / 4.0).coerceIn(MenuRules.SERVING_MIN, MenuRules.SERVING_MAX)
        val factor = if (flexibleKcal > 0) (1 + (goal - kcal) / flexibleKcal).coerceIn(.5, 3.0) else 1.0
        flexible.map { AmountChange(memberId, it.foodId, Math.round(it.amountPerServing * factor / 5) * 5.0) }
    }
    val fitted = meals.map { m -> flexible(served(m.copy(servings = m.servings.map { it.copy(servings = servings[it.memberId] ?: 1.0) })), amounts) }
    return fitted to totalsOf(fitted).filter { it.memberId in FAKE_MENU_TARGETS }.map { percentOf(it.memberId, it.date, it.values, part) }
}

/** The week before the one being planned: only its Sunday matters (prototype Cardapio, `montarCopiarPrimeiro`). */
private fun planningWeek(menu: WeeklyMenu): WeeklyMenu {
    val sunday = menu.weekStart.plusDays(6)
    val meals = listOf(Meal.Breakfast to "receita-mingau-de-aveia", Meal.Lunch to "receita-frango-ao-curry-com-arroz", Meal.AfternoonSnack to "receita-fruta-com-castanhas", Meal.Dinner to "receita-sopa-de-lentilha")
    return menu.copy(meals = menu.meals.filter { it.date != sunday } + meals.map { (meal, id) -> fakeMeal(sunday, meal, id, listOf(1.0, 1.0, 1.0)) })
}

/** The restrictions of the table the dish does not respect, as the service's codes. */
private fun conflictsOf(r: FakeMenuRecipe): List<String> {
    val rules = FAKE_MENU_RESTRICTIONS.values
    return r.allergens.filter { a -> rules.any { a in it.excludedAllergens } }.map { "allergen:$it" } + r.notForDiets.filter { d -> rules.any { it.diet == d } }.map { "diet:$it" }
}

// The guide's example (prototype Cardapio, `guia`): Guilherme has a target and Marina not; 1 breakfast recipe, 3 for
// lunch and dinner and none for a snack.
val FAKE_FIRST_MENU_RECIPES = setOf("receita-pao-com-ovos-mexidos", "receita-frango-ao-curry-com-arroz", "receita-arroz-com-frango-grelhado", "receita-salada-de-grao-de-bico")

private fun written(itemId: String, text: String, checkedAt: String? = null) = ShoppingItem.Written(itemId, text, checkedAt)
private fun fromMenu(foodId: String, name: String, value: Double, liquid: Boolean = false, measure: ShoppingMeasure? = null) =
    ShoppingItem.FromMenu(foodId, foodId, name, ShoppingAmount(value, liquid, measure))

/** The family's list of the prototype ListaDeCompras: what the approved week needs, and two written items. */
val FAKE_SHOPPING = ShoppingList(
    ready = true,
    toBuy = listOf(
        written("parmesao", "Parmesão"),
        written("papel-toalha", "Papel-toalha"),
        fromMenu("cebola", "Cebola", 262.5, measure = ShoppingMeasure(1.75, "medida-grande", "large")),
        fromMenu("arroz-branco-cru", "Arroz branco cru", 323.75),
        fromMenu("creme-de-leite", "Creme de leite", 350.0),
        fromMenu("peito-de-frango", "Peito de frango", 875.0),
        fromMenu("azeite", "Azeite", 23.33),
        fromMenu("curry-em-po", "Curry em pó", 14.0),
        fromMenu("leite-de-coco", "Leite de coco", 350.0, liquid = true),
    ),
    checked = listOf(
        written("ovos", "Ovos", "2026-12-12T15:00:00Z"),
        written("limao", "Limão", "2026-12-12T14:00:00Z"),
        written("extrato-de-baunilha", "Extrato de baunilha", "2026-12-12T13:00:00Z"),
        written("tortilha", "Tortilha", "2026-12-12T12:00:00Z"),
    ),
)

class FakeMenuState(val persona: FakeMenuPersona = FakeMenuPersona.Adult) {
    var recipes: List<FakeMenuRecipe> = when (persona) {
        FakeMenuPersona.EmptyFamily -> emptyList()
        FakeMenuPersona.FirstMenu -> FAKE_MENU_RECIPES.filter { it.recipeId in FAKE_FIRST_MENU_RECIPES }
        FakeMenuPersona.Planning -> FAKE_PLAN_RECIPES
        else -> FAKE_MENU_RECIPES
    }

    /** Foods the family marked for the menu, by id (RF-ALI-ALIMENTO-019); a meal of the menu can hold one. */
    var foods: Map<String, RecipeInfo> = mapOf(FAKE_MENU_FOOD.recipeId to FAKE_MENU_FOOD)

    /** Adults with a macro target (the guide's first step). */
    var withTargets: Set<String> = if (persona == FakeMenuPersona.FirstMenu) setOf("guilherme") else setOf("guilherme", "marina")

    /** A menu was discarded: the guide does not come back (RN-ALI-CARDAPIO-025). */
    var hadMenu = false

    /** Members who dismissed the guide; the empty family's screens are the week without a menu (`vazio`). */
    var guideDismissed: Set<String> = if (persona == FakeMenuPersona.EmptyFamily) setOf("guilherme") else emptySet()

    var menus: Map<LocalDate, WeeklyMenu> = if (persona == FakeMenuPersona.EmptyFamily || persona == FakeMenuPersona.FirstMenu) {
        emptyMap()
    } else {
        listOf(
            week(LocalDate.of(2026, 11, 16), "cardapio-2026-11-16", 26),
            week(LocalDate.of(2026, 11, 23), "cardapio-2026-11-23"),
            week(LocalDate.of(2026, 11, 30), "cardapio-2026-11-30"),
            week(LocalDate.of(2026, 12, 7), "cardapio-2026-12-07").let { if (persona == FakeMenuPersona.Planning) planningWeek(it) else it },
        ).associateBy { it.weekStart }
    }
    /** Warnings each member dismissed, by week; any change to the menu forgets them (RN-ALI-CARDAPIO-015). */
    var dismissedWarnings: Map<LocalDate, Map<String, Set<String>>> = emptyMap()
    var shopping: ShoppingList = if (persona == FakeMenuPersona.EmptyFamily || persona == FakeMenuPersona.FirstMenu) ShoppingList() else FAKE_SHOPPING

    /** The list before the last removal or clearing, which "Desfazer" brings back. */
    var shoppingBefore: ShoppingList? = null
    var seq = 0

    /** The bread, the rice and the chicken are flexible, as in the prototype's `semanaFlexivel` (RF-ALI-CARDAPIO-014). */
    var flexible = false
        private set

    fun withFlexible() = apply {
        flexible = true
        val weekStart = MenuRules.mondayOf(FAKE_MENU_TODAY)
        val menu = menus.getValue(weekStart)
        val covered = mapOf("guilherme" to Coverage("guilherme", FAKE_MENU_TODAY, 95.0, 101.0, 91.0, 94.0), "marina" to Coverage("marina", FAKE_MENU_TODAY, 96.0, 110.0, 87.0, 96.0))
        menus = menus + (
            weekStart to menu.copy(
                meals = menu.meals.map { m ->
                    if (m.date != FAKE_MENU_TODAY) return@map flexible(m, emptyList())
                    val perServing = if (m.recipeName.startsWith("Frango")) m.perServing.copy(fatG = 19.0) else m.perServing // as `refeicaoFlexivel`
                    flexible(m.copy(perServing = perServing, servings = m.servings.map { s -> s.copy(servings = FLEXIBLE_SERVINGS[m.meal].takeIf { s.memberId == "guilherme" } ?: 1.0) }), ADJUSTED)
                },
                coverage = menu.coverage.map { c -> covered[c.memberId].takeIf { c.date == FAKE_MENU_TODAY } ?: c },
            )
        )
    }

    /** The same week with a lunch of four foods, which alone has "Para você" (prototype Cardapio, `semanaVarios`; RF-ALI-CARDAPIO-021). */
    fun withSeveral() = withFlexible().apply {
        val weekStart = MenuRules.mondayOf(FAKE_MENU_TODAY)
        val menu = menus.getValue(weekStart)
        val covered = coverageOf(weekStart).filter { it.date == FAKE_MENU_TODAY }.associateBy { it.memberId }
        val named = FAKE_PLATE_FOODS.mapIndexed { i, f -> f.copy(name = SHORT_NAMES[i]) }
        menus = menus + (
            weekStart to menu.copy(
                coverage = menu.coverage.map { c -> covered[c.memberId].takeIf { c.date == FAKE_MENU_TODAY } ?: c },
                meals = menu.meals.map { m ->
                    if (m.date == FAKE_MENU_TODAY && m.meal == Meal.Lunch) return@map plateMeal(m.date, m.meal, FAKE_PLATE, named, PLATE_SERVINGS)
                    m.copy(flexibleIngredients = m.flexibleIngredients.map { i -> i.copy(members = i.members.map { it.copy(adjusted = false) }) })
                },
            )
        )
    }

    /** The day Marina's target is met: the calories and every macro (prototype Cardapio, `semanaAtendida`). */
    fun withTargetMet() = apply {
        val weekStart = MenuRules.mondayOf(FAKE_MENU_TODAY)
        val menu = menus.getValue(weekStart)
        val met = Coverage("marina", FAKE_MENU_TODAY, 101.0, 95.0, 98.0, 104.0)
        menus = menus + (weekStart to menu.copy(coverage = menu.coverage.map { if (it.memberId == met.memberId && it.date == met.date) met else it }))
    }

    /** When set, every call fails with it (load error states). */
    var failWith: MfpError? = null
}

class FakeMenuGateway(val state: FakeMenuState = FakeMenuState()) : MenuGateway {
    private val today = FAKE_MENU_TODAY
    private fun isPast(weekStart: LocalDate) = weekStart.plusDays(6).isBefore(today.minusDays(1))

    private class Refused(val error: MfpError) : Exception()

    private fun refuse(code: String): Nothing = throw Refused(
        when (code) {
            "adult-required" -> MfpError.Forbidden(code)
            "menu-not-found", "meal-not-found", "recipe-not-found", "shopping-item-not-found" -> MfpError.NotFound(code)
            "menu-exists", "already-approved" -> MfpError.Conflict(code)
            else -> MfpError.Validation(code = code)
        },
    )

    private inline fun <T> call(block: () -> T): MfpResult<T> {
        state.failWith?.let { return MfpResult.Failure(it) }
        return try {
            MfpResult.Success(block())
        } catch (e: Refused) {
            MfpResult.Failure(e.error)
        }
    }

    private fun self() = if (state.persona == FakeMenuPersona.Dependent) "lia" else "guilherme"

    private fun adult() {
        if (state.persona == FakeMenuPersona.Dependent) refuse("adult-required")
    }

    private fun find(menuId: String): WeeklyMenu {
        val menu = state.menus.values.firstOrNull { it.menuId == menuId } ?: refuse("menu-not-found")
        if (isPast(menu.weekStart)) refuse("past-week")
        return menu
    }

    private fun save(menu: WeeklyMenu, meals: List<MenuMeal> = menu.meals) {
        state.dismissedWarnings = state.dismissedWarnings - menu.weekStart
        state.menus = state.menus + (menu.weekStart to menu.copy(meals = meals.sortedWith(compareBy<MenuMeal> { it.date }.thenBy { it.meal.ordinal })))
    }

    private fun same(a: MenuMeal, b: Slot) = a.date == b.date && a.meal == b.meal

    override suspend fun getContext() = call<MenuContext?> {
        MenuContext(FAMILY, self(), state.persona != FakeMenuPersona.Dependent, FAKE_MENU_MEMBERS)
    }

    override suspend fun getWeeklyMenu(familyId: String, weekStart: LocalDate) = call {
        val monday = MenuRules.mondayOf(weekStart)
        val dismissed = state.dismissedWarnings[monday]?.get(self()).orEmpty()
        val menu = state.menus[monday]?.let { m -> m.copy(warnings = m.warnings - dismissed, dayTotals = totalsOf(m.meals)) }
        if (menu == null || state.persona != FakeMenuPersona.Dependent) menu else menu.copy(coverage = emptyList(), dayTotals = menu.dayTotals.filter { it.memberId == self() }, warnings = menu.warnings.filterNot { it.startsWith("coverage:") || (it.startsWith("targets-changed:") && it != "targets-changed:lia") })
    }

    override suspend fun generateMenu(familyId: String, weekStart: LocalDate, replaceExisting: Boolean, includeLateSnack: Boolean, choices: List<MenuChoice>?) = call {
        adult()
        if (isPast(weekStart)) refuse("past-week")
        if (state.recipes.isEmpty()) refuse("no-recipes")
        if (state.menus[weekStart] != null && !replaceExisting) refuse("menu-exists")
        val (meals, warnings) = if (choices != null) planned(weekStart, choices, includeLateSnack) else planWeek(state.recipes, MenuRules.weekDays(weekStart), includeLateSnack)
        val low = if (choices != null) emptyList() else listOf(1L to 82, 3L to 85, 5L to 88).map { (d, p) -> "coverage:marina:${weekStart.plusDays(d)}:protein:$p" }
        val menu = WeeklyMenu("cardapio-gerado-${++state.seq}", weekStart, MenuStatus.Draft, includeLateSnack, meals, coverageOf(weekStart), warnings + low)
        save(menu)
        menu.warnings
    }

    private fun slots(lateSnack: Boolean) = Meal.entries.filter { it != Meal.LateSnack || lateSnack }
    private fun known(id: String?) = state.recipes.firstOrNull { it.recipeId == id }

    /** What the search finds: also what nobody marked for the menu. */
    private val searchable get() = state.recipes + FAKE_PLATE_FOODS
    private fun goneOf(c: MenuChoice) = c.ids.filter { id -> searchable.none { it.recipeId == id } }
    private fun mealFrom(date: LocalDate, c: MenuChoice?): MenuMeal? = when {
        c == null || !c.isPlanned -> null
        c.items.isNotEmpty() -> plateMeal(date, c.meal, c.items, searchable, if (c.items.size == FAKE_PLATE.size) PLATE_SERVINGS else listOf(1.0, 1.0, 1.0))
        else -> searchable.firstOrNull { it.recipeId == c.recipeId }?.let { dishMeal(date, c.meal, it) }
    }

    /** The menu of the step by step: what was chosen, day by day, and a warning for each meal left open. */
    private fun planned(weekStart: LocalDate, choices: List<MenuChoice>, lateSnack: Boolean): Pair<List<MenuMeal>, List<String>> {
        val days = MenuRules.weekDays(weekStart).filter { it >= today }
        val slots = slots(lateSnack)
        fun chosen(date: LocalDate, meal: Meal) = choices.firstOrNull { it.date == date && it.meal == meal }
        val meals = days.flatMap { d -> fitDay(slots.mapNotNull { m -> mealFrom(d, chosen(d, m)) }, slots).first }
        return meals to days.flatMap { d -> slots.filter { chosen(d, it) == null }.map { "empty-meal:$d:${it.wire}" } }
    }

    override suspend fun previewDay(familyId: String, input: PreviewDay) = call {
        adult()
        val slots = slots(input.includeLateSnack)
        val usable = input.choices.mapNotNull { c ->
            val gone = goneOf(c)
            if (gone.isEmpty()) c else if (c.items.isEmpty()) null else c.without { it.itemId in gone }
        }
        val chosenToday = usable.filter { it.date == input.date && it.meal in slots }.sortedBy { it.meal }
        val (meals, coverage) = fitDay(chosenToday.mapNotNull { mealFrom(input.date, it) }, chosenToday.map { it.meal })
        fun fits(meal: Meal) = state.recipes.filter { r -> conflictsOf(r).isEmpty() && (meal in r.meals || (meal == Meal.LateSnack && Meal.AfternoonSnack in r.meals)) }
        val completed = usable.toMutableList()
        if (input.complete) {
            for (d in MenuRules.weekDays(MenuRules.mondayOf(input.date)).filter { it >= input.date }) {
                for (meal in slots.filter { m -> completed.none { it.date == d && it.meal == m } }) {
                    fits(meal).minByOrNull { r -> completed.count { r.recipeId in it.ids } }?.let { completed += MenuChoice(d, meal, it.recipeId) }
                }
            }
        }
        DayPreview(
            input.date,
            meals.map { m -> m.copy(warnings = m.picked.flatMap { i -> conflictsOf(searchable.first { it.recipeId == i.itemId }) }.distinct()) },
            coverage,
            input.suggestFor?.let { meal -> fits(meal).sortedBy { r -> usable.any { r.recipeId in it.ids } }.take(3) }.orEmpty().map { Suggestion(it.recipeId, it.name, Macros(it.kcal, it.protein, it.carbs, it.fat)) },
            if (input.complete) completed else emptyList(),
            input.choices.mapNotNull { c -> goneOf(c).takeIf { it.isNotEmpty() }?.let { gone -> Unavailable(Slot(c.date, c.meal), gone.takeIf { c.items.isNotEmpty() }) } },
        )
    }

    private fun setByHand(meal: MenuMeal?) = meal?.items.orEmpty().flatMap { i -> i.members.filter { it.manual }.map { ItemChange(it.memberId, i.itemId, it.quantity) } }
    private fun kcalOf(meal: MenuMeal, memberId: String) = Adjust.valuesOf(meal, Adjust.portionOf(meal, memberId)).kcal
    private fun toServing(value: Double) = (Math.round(value * 4) / 4.0).coerceIn(MenuRules.SERVING_MIN, MenuRules.SERVING_MAX)

    /** The meal after CMD-UpdateMenuMeal, or as its preview shows it; null leaves it empty. */
    private fun changed(current: MenuMeal?, change: MealChange): MenuMeal? {
        val (slot, recipeId, items, byHand) = change
        if (recipeId == null && items.isEmpty() && byHand.isEmpty && change.recalculate.isEmpty()) return if (current == null) refuse("meal-not-found") else null
        if (items.size > MenuRules.MEAL_ITEMS_MAX) refuse("meal-full")
        if (recipeId != null && known(recipeId) == null || items.any { i -> searchable.none { it.recipeId == i.itemId } }) refuse("recipe-not-found")
        val plate = if (items.isEmpty()) null else plateMeal(slot.date, slot.meal, items, searchable)
        val base = plate ?: if (recipeId != null) dishMeal(slot.date, slot.meal, known(recipeId)!!) else current ?: refuse("recipe-required")
        val servings = FAKE_MENU_MEMBERS.map { m ->
            val back = m.memberId in change.recalculate
            val had = current?.servings?.firstOrNull { it.memberId == m.memberId }
            byHand.servings.firstOrNull { it.memberId == m.memberId }?.let { MenuServing(m.memberId, it.servings, manual = true) }
                ?: had?.takeIf { it.manual && !back }
                ?: had?.takeIf { recipeId == null && !back }
                ?: MenuServing(m.memberId, 1.0)
        }
        // What an adult set of an item stays, unless its plate was set again.
        val quantities = byHand.items + setByHand(current).filter { a -> a.memberId !in change.recalculate && byHand.servings.none { it.memberId == a.memberId } }
        // RN-ALI-CARDAPIO-009: with other items, the rest of the plate makes up for what was set by hand.
        val reworked = plate != null && current != null && Adjust.reworks(current, items)
        val again = servings.map { s ->
            val fixed = quantities.filter { it.memberId == s.memberId }
            if (!reworked || s.manual || s.memberId !in FAKE_MENU_TARGETS || fixed.isEmpty()) return@map s
            val (set, rest) = plate!!.items.partition { i -> fixed.any { it.itemId == i.itemId } }
            val restKcal = rest.sumOf { it.valuesInPlate().kcal }
            if (restKcal == 0.0) return@map s
            val left = kcalOf(served(plate.copy(servings = servings)), s.memberId) - kcalOf(served(plate.copy(servings = servings, items = set), fixed), s.memberId)
            s.copy(servings = toServing(left / restKcal))
        }
        val next = served(base.copy(servings = again), quantities)
        if (!state.flexible && state.persona != FakeMenuPersona.Planning) return next
        fun kept(manual: Boolean) = (if (recipeId != null) emptyList() else current?.flexibleIngredients.orEmpty())
            .flatMap { i -> i.members.filter { it.adjusted && it.manual == manual && it.memberId !in change.recalculate }.map { AmountChange(it.memberId, i.foodId, it.amount) } }
        val calculated = ADJUSTED.filter { it.memberId in change.recalculate }
        return flexible(next, kept(manual = false) + calculated, byHand.amounts + kept(manual = true))
    }

    override suspend fun updateMeal(familyId: String, menuId: String, change: MealChange) = call {
        adult()
        val menu = find(menuId)
        val current = menu.meals.firstOrNull { same(it, change.slot) }
        save(menu, menu.meals.filter { it !== current } + listOfNotNull(changed(current, change)))
    }

    override suspend fun previewMeal(familyId: String, date: LocalDate, adjust: MealAdjust) = call {
        adult()
        val menu = state.menus[MenuRules.mondayOf(date)] ?: refuse("menu-not-found")
        val slot = Slot(date, adjust.meal)
        val before = menu.meals.firstOrNull { same(it, slot) }
        val after = changed(before, MealChange(slot, adjust.recipeId, adjust.items, adjust.byHand, adjust.recalculate)) ?: refuse("meal-not-found")
        // RN-ALI-CARDAPIO-009: one dish in the place of another keeps the calories each member with a target had.
        val had = before?.picked.orEmpty().map { it.itemId }
        val isSwap = if (adjust.items.isEmpty()) adjust.recipeId != null && adjust.recipeId !in had else adjust.items.size == had.size && adjust.items.count { it.itemId !in had } == 1
        val kept = if (before == null || !isSwap || after.flexibleIngredients.isNotEmpty()) after else served(
            after.copy(
                servings = after.servings.map { s -> if (s.manual || s.memberId !in state.withTargets) s else s.copy(servings = toServing(kcalOf(before, s.memberId) / after.perServing.kcal)) },
            ),
            setByHand(after),
        )
        AdjustedMeal(kept, totalsOf(menu.meals.filter { it.date == date && !same(it, slot) } + kept))
    }

    override suspend fun listDishes(familyId: String, date: LocalDate) = call {
        state.recipes.map { Dish(it.recipeId, isFood = false, it.name, it.meals, Macros(it.kcal, it.protein, it.carbs, it.fat), conflictsOf(it)) }
    }

    override suspend fun getTargets(familyId: String, memberId: String) = call { FAKE_MENU_TARGETS[memberId].takeIf { memberId in state.withTargets } }

    override suspend fun approveMenu(familyId: String, menuId: String) = call {
        adult()
        val menu = find(menuId)
        if (menu.status == MenuStatus.Approved) refuse("already-approved")
        save(menu.copy(status = MenuStatus.Approved))
    }

    override suspend fun dismissWarnings(familyId: String, menuId: String, warnings: List<String>) = call {
        val menu = find(menuId)
        val ofWeek = state.dismissedWarnings[menu.weekStart].orEmpty()
        state.dismissedWarnings = state.dismissedWarnings + (menu.weekStart to ofWeek + (self() to ofWeek[self()].orEmpty() + warnings))
    }

    override suspend fun clearDay(familyId: String, menuId: String, date: LocalDate) = call {
        adult()
        val menu = find(menuId)
        if (menu.meals.none { it.date == date }) refuse("day-already-empty")
        val coverage = menu.coverage.map { if (it.date != date) it else it.copy(kcal = 0.0, protein = it.protein?.let { 0.0 }, carbs = it.carbs?.let { 0.0 }, fat = it.fat?.let { 0.0 }) }
        save(menu.copy(warnings = menu.warnings.filterNot { date.toString() in it }, coverage = coverage), menu.meals.filter { it.date != date })
    }

    override suspend fun discardMenu(familyId: String, menuId: String) = call {
        adult()
        state.menus = state.menus - find(menuId).weekStart
        state.hadMenu = true
    }

    override suspend fun duplicateMeal(familyId: String, menuId: String, from: Slot, to: List<Slot>) = call {
        adult()
        val menu = find(menuId)
        val source = menu.meals.firstOrNull { same(it, from) } ?: refuse("meal-not-found")
        val meals = menu.meals.filterNot { m -> to.any { same(m, it) } } + to.map { source.copy(date = it.date, meal = it.meal, servings = source.servings.map { s -> s.copy() }) }
        save(menu, meals)
    }

    override suspend fun duplicateWeek(familyId: String, sourceWeekStart: LocalDate, targetWeekStart: LocalDate, replaceExisting: Boolean) = call {
        adult()
        if (isPast(targetWeekStart)) refuse("past-week")
        val source = state.menus[sourceWeekStart] ?: refuse("menu-not-found")
        if (state.menus[targetWeekStart] != null && !replaceExisting) refuse("menu-exists")
        val offset = ChronoUnit.DAYS.between(sourceWeekStart, targetWeekStart)
        save(
            WeeklyMenu(
                "cardapio-copia-${++state.seq}", targetWeekStart, MenuStatus.Draft, source.includeLateSnack,
                source.meals.map { it.copy(date = it.date.plusDays(offset)) }, coverageOf(targetWeekStart), emptyList(),
            ),
        )
    }

    override suspend fun listRecipes(familyId: String) = call { state.recipes.map { RecipeOption(it.recipeId, it.name, it.meals, it.kcal) } }

    override suspend fun getRecipe(familyId: String, recipeId: String) = call {
        val r = state.recipes.firstOrNull { it.recipeId == recipeId } ?: refuse("recipe-not-found")
        RecipeInfo(r.recipeId, r.name, r.meals, r.allergens, r.notForDiets, r.allergenSources)
    }

    override suspend fun getFood(familyId: String, foodId: String) = call {
        state.foods[foodId] ?: FAKE_PLATE_FOODS.firstOrNull { it.recipeId == foodId }?.let { RecipeInfo(it.recipeId, it.name, it.meals, it.allergens, it.notForDiets) } ?: refuse("food-not-found")
    }

    override suspend fun getRestrictions(familyId: String, memberId: String) = call<MemberRestrictions?> { FAKE_MENU_RESTRICTIONS[memberId] }

    /** RN-ALI-CARDAPIO-014, as the service reads it (servico-alimentacao, menu-queries.ts). */
    override suspend fun getSetupGuide(familyId: String) = call {
        val me = if (state.persona == FakeMenuPersona.Dependent) "lia" else "guilherme"
        val adults = FAKE_MENU_MEMBERS.filterNot { it.dependent }.map { it.memberId }
        val withTargets = adults.count { it in state.withTargets }
        fun recipeStep(kind: MenuGuideStep.Kind, meals: Set<Meal>, required: Int): MenuGuideStep {
            val count = state.recipes.count { r -> r.meals.any { it in meals } }
            return MenuGuideStep(kind, count >= required, count, required)
        }
        val steps = listOf(
            MenuGuideStep(MenuGuideStep.Kind.Targets, withTargets == adults.size, withTargets, adults.size, adults.firstOrNull { it !in state.withTargets }),
            recipeStep(MenuGuideStep.Kind.Breakfast, setOf(Meal.Breakfast), 2),
            recipeStep(MenuGuideStep.Kind.LunchDinner, setOf(Meal.Lunch, Meal.Dinner), 3),
            recipeStep(MenuGuideStep.Kind.Snack, setOf(Meal.AfternoonSnack, Meal.LateSnack), 2),
        )
        MenuGuide(me != "lia" && state.menus.isEmpty() && !state.hadMenu && me !in state.guideDismissed, steps)
    }

    override suspend fun dismissSetupGuide(familyId: String) = call {
        adult()
        state.guideDismissed = state.guideDismissed + "guilherme"
    }

    // The shopping list: any member with an account changes it (RN-ALI-COMPRAS-013).

    private fun shoppingItem(itemId: String) {
        if ((state.shopping.toBuy + state.shopping.checked).none { it.itemId == itemId }) refuse("shopping-item-not-found")
    }

    override suspend fun getShoppingList(familyId: String) = call { state.shopping }

    override suspend fun prepareShoppingList(familyId: String) = call { state.shopping = state.shopping.copy(ready = true) }

    override suspend fun addShoppingItems(familyId: String, texts: List<String>) = call {
        if (state.shopping.toBuy.size + texts.size > ShoppingList.MAX_TO_BUY) refuse("shopping-list-full")
        val items = texts.map { written("item-${++state.seq}", it) }
        state.shopping = state.shopping.withAdded(items)
        items.map { it.itemId }
    }

    override suspend fun updateShoppingItem(familyId: String, itemId: String, change: ShoppingChange) = call {
        shoppingItem(itemId)
        state.shopping = when (change) {
            is ShoppingChange.Text -> state.shopping.withText(itemId, change.text)
            is ShoppingChange.Place -> state.shopping.withMoved(itemId, change.beforeItemId)
        }
    }

    override suspend fun setShoppingItemsChecked(familyId: String, itemIds: List<String>, checked: Boolean) = call {
        itemIds.forEach(::shoppingItem)
        itemIds.forEach { state.shopping = state.shopping.withChecked(it, checked, "${today}T16:10:00Z") }
    }

    override suspend fun removeShoppingItem(familyId: String, itemId: String) = call {
        shoppingItem(itemId)
        state.shoppingBefore = state.shopping
        state.shopping = state.shopping.without(itemId)
    }

    override suspend fun clearCheckedShoppingItems(familyId: String) = call {
        val cleared = state.shopping.checked.map { it.itemId }
        state.shoppingBefore = state.shopping
        state.shopping = state.shopping.copy(checked = emptyList())
        cleared
    }

    override suspend fun restoreShoppingItems(familyId: String, itemIds: List<String>) = call {
        state.shopping = state.shoppingBefore ?: state.shopping
    }
}

/** The family's "Pão de queijo da vó", marked for breakfast and snacks (as the foods fake). */
val FAKE_MENU_FOOD = RecipeInfo("alimento-pao-de-queijo-da-vo", "Pão de queijo da vó", listOf(Meal.Breakfast, Meal.AfternoonSnack, Meal.LateSnack), listOf("milk", "egg"), listOf("vegan", "lactose-free"))
