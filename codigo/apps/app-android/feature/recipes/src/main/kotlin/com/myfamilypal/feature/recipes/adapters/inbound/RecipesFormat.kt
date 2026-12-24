package com.myfamilypal.feature.recipes.adapters.inbound

import android.content.res.Resources
import com.myfamilypal.core.common.nutrition.NutritionNames
import com.myfamilypal.core.common.nutrition.nameOf
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitConversion
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.feature.recipes.R
import com.myfamilypal.feature.recipes.domain.FoodDetail
import com.myfamilypal.feature.recipes.domain.Meal
import com.myfamilypal.feature.recipes.domain.MealGroup
import com.myfamilypal.feature.recipes.domain.Measure
import com.myfamilypal.feature.recipes.domain.RecipeIngredient
import com.myfamilypal.feature.recipes.domain.RecipeRules
import java.math.RoundingMode
import java.text.NumberFormat
import java.time.LocalDate
import java.time.format.TextStyle
import java.util.Locale
import kotlin.math.abs

// Numbers, units and reference names of the recipe screens in the device language (RNF-I18N-001), as the web-app's
// recipes `format.ts`.

internal object RecipesFormat {
    private fun locale() = Locale.getDefault()
    private fun pt() = locale().language == "pt"

    fun num(value: Double, digits: Int = 1): String = NumberFormat.getNumberInstance(locale()).apply {
        maximumFractionDigits = digits
        minimumFractionDigits = 0
        roundingMode = RoundingMode.HALF_UP // as the web-app and the service; Java's default goes to the even neighbor
    }.format(value)

    fun kcal(value: Double) = num(value, 0)
    fun grams(value: Double): String = num(value, if (abs(value) < 1 && value != 0.0) 1 else 0)
    fun percent(value: Int): String = NumberFormat.getPercentInstance(locale()).format(value / 100.0)
    fun lower(text: String) = text.lowercase(locale())
    fun unit(liquid: Boolean) = if (liquid) "mL" else "g"

    // Food amounts in the unit of the preferences (RN-ALI-ALIMENTO-011, RN-IDF-MEMBRO-018/-019), as the foods feature:
    // the service keeps grams and millilitres; the screen converts on the way out and on the way in.

    fun us(): Boolean = UnitsInUse.current.food == UnitChoice.Food.Us

    private fun shownUnit(liquid: Boolean) = if (liquid) UnitConversion.Shown.FlOz else UnitConversion.Shown.Oz

    /** "g", "mL", "oz" or "fl oz". */
    fun foodUnit(liquid: Boolean) = if (!us()) unit(liquid) else if (liquid) "fl oz" else "oz"

    /** A food amount kept in g or mL, as shown: "185 g", or "6,5 oz" in US (one decimal, DEC-647). */
    fun foodAmount(si: Double, liquid: Boolean, digits: Int = 1): String =
        if (us()) "${num(UnitConversion.shown(si, shownUnit(liquid)), 1)} ${foodUnit(liquid)}" else "${num(si, digits)} ${unit(liquid)}"

    /** `gram` and `milliliter`: the measures that are a plain amount, with whether it is a volume; else null. */
    fun plainMeasureLiquid(measureId: String?): Boolean? = when (measureId) {
        "gram" -> false
        "milliliter" -> true
        else -> null
    }

    /** The quantity of a measure as typed: in oz or fl oz for the plain measures in US, else as kept. */
    fun typedQuantity(stored: Double, measureId: String?): Double {
        val liquid = plainMeasureLiquid(measureId) ?: return stored
        return if (us()) UnitConversion.shown(stored, shownUnit(liquid)) else stored
    }

    /** The quantity typed for a measure, as kept: back to g or mL for the plain measures. */
    fun storedQuantity(typed: Double, measureId: String?): Double {
        val liquid = plainMeasureLiquid(measureId) ?: return typed
        return if (us()) UnitConversion.toSi(typed, shownUnit(liquid)) else typed
    }

    fun allergenName(id: String) = NutritionNames.allergens.nameOf(id, locale())
    fun restrictionName(id: String) = NutritionNames.restrictions.firstOrNull { it.id == id }?.name(locale()) ?: id
    fun nutrientName(id: String) = NutritionNames.nutrients.firstOrNull { it.id == id }?.name(locale()) ?: id
    fun nutrientUnit(id: String) = NutritionNames.nutrients.firstOrNull { it.id == id }?.unit ?: "g"
    fun nutrientParent(id: String): String? = NutritionNames.nutrients.firstOrNull { it.id == id }?.parent
    val nutrientOrder: List<String> get() = NutritionNames.nutrients.map { it.id }

    /** The restriction of the member that excludes the allergen ("intolerância à lactose"). */
    fun restrictionFor(allergen: String, restrictions: List<String>) =
        restrictions.firstOrNull { id -> NutritionNames.restrictions.firstOrNull { it.id == id }?.allergens?.contains(allergen) == true }

