package com.myfamilypal.feature.recipes.adapters.inbound

import android.content.res.Resources
import com.myfamilypal.core.common.nutrition.NutritionNames
import com.myfamilypal.core.common.nutrition.nameOf
import com.myfamilypal.core.navigation.FoodUnits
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

    /** A quantity as its field shows it: without the thousands separator, which the field reads back as a decimal ("1.250" as 1,25). */
    fun fieldQuantity(value: Double): String = NumberFormat.getNumberInstance(locale()).apply {
        maximumFractionDigits = 2
        roundingMode = RoundingMode.HALF_UP
        isGroupingUsed = false
    }.format(value)

    fun kcal(value: Double) = num(value, 0)
    fun grams(value: Double): String = num(value, if (abs(value) < 1 && value != 0.0) 1 else 0)
    fun percent(value: Int): String = NumberFormat.getPercentInstance(locale()).format(value / 100.0)
    fun lower(text: String) = text.lowercase(locale())

    /** "g", "mL", or "oz" and "fl oz" in the units of the preferences (RN-ALI-ALIMENTO-011). */
    fun unit(res: Resources, liquid: Boolean): String = when {
        FoodUnits.us -> res.getString(if (liquid) R.string.nutrition_unit_fl_oz else R.string.nutrition_unit_oz)
        liquid -> "mL"
        else -> "g"
    }

    /** A food amount kept in g or mL: "185 g", or "6,5 oz". */
    fun amount(res: Resources, value: Double, liquid: Boolean, digits: Int = 1) =
        "${num(FoodUnits.shown(value, liquid), if (FoodUnits.us) 1 else digits)} ${unit(res, liquid)}"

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

    /** Plural of a measure in the UI language ("fatia" → "fatias", "porção" → "porções"), as in the diary and the menu (DIV-2034). */
    private fun plural(name: String): String {
        val words = name.split(' ')
        val first = words.first()
        val second = words.getOrNull(1)
        return when {
            name.endsWith("s") -> name
            // Sizes and compound names stay as they are in English, but for the ones of the catalog.
            !pt() -> if (name in setOf("small", "medium", "large", "custom") || (second != null && name !in setOf("fluid ounce", "standard serving"))) name else "${name}s"
            // "colheres de sopa", "porções padrão": the first word takes the plural; in "onças fluidas" the adjective agrees.
            second == "de" || second == "padrão" -> (listOf(plural(first)) + words.drop(1)).joinToString(" ")
            second == "fluida" -> plural(first) + " fluidas"
            second != null -> name
            name.endsWith("ão") -> name.dropLast(2) + "ões"
            name.endsWith("r") || name.endsWith("z") -> "${name}es"
            name.endsWith("l") -> name.dropLast(1) + "is"
            else -> "${name}s"
        }
    }

    /**
     * A name the family made up takes the plural when it is a whole word ("3 escumadeiras", RF-ALI-DIARIO-006 C05); an
     * abbreviation ("un") or a phrase ("pote da vó") stays as written (DIV-2035).
     */
    private fun wholeWord(name: String) = Regex(if (pt()) "\\p{L}{3,}[aeiouáéíóúrzl]" else "\\p{L}{4,}", RegexOption.IGNORE_CASE).matches(name)

    /** Name of a measure in a line: "xícara", "colheres de sopa"; universal ones by their catalog name. */
    fun measureLabel(measureName: String?, quantity: Double): String {
        if (measureName.isNullOrEmpty()) return ""
        val universal = NutritionNames.universalMeasures.firstOrNull { it.id == measureName }
        val kind = NutritionNames.measureKinds.firstOrNull { it.id == measureName }
        val name = universal?.let { lower(it.name(locale())) } ?: kind?.let { lower(it.name(locale())) } ?: measureName
        // The language decides where the plural starts: 2 in pt-BR, anything but 1 in en-US (DIV-215).
        val one = if (pt()) quantity < 2 else quantity == 1.0
        val known = NutritionNames.universalMeasures.any { lower(it.name(locale())) == lower(name) } || NutritionNames.measureKinds.any { lower(it.name(locale())) == lower(name) }
        return if (one || !(known || wholeWord(name))) name else plural(name)
    }

    /** "500 g", "1 xícara · 185 g"; "17,6 oz" in the US units. */
    fun ingredientMeta(res: Resources, i: RecipeIngredient): String {
        if (FoodUnits.plain(i.measureName)) return amount(res, i.quantity, i.measureName == "milliliter", 2)
        val main = "${num(i.quantity, 2)} ${measureLabel(i.measureName, i.quantity)}".trim()
        return if (i.baseAmount == null) main else "$main · ${amount(res, i.baseAmount, i.liquid)}"
    }

    /** "mililitros", "xícara (240 mL)", "garrafa (200 mL)". */
    fun measureOption(res: Resources, m: Measure, liquid: Boolean): String {
        val universal = NutritionNames.universalMeasures.firstOrNull { it.id == m.measureId }
        if (FoodUnits.plain(m.measureId)) {
            return if (FoodUnits.us) res.getString(if (liquid) R.string.nutrition_fluid_ounces else R.string.nutrition_ounces) else lower(universal!!.name(locale()))
        }
        val name = universal?.let { lower(it.name(locale())) } ?: m.name ?: lower(NutritionNames.measureKinds.nameOf(m.kind, locale()))
        return "$name (${amount(res, m.baseAmount, liquid, 2)})"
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
