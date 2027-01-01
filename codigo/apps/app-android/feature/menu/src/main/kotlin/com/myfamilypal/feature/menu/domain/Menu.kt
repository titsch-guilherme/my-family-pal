package com.myfamilypal.feature.menu.domain

import com.myfamilypal.core.common.typedNumber
import java.time.DayOfWeek
import java.time.LocalDate
import java.time.temporal.ChronoUnit
import kotlin.math.roundToInt

// The family's weekly menu as the screens see it (capability cardapio-semanal; QRY-GetWeeklyMenu and the menu
// commands). Pure: dates, the week's shape and the warning codes the service sends (DEC-104), as the web-app's
// menu `domain/menu.ts`.

enum class Meal(val wire: String) {
    Breakfast("breakfast"),
    Lunch("lunch"),
    AfternoonSnack("afternoon_snack"),
    Dinner("dinner"),
    LateSnack("late_snack");

    companion object {
        fun of(wire: String?): Meal? = entries.firstOrNull { it.wire == wire }
    }
}

data class Macros(val kcal: Double, val proteinG: Double, val carbsG: Double, val fatG: Double) {
    /** [other] times [factor] on top of this. */
    fun plus(other: Macros, factor: Double = 1.0) =
        Macros(kcal + other.kcal * factor, proteinG + other.proteinG * factor, carbsG + other.carbsG * factor, fatG + other.fatG * factor)

    companion object {
        val NONE = Macros(0.0, 0.0, 0.0, 0.0)
    }
}

/** The food's own measure the recipe uses ("fatia"), worth [baseAmount] g or mL. */
data class IngredientMeasure(val measureId: String, val measureName: String, val baseAmount: Double)

/** An ingredient of one serving of the dish, with what that amount is worth (RN-ALI-CARDAPIO-020). */
data class MenuIngredient(
    val foodId: String,
    val name: String,
    val liquid: Boolean,
    val measure: IngredientMeasure?,
    val flexible: Boolean,
    val amountPerServing: Double,
    val values: Macros,
)

/** A member's serving in a meal; [manual] when set by hand (RF-ALI-CARDAPIO-004 C02). */
data class MenuServing(val memberId: String, val servings: Double, val manual: Boolean = false)

data class MenuMeal(
    val date: LocalDate,
    val meal: Meal,
    val recipeId: String,
    val recipeName: String,
    val servings: List<MenuServing>,
    val perServing: Macros,
    /** A food the family marked for the meal instead of a recipe: [recipeId] is its id (RF-ALI-ALIMENTO-019). */
    val serving: FoodServing? = null,
    /** Empty when the recipe has none. */
    val flexibleIngredients: List<FlexibleIngredient> = emptyList(),
    /** Empty for a simple food and in the menus made before the list existed. */
    val ingredients: List<MenuIngredient> = emptyList(),
    /** The foods and recipes of a meal made in the search. With them, [servings] and [perServing] are of the whole plate. */
    val items: List<MenuItem> = emptyList(),
    /** Only in the preview of a day: `allergen:<x>` or `diet:<y>` of who eats. */
    val warnings: List<String> = emptyList(),
) {
    val isFood get() = serving != null

    /** The meal as items: one of a single dish, for a meal from the app's choice or from before the items. */
    val picked: List<PickedItem>
        get() = if (items.isEmpty()) listOf(PickedItem(isFood, recipeId, serving?.measureId, serving?.quantity ?: 1.0, recipeName)) else items.map { PickedItem(it.isFood, it.itemId, it.serving?.measureId, it.quantity, it.name) }
}

/**
 * An item as someone picked it in the search: [quantity] of its measure (servings, of a recipe) is one serving of the plate
 * (RN-ALI-CARDAPIO-026). [name] is only for this device; the service has its own.
 */
data class PickedItem(val isFood: Boolean, val itemId: String, val measureId: String?, val quantity: Double, val name: String = "") {
    fun sameAs(other: PickedItem) = itemId == other.itemId && measureId == other.measureId && quantity == other.quantity
}

/** An item of a meal, with what each member eats of it, in its measure. */
data class MenuItem(
    val isFood: Boolean,
    val itemId: String,
    val name: String,
    val quantity: Double,
    /** Only of a food: the picked quantity and its measure. */
    val serving: FoodServing?,
    /** Of the picked quantity of a food, or of one serving of a recipe. */
    val perServing: Macros,
    val members: List<ItemAmount>,
    val flexibleIngredients: List<FlexibleIngredient> = emptyList(),
    val ingredients: List<MenuIngredient> = emptyList(),
    val warnings: List<String> = emptyList(),
)

