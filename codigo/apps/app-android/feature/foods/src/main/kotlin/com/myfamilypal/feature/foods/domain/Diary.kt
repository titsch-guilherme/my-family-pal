package com.myfamilypal.feature.foods.domain

import java.time.LocalDate
import java.time.LocalDateTime
import kotlin.math.roundToInt

// Food diary, macro targets and dietary restrictions of a member (codigo/contratos/nutrition: GetFoodDiary,
// ListRecentAndFavoriteItems, GetMemberMacroTargets, GetDietaryRestrictions and their commands). Pure, the same as the
// web-app's `domain/diary.ts` (RN-ALI-DIARIO-002, -003, -004).

enum class Meal(val wire: String) {
    Breakfast("breakfast"),
    Lunch("lunch"),
    AfternoonSnack("afternoon_snack"),
    Dinner("dinner"),
    LateSnack("late_snack"),
    ;

    companion object {
        fun of(wire: String?): Meal? = entries.firstOrNull { it.wire == wire }

        /**
         * Meal of the hour (RN-ALI-DIARIO-002 over the windows of RN-INI-RESUMO-003): breakfast 4:01–11:00, lunch
         * 11:01–14:00, afternoon snack 14:01–17:00, dinner 17:01–22:00, late-night snack 22:01–4:00. Another day opens on
         * breakfast.
         */
        fun ofHour(now: LocalDateTime, date: LocalDate): Meal {
            if (date != now.toLocalDate()) return Breakfast
            val minutes = now.hour * 60 + now.minute
            return when {
                minutes > 4 * 60 && minutes <= 11 * 60 -> Breakfast
                minutes > 11 * 60 && minutes <= 14 * 60 -> Lunch
                minutes > 14 * 60 && minutes <= 17 * 60 -> AfternoonSnack
                minutes > 17 * 60 && minutes <= 22 * 60 -> Dinner
                else -> LateSnack
            }
        }
    }
}

enum class EntryKind { Food, Recipe, Quick, Planned }

data class DiaryEntry(
    val entryId: String,
    val meal: Meal,
    val kind: EntryKind,
    val name: String,
    val values: Macros,
    val recordedBy: String,
    val recordedAt: String,
    val sourceId: String? = null,
    val quantity: Double? = null,
    val measureName: String? = null,
    val measureId: String? = null,
    val nutrients: Map<String, Double> = emptyMap(),
    /** `allergen:<id>` and `diet:<id>` for the member's restrictions today. */
    val warnings: List<String> = emptyList(),
    val baseAmount: Double? = null,
    val liquid: Boolean = false,
    /** Logged with "Comi o planejado", also when a food took the place of the planned recipe. */
    val fromMenu: Boolean = kind == EntryKind.Planned,
    /** Of a recipe or composite food (RN-ALI-DIARIO-021); null in the others and in entries from before the list. */
    val ingredients: List<DishIngredient>? = null,
)

data class PercentSplit(val carbs: Int, val protein: Int, val fat: Int)

enum class TargetsOrigin(val wire: String) { Manual("manual"), Suggested("suggested"), DefaultSplit("default_split") }

data class Targets(
    val kcal: Double?,
    val proteinG: Double?,
    val carbsG: Double?,
    val fatG: Double?,
    val percentMode: Boolean = false,
    val percent: PercentSplit? = null,
    val origin: TargetsOrigin? = null,
) {
    /** Calorie target that counts (RN-ALI-DIARIO-003): the informed one, or 4/4/9 when the three macros exist. */
    val effectiveKcal: Double?
        get() = kcal ?: if (proteinG == null || carbsG == null || fatG == null) null else 4 * proteinG + 4 * carbsG + 9 * fatG
}

enum class MealStatus { Below, Within, Above }

data class KcalRange(val minKcal: Double, val maxKcal: Double)

data class MealSummary(val meal: Meal, val totalKcal: Double, val range: KcalRange?, val status: MealStatus?)

/** Meal of the approved menu, with the member's portion (not an entry). */
/** What one serving of a food of the menu is: its default measure ("1 xícara", "100 g"; RF-ALI-ALIMENTO-019). */
data class FoodServing(val quantity: Double, val measureId: String, val measureName: String, val baseAmount: Double, val liquid: Boolean)