    fun groupName(res: Resources, group: MealGroup) = when (group) {
        MealGroup.Breakfast -> res.getString(R.string.nutrition_breakfast)
        MealGroup.LunchAndDinner -> res.getString(R.string.recipes_lunch_and_dinner)
        MealGroup.Snacks -> res.getString(R.string.recipes_snacks)
    }

    /** Names joined as a sentence ("Almoço e jantar e Lanches" in the web's Intl.ListFormat style). */
    fun joinNames(names: List<String>): String {
        val and = if (pt()) " e " else " and "
        return when (names.size) {
            0 -> ""
            1 -> names[0]
            else -> names.dropLast(1).joinToString(", ") + and + names.last()
        }
    }

    fun mealsText(res: Resources, meals: List<Meal>) = joinNames(RecipeRules.groupsOfMeals(meals).map { groupName(res, it) })

    /** "40 min", "3 h", "1 h 30 min". */
    fun prepText(res: Resources, minutes: Int): String {
        if (minutes < 60) return res.getString(R.string.recipes_minutes, minutes.toString())
        val h = minutes / 60
        val m = minutes % 60
        return if (m == 0) res.getString(R.string.recipes_hours, h.toString()) else res.getString(R.string.recipes_hours_minutes, h.toString(), m.toString())
    }

    private fun plural(name: String): String = when {
        !pt() -> if (name.endsWith("s")) name else "${name}s"
        Regex("[aeiouáéíóú]$", RegexOption.IGNORE_CASE).containsMatchIn(name) -> "${name}s"
        Regex("[rsz]$", RegexOption.IGNORE_CASE).containsMatchIn(name) -> "${name}es"
        else -> name
    }

    /** Name of a measure in a line: "g", "mL", "xícara", "colheres de sopa"; universal ones by their catalog name. */
    fun measureLabel(measureName: String?, quantity: Double): String {
        if (measureName.isNullOrEmpty()) return ""
        val universal = NutritionNames.universalMeasures.firstOrNull { it.id == measureName }
        plainMeasureLiquid(universal?.id)?.let { return foodUnit(it) }
        val kind = NutritionNames.measureKinds.firstOrNull { it.id == measureName }
        val name = universal?.let { lower(it.name(locale())) } ?: kind?.let { lower(it.name(locale())) } ?: measureName
        if (quantity < 2) return name
        // "colher de sopa" -> "colheres de sopa": the first word takes the plural.
        val words = name.split(' ')
        return (listOf(plural(words.first())) + words.drop(1)).joinToString(" ")
    }

    /** "500 g", "1 xícara · 185 g". */
    fun ingredientMeta(i: RecipeIngredient): String {
        plainMeasureLiquid(i.measureName)?.let { return foodAmount(i.quantity, it, 2) }
        val main = "${num(i.quantity, 2)} ${measureLabel(i.measureName, i.quantity)}".trim()
        if (i.baseAmount == null) return main
        return "$main · ${foodAmount(i.baseAmount, i.liquid)}"
    }

    /** "mililitros", "xícara (240 mL)", "garrafa (200 mL)". */
    fun measureOption(res: Resources, m: Measure, liquid: Boolean): String {
        val universal = NutritionNames.universalMeasures.firstOrNull { it.id == m.measureId }
        if (m.measureId == "gram" || m.measureId == "milliliter") {
            // "onças" or "onças fluidas" in US: what is typed is in oz or fl oz.
            if (us()) return res.getString(if (m.measureId == "milliliter") R.string.nutrition_fluid_ounces else R.string.nutrition_ounces)
            return lower(universal!!.name(locale()))
        }
        val name = universal?.let { lower(it.name(locale())) } ?: m.name ?: lower(NutritionNames.measureKinds.nameOf(m.kind, locale()))
        return "$name (${foodAmount(m.baseAmount, liquid, 2)})"
    }

    /** Measures of a food for an ingredient: grams or milliliters, its own, then the other universal ones (RF-ALI-RECEITA-008 C02). */
    fun ingredientMeasures(food: FoodDetail): List<Measure> {
        val universal = NutritionNames.universalMeasures.filter { it.volume == food.liquid }.map { Measure(it.id, "custom", it.id, it.baseAmount) }
        val base = universal.filter { it.measureId == "gram" || it.measureId == "milliliter" }
        return base + food.measures + universal.filter { it !in base }
    }


    private fun longMonth(date: LocalDate) = date.month.getDisplayName(TextStyle.FULL, locale())

    /** "7 a 13 de dezembro", or "30 de novembro a 6 de dezembro", as the menu's sentences; several weeks joined as a list. */
    fun weeksText(res: Resources, weekStarts: List<String>): String = joinNames(
        weekStarts.mapNotNull { runCatching { LocalDate.parse(it) }.getOrNull() }.map { start ->
            val end = start.plusDays(6)
            if (start.month == end.month) res.getString(R.string.menu_range_same_month, start.dayOfMonth.toString(), end.dayOfMonth.toString(), longMonth(end))
            else res.getString(R.string.menu_range_two_months, start.dayOfMonth.toString(), longMonth(start), end.dayOfMonth.toString(), longMonth(end))
        },
    )
}