data class ItemAmount(val memberId: String, val quantity: Double, val manual: Boolean = false)

/** A flexible ingredient of the recipe in this meal: what each member eats of it, in g or mL (RN-ALI-CARDAPIO-017, -018). */
data class FlexibleIngredient(
    val foodId: String,
    val name: String,
    val liquid: Boolean,
    /** What the recipe gives per serving. */
    val amountPerServing: Double,
    val members: List<FlexibleAmount>,
    val totalAmount: Double,
    val measure: IngredientMeasure? = null,
)

/** What a member eats of an ingredient: [adjusted] when it is not what the recipe gives for their servings, [manual] when set by hand. */
data class FlexibleAmount(val memberId: String, val amount: Double, val adjusted: Boolean, val manual: Boolean)

/** One serving of a food of the menu: its default measure when it entered the menu ("1 xícara", "100 g"). */
data class FoodServing(val quantity: Double, val measureId: String, val measureName: String, val baseAmount: Double, val liquid: Boolean)

/** % of the day's target a member's planned day covers; macros absent when the target has no grams for them. */
data class Coverage(val memberId: String, val date: LocalDate, val kcal: Double, val protein: Double? = null, val carbs: Double? = null, val fat: Double? = null) {
    /**
     * Whether the target has calories: with only some of the macros there are none to cover (RN-ALI-MACRO-002) and the
     * service sends 0, which is not "0% da meta" (DIV-1309).
     */
    val hasKcalTarget get() = kcal > 0 || listOf(protein, carbs, fat).let { m -> m.all { it == null } || m.none { it == null } }
}

/** What the menu gives a member in a day, with or without a target (RN-ALI-CARDAPIO-020). */
data class DayTotal(val memberId: String, val date: LocalDate, val values: Macros)

/** The member's daily target; what it does not have is null (RN-ALI-MACRO-002). */
data class MacroTargets(val kcal: Double? = null, val proteinG: Double? = null, val carbsG: Double? = null, val fatG: Double? = null)

enum class MenuStatus { Draft, Approved }

data class WeeklyMenu(
    val menuId: String,
    val weekStart: LocalDate,
    val status: MenuStatus,
    val includeLateSnack: Boolean = false,
    val meals: List<MenuMeal> = emptyList(),
    val coverage: List<Coverage> = emptyList(),
    val warnings: List<String> = emptyList(),
    val dayTotals: List<DayTotal> = emptyList(),
)

data class Member(val memberId: String, val displayName: String, val dependent: Boolean)

/** Adults generate, adjust and approve; dependents only view (RN-ALI-CARDAPIO-013). [members] in the family's order. */
data class MenuContext(val familyId: String, val memberId: String, val canEdit: Boolean, val members: List<Member>)

/** A family recipe, for how many there are to generate from. */
data class RecipeOption(val recipeId: String, val name: String, val meals: List<Meal>, val kcal: Double)

/** What the family can put in a meal, a recipe or a food marked for the menu (RN-ALI-CARDAPIO-021). */
data class Dish(
    val recipeId: String,
    val isFood: Boolean,
    val name: String,
    val meals: List<Meal>,
    val perServing: Macros,
    /** Restrictions of who eats: `allergen:<x>` or `diet:<y>` (RN-ALI-RESTRICAO-004). */
    val warnings: List<String> = emptyList(),
) {
    /** A snack also serves the late one. */
    fun serves(meal: Meal) = meal in meals || (meal == Meal.LateSnack && Meal.AfternoonSnack in meals)
}

/** What the adjust screen needs of the recipe in the meal (RN-ALI-RESTRICAO-006). */
data class RecipeInfo(
    val recipeId: String,
    val name: String,
    val meals: List<Meal>,
    val allergens: List<String>,
    val notForDiets: List<String>,
    /** Ingredient names by allergen, for "Contém leite (creme de leite)". */
    val allergenSources: Map<String, List<String>> = emptyMap(),
)

data class MemberRestrictions(val memberId: String, val diet: String?, val restrictions: List<String>, val excludedAllergens: List<String>)

/**
 * The restrictions that could be read, and the members whose could not: who is missing is not known to have none
 * (RN-ALI-RESTRICAO-006). Without the list of members nobody was read, and there is no one to name.
 */