/** [serving] set: the menu planned a food the family marked for the meal, and [recipeId] is its id (RF-ALI-ALIMENTO-019). */
data class PlannedMeal(
    val meal: Meal,
    val recipeId: String,
    val recipeName: String,
    val portion: Double,
    val kcal: Double,
    val serving: FoodServing? = null,
    /** What the member has of each ingredient in the menu; null in a simple food and in the older menus. */
    val ingredients: List<DishIngredient>? = null,
    /** The foods and recipes of a meal with several (RN-ALI-CARDAPIO-026), each in its measure; empty in the others. */
    val items: List<PlannedItem> = emptyList(),
    /** Only in a line of [lines]: which item it is, with [portion] in the item's own measure. */
    val itemId: String? = null,
    val food: Boolean = serving != null,
) {
    /** Each thing the member has in the meal; an item with nothing for them is left out. */
    val lines: List<PlannedMeal>
        get() = if (items.isEmpty()) listOf(this) else items.filter { it.quantity > 0 }.map { i ->
            PlannedMeal(meal, i.itemId, i.name, i.quantity, i.kcal, i.serving?.let { it.copy(quantity = 1.0, baseAmount = it.baseAmount / it.quantity) }, i.ingredients, itemId = i.itemId, food = i.food)
        }
}

/** [quantity]: what the member has of it, in the measure of [serving], or servings of a recipe. */
data class PlannedItem(
    val itemId: String,
    val name: String,
    val food: Boolean,
    val quantity: Double,
    val kcal: Double,
    val serving: FoodServing? = null,
    val ingredients: List<DishIngredient>? = null,
)

/** What was eaten of one item of a planned meal: [quantity] null keeps the menu's, and [replacement] was eaten in its place. */
data class PlannedItemLog(val itemId: String, val quantity: Double? = null, val replacement: LogItem? = null, val ingredientAmounts: List<IngredientAmount> = emptyList())

data class FoodDiary(
    val date: LocalDate,
    val entries: List<DiaryEntry>,
    val totals: Macros,
    val targets: Targets?,
    val remainingKcal: Double?,
    val meals: List<MealSummary>,
    val nutrients: Map<String, Double> = emptyMap(),
    val partialNutrients: List<String> = emptyList(),
    val estimated: Boolean = false,
    val plannedMeals: List<PlannedMeal> = emptyList(),
)

enum class ItemKind(val wire: String) { Food("food"), Recipe("recipe") }

data class QuickItem(
    val itemKind: ItemKind,
    val itemId: String,
    val name: String,
    val values: Macros,
    val verified: Boolean = false,
    val lastQuantity: Double? = null,
    val lastMeasureId: String? = null,
    val measureName: String? = null,
    val baseAmount: Double? = null,
    val liquid: Boolean = false,
    val nutrients: Map<String, Double> = emptyMap(),
)

/** A family recipe in the diary search (QRY-SearchRecipes, QRY-GetRecipe): recorded by servings (RF-ALI-DIARIO-005). */
data class RecipeHit(
    val recipeId: String,
    val name: String,
    val perServing: Macros,
    val servings: Int? = null,
    val allergens: List<String> = emptyList(),
    val notForDiets: List<String> = emptyList(),
    /** Of the whole recipe; only when it is opened (QRY-GetRecipe). */
    val ingredients: List<FoodIngredient> = emptyList(),
    /** The meals it is for; none says nothing about them. */
    val meals: List<Meal> = emptyList(),
)

data class RecentAndFavorites(val recent: List<QuickItem>, val favorites: List<QuickItem>)

data class TargetsHistoryItem(val targets: Targets, val changedBy: String, val changedAt: String)

/** What a member with a target eats every day outside the menu's meals (RF-ALI-MACRO-013). */
data class DailyFood(
    val foodId: String,
    val name: String,
    val composite: Boolean,
    val measureId: String,
    val measureName: String,
    val quantity: Double,
    val baseAmount: Double,
    val liquid: Boolean,
    val values: Macros,
)

/** [totals]: what the menu takes off the target (RN-ALI-MACRO-017). */
data class DailyFoods(val totals: Macros, val items: List<DailyFood>)