data class TableRestrictions(val read: List<MemberRestrictions>, val unread: List<Member>, val everyone: Boolean)

data class Slot(val date: LocalDate, val meal: Meal)

data class ServingChange(val memberId: String, val servings: Double)

/** What a member eats of an item, set by hand; 0 is none of it (RN-ALI-CARDAPIO-026 e). */
data class ItemChange(val memberId: String, val itemId: String, val quantity: Double)

/** A flexible ingredient set by hand for a member, in g or mL (RN-ALI-CARDAPIO-018); [itemId] is its recipe, in a meal with items. */
data class AmountChange(val memberId: String, val foodId: String, val amount: Double, val itemId: String? = null)

/** Where a week stands from today: past weeks are read-only (RN-ALI-CARDAPIO-011). */
enum class WeekPosition { Earlier, Past, Current, Next, Later }

/** Warning codes of the service (DEC-104), parsed. */
sealed interface MenuWarning {
    data object NoTargets : MenuWarning

    /** The member's target changed after the draft was planned (RN-ALI-MACRO-009). */
    data class TargetChanged(val memberId: String) : MenuWarning
    data class NoRecipes(val meal: Meal) : MenuWarning

    /** A meal the step by step left without a choice (RN-ALI-CARDAPIO-022). */
    data class EmptyMeal(val date: LocalDate, val meal: Meal) : MenuWarning
    data object RepeatedRecipes : MenuWarning
    data class Restrictions(val codes: List<String>) : MenuWarning
    data class Low(val memberId: String, val date: LocalDate, val macro: String, val percent: Double) : MenuWarning
}

object MenuRules {
    /** RN-ALI-CARDAPIO-026: items in a meal. */
    const val MEAL_ITEMS_MAX = 10

    /** The same food in the same measure adds up; in another one, the service adds them up (RN-ALI-CARDAPIO-026 a). */
    fun withItems(items: List<PickedItem>, more: List<PickedItem>): List<PickedItem> = more.fold(items) { all, item ->
        val at = all.indexOfFirst { it.itemId == item.itemId && it.measureId == item.measureId }
        if (at < 0) all + item else all.mapIndexed { n, i -> if (n == at) i.copy(quantity = Math.round((i.quantity + item.quantity) * 100) / 100.0) else i }
    }

    /** A serving of a recipe alone is that recipe, as the app's own choice is; anything else is a meal with items. */
    fun recipeOf(items: List<PickedItem>): String? = items.singleOrNull()?.takeIf { !it.isFood && it.quantity == 1.0 }?.itemId

    /** Monday of the week of a date (RN-ALI-CARDAPIO-001: Monday to Sunday). */
    fun mondayOf(date: LocalDate): LocalDate = date.minusDays((date.dayOfWeek.value - DayOfWeek.MONDAY.value).toLong())

    fun weekDays(weekStart: LocalDate): List<LocalDate> = (0L..6L).map { weekStart.plusDays(it) }

    fun weekPosition(weekStart: LocalDate, today: LocalDate): WeekPosition {
        val diff = ChronoUnit.DAYS.between(mondayOf(today), weekStart) / 7
        return when {
            diff == 0L -> WeekPosition.Current
            diff == 1L -> WeekPosition.Next
            diff == -1L -> WeekPosition.Past
            diff > 1L -> WeekPosition.Later
            else -> WeekPosition.Earlier
        }
    }

    fun isPastWeek(weekStart: LocalDate, today: LocalDate) = weekStart.plusDays(6).isBefore(today)

    /** Meals of the menu's day plan (RN-ALI-CARDAPIO-003). */
    fun plannedMeals(menu: WeeklyMenu?): List<Meal> =
        Meal.entries.filter { it != Meal.LateSnack || menu?.includeLateSnack == true || menu?.meals?.any { m -> m.meal == Meal.LateSnack } == true }

    fun mealsOf(menu: WeeklyMenu?, date: LocalDate): List<MenuMeal> = menu?.meals.orEmpty().filter { it.date == date }.sortedBy { it.meal.ordinal }

    fun servingOf(meal: MenuMeal, memberId: String): Double = meal.servings.firstOrNull { it.memberId == memberId }?.servings ?: 1.0

    fun parseWarning(code: String): MenuWarning? = when {
        code == "no-targets" -> MenuWarning.NoTargets
        code.startsWith("targets-changed:") -> code.removePrefix("targets-changed:").takeIf { it.isNotEmpty() }?.let { MenuWarning.TargetChanged(it) }
        code == "repeated-recipes" -> MenuWarning.RepeatedRecipes
        code.startsWith("no-recipes:") -> Meal.of(code.removePrefix("no-recipes:"))?.let { MenuWarning.NoRecipes(it) }
        code.startsWith("empty-meal:") -> {
            val (date, meal) = code.removePrefix("empty-meal:").split(':', limit = 2).let { it[0] to it.getOrNull(1) }
            val day = runCatching { LocalDate.parse(date) }.getOrNull()
            if (day == null) null else Meal.of(meal)?.let { MenuWarning.EmptyMeal(day, it) }
        }
        code.startsWith("restrictions:") -> MenuWarning.Restrictions(code.removePrefix("restrictions:").split(',').filter { it.isNotEmpty() })
        code.startsWith("coverage:") -> {
            val parts = code.split(':')
            val date = parts.getOrNull(2)?.let { runCatching { LocalDate.parse(it) }.getOrNull() }
            val percent = parts.getOrNull(4)?.toDoubleOrNull()
            val macro = parts.getOrNull(3)
            if (parts.size == 5 && parts[1].isNotEmpty() && date != null && percent != null && macro in listOf("kcal", "protein", "carbs", "fat")) {
                MenuWarning.Low(parts[1], date, macro!!, percent)
            } else {
                null
            }
        }
        else -> null
    }

    /** RN-ALI-CARDAPIO-005: a macro is met between 90% and 110%. */
    fun isMet(percent: Double) = percent in 90.0..110.0

    /** The day's target is met when the calories and every macro of the member's target are (DEC-1954); a target without calories has none to meet. */
    fun isTargetMet(c: Coverage) = listOfNotNull(c.kcal.takeIf { c.hasKcalTarget }, c.protein, c.carbs, c.fat).all(::isMet)

    /** Servings move in steps of 0.25 between 0.5 and 3 (RN-ALI-CARDAPIO-004). */
    const val SERVING_MIN = 0.5
    const val SERVING_MAX = 3.0

    fun parseServing(text: String): Double? {
        val n = typedNumber(text).toDoubleOrNull() ?: return null
        if (n < SERVING_MIN || n > SERVING_MAX || (n * 4).roundToInt() / 4.0 != n) return null
        return n
    }

    /** An amount typed by hand has no limit of its own, only what the service stores (RN-ALI-CARDAPIO-018). */
    const val AMOUNT_MAX = 10_000.0

    /** The quantity of an item of the meal has another limit in the contract (RN-ALI-CARDAPIO-026). */
    const val ITEM_QUANTITY_MAX = 9_999.0
    private val AMOUNT = Regex("""\d+([.,]\d*)?|[.,]\d+""")

    fun parseAmount(text: String): Double? {
        val n = typedNumber(text).takeIf(AMOUNT::matches)?.toDouble() ?: return null
        return if (n <= AMOUNT_MAX) Math.round(n * 100) / 100.0 else null
    }

    /** "Contém leite: atenção à intolerância à lactose de Guilherme", per member (RN-ALI-RESTRICAO-006). */
    data class AllergenConflict(val allergen: String, val sources: List<String>, val restriction: String?, val memberId: String)

    fun allergenConflicts(info: RecipeInfo, restrictions: List<MemberRestrictions>, restrictionOf: (allergen: String, restrictions: List<String>) -> String?): List<AllergenConflict> =
        restrictions.flatMap { r -> info.allergens.filter { it in r.excludedAllergens }.map { a -> AllergenConflict(a, info.allergenSources[a].orEmpty(), restrictionOf(a, r.restrictions), r.memberId) } }
}

/** A step of the menu's first-use guide (QRY-GetMenuSetupGuide, RN-ALI-CARDAPIO-014), in the guide's order. */
data class MenuGuideStep(
    val step: Kind,
    val done: Boolean,
    /** Adults with a target (targets) or eligible recipes of the meal. */
    val count: Int,
    val required: Int,
    /** targets: the first adult without a target, which the action opens. */
    val memberId: String? = null,
) {
    enum class Kind(val wire: String) {
        Targets("targets"), Breakfast("breakfast"), LunchDinner("lunch_dinner"), Snack("snack");

        companion object { fun of(wire: String) = entries.firstOrNull { it.wire == wire } }
    }
}

/** Shown to an adult while the family never generated nor duplicated a menu and the member did not dismiss it. */
data class MenuGuide(val visible: Boolean, val steps: List<MenuGuideStep>)