/** Amount of a daily food, in one of the food's measures or a universal one. */
data class DailyAmount(val measureId: String, val quantity: Double)

data class MemberTargets(
    val targets: Targets?,
    /** RN-ALI-MACRO-016: the weight moved 2 kg or more since the suggested target was calculated. */
    val staleSuggestion: Boolean,
    val history: List<TargetsHistoryItem> = emptyList(),
    /** Null: no target, or no daily food. */
    val dailyFoods: DailyFoods? = null,
    /** Weight used by the suggested target in force and the latest weight record (RF-ALI-MACRO-012). */
    val suggestionWeightKg: Double? = null,
    val currentWeightKg: Double? = null,
    /** Target of the active weight goal, for the note of a suggested target ("a partir do objetivo"). */
    val weightGoalTargetKg: Double? = null,
)

data class DietaryRestrictions(val diet: String?, val restrictions: List<String>, val excludedAllergens: List<String>)

/** One item of CMD-LogFood. */
sealed interface LogItem {
    /** [ingredientAmounts]: the ingredients changed or taken out, for the whole portion; the others follow the recipe (RN-ALI-DIARIO-022). */
    data class Food(val foodId: String, val measureId: String? = null, val quantity: Double? = null, val ingredientAmounts: List<IngredientAmount> = emptyList()) : LogItem
    data class Recipe(val recipeId: String, val quantity: Double, val ingredientAmounts: List<IngredientAmount> = emptyList()) : LogItem
    data class Quick(val values: Macros, val name: String? = null) : LogItem
}

/** SetMemberMacroTargets `targets`: grams are stored; percent is only the editing mode (RN-ALI-MACRO-011). */
data class TargetsInput(
    val percentMode: Boolean,
    val kcal: Double?,
    val proteinG: Double?,
    val carbsG: Double?,
    val fatG: Double?,
    val percent: PercentSplit? = null,
    val origin: TargetsOrigin? = null,
)

data class LogResult(val entryIds: List<String>, val warnings: List<String> = emptyList())

object DiaryRules {
    /** Step of the suggested quantity: 5 g or mL, or a quarter of a measure (RN-ALI-DIARIO-020). */
    fun quantityStep(measureId: String?) = if (measureId == "gram" || measureId == "milliliter") 5.0 else 0.25

    /** The quantity of the new item closest to the calories of the one it replaces, at least one step (RN-ALI-DIARIO-020). */
    fun swapQuantity(previousKcal: Double, kcalPerUnit: Double, step: Double, fallback: Double): Double {
        if (previousKcal <= 0 || kcalPerUnit <= 0) return fallback
        return ((previousKcal / kcalPerUnit / step).roundToInt().coerceAtLeast(1) * step * 100).roundToInt() / 100.0
    }

    /** A planned recipe or food is logged with 0.25 to 3 servings, in steps of 0.25 (CMD-LogPlannedMeal). */
    fun validServings(q: Double?) = q != null && q in 0.25..3.0 && q * 4 == Math.floor(q * 4)

    /** Split of the "Manter peso" goal (catalogo-de-objetivos-nutricionais), used when the member has no weight goal. */
    val DEFAULT_SPLIT = PercentSplit(carbs = 50, protein = 20, fat = 30)

    /** Grams of each macro from calories and a % split (RN-ALI-MACRO-011): carbs and protein /4, fat /9. */
    fun gramsFromPercent(kcal: Double, p: PercentSplit): Triple<Int, Int, Int> = Triple(
        (kcal * p.carbs / 100 / 4).roundToInt(),
        (kcal * p.protein / 100 / 4).roundToInt(),
        (kcal * p.fat / 100 / 9).roundToInt(),
    )
}

/** What changes in an entry of quick calories, each value on its own (RN-ALI-DIARIO-023): null stays as it is. */
data class QuickChanges(
    val kcal: Double? = null,
    val proteinG: Double? = null,
    val carbsG: Double? = null,
    val fatG: Double? = null,
    /** Empty goes back to the default description. */
    val name: String? = null,
) {
    val hasValues get() = kcal != null || proteinG != null || carbsG != null || fatG != null
    val isEmpty get() = !hasValues && name == null
}
