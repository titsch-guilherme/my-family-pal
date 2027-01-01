package com.myfamilypal.feature.foods.adapters.inbound

import com.myfamilypal.core.common.nutrition.NutritionNames
import com.myfamilypal.core.common.nutrition.nameOf
import com.myfamilypal.core.navigation.FoodUnits
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.Measure
import com.myfamilypal.feature.foods.domain.MenuMealGroup
import com.myfamilypal.feature.foods.R
import android.content.res.Resources
import java.math.RoundingMode
import java.text.NumberFormat
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlin.math.abs

// Numbers, units and reference names of the food screens in the device language (RNF-I18N-001), as the web-app's
// `format.ts`.

internal object FoodsFormat {
    private fun locale() = Locale.getDefault()

    /** "Café da manhã", "Almoço e jantar", "Lanches": the groups of the recipes (RN-ALI-ALIMENTO-021). */
    fun menuGroupName(res: Resources, group: MenuMealGroup): String = res.getString(
        when (group) {
            MenuMealGroup.Breakfast -> R.string.nutrition_breakfast
            MenuMealGroup.LunchAndDinner -> R.string.recipes_lunch_and_dinner
            MenuMealGroup.Snacks -> R.string.recipes_snacks
        },
    )

    /** Up to [digits] decimals, no trailing zeros ("2,5", "28", "0,3"). */
    fun num(value: Double, digits: Int = 1): String = NumberFormat.getNumberInstance(locale()).apply {
        maximumFractionDigits = digits
        minimumFractionDigits = 0
        roundingMode = RoundingMode.HALF_UP // as the web-app and the service; Java's default goes to the even neighbor
    }.format(value)

    /**
     * A quantity inside its field: as [num], without the thousands separator, which `DiaryFormat.parseQuantity` would read
     * back as a decimal ("1.250" as 1,25).
     */
    fun fieldQuantity(value: Double): String = NumberFormat.getNumberInstance(locale()).apply {
        maximumFractionDigits = 2
        minimumFractionDigits = 0
        isGroupingUsed = false
        roundingMode = RoundingMode.HALF_UP
    }.format(value)

    /** Grams on a list or legend: whole grams from 1 g, one decimal below ("25 g", "0,3 g"). */
    fun grams(value: Double): String = num(value, if (abs(value) < 1 && value != 0.0) 1 else 0)

    fun percent(value: Int): String = NumberFormat.getPercentInstance(locale()).format(value / 100.0)

    fun unit(liquid: Boolean) = if (liquid) "mL" else "g"

    /** A food amount in the unit of the preferences: "250 g", or "8,8 oz" in US (RN-ALI-ALIMENTO-011, DIV-336). */
    fun amount(res: Resources, value: Double, liquid: Boolean) = "${num(FoodUnits.shown(value, liquid), 2)} ${FoodUnits.label(res, liquid)}"

    /** The basis of the nutrient values, always 100 g or 100 mL: the nutrients keep the unit of the label. */
    fun basis(liquid: Boolean) = "${num(100.0, 0)} ${unit(liquid)}"

    fun categoryName(id: String?) = NutritionNames.categories.nameOf(id, locale())
    fun allergenName(id: String) = NutritionNames.allergens.nameOf(id, locale())
    fun dietName(id: String) = NutritionNames.diets.nameOf(id, locale())
    /** "fatia", "porção". The kind a food gets by default is "porção", as in the screens, and not the "Porção padrão" of the catalog (DIV-2224). */
    fun measureKindName(res: Resources, id: String) =
        if (id == "serving") res.getString(R.string.nutrition_serving) else lower(NutritionNames.measureKinds.nameOf(id, locale()))
    fun nutrientName(id: String) = NutritionNames.nutrients.firstOrNull { it.id == id }?.name(locale()) ?: id
    fun nutrientUnit(id: String) = NutritionNames.nutrients.firstOrNull { it.id == id }?.unit ?: "g"
    fun nutrientParent(id: String): String? = NutritionNames.nutrients.firstOrNull { it.id == id }?.parent

    fun lower(text: String) = text.lowercase(locale())

    /** A food in the middle of a sentence: "creme de leite". Only the first letter, the only one that may not be of a name. */
    fun lowerFirst(name: String) = name.replaceFirstChar { it.lowercase(locale()) }

    /** "unidade", "copo": the measure's own name, else the kind's name in lower case. */
    fun measureName(res: Resources, m: Measure) = m.name ?: measureKindName(res, m.kind)

    /** Kinds the list shows by name ("1 porção"); other default measures come already named. */
    private val KINDS = setOf("serving", "unit", "slice", "piece", "small", "medium", "large")

    fun defaultMeasureName(res: Resources, value: String) = if (value in KINDS) measureKindName(res, value) else value

    /** "12 nov" style short date of an instant (`createdAt`, `changedAt`), on the user's calendar (DIV-1172). */
    fun shortDate(iso: String, zone: ZoneId = ZoneId.systemDefault()): String = runCatching {
        // Day and month only, as the web's Intl parts ("3 nov"; prototype Alimentos `detalheFamilia`).
        val pattern = if (locale().language == "pt") "d MMM" else "MMM d"
        DateTimeFormatter.ofPattern(pattern, locale()).format(Instant.parse(iso).atZone(zone)).replace(".", "")
    }.getOrDefault(iso)

    /** Names joined as a sentence ("leite e ovo"; "milk and egg"). */
    fun joinNames(names: List<String>): String {
        val and = if (locale().language == "pt") " e " else " and "
        return when (names.size) {
            0 -> ""
            1 -> names[0]
            else -> names.dropLast(1).joinToString(", ") + and + names.last()
        }
    }

    /** The items of a meal of the menu by name: up to three, or two and how many are left (RN-ALI-CARDAPIO-026 d). */
    fun plateName(res: Resources, names: List<String>): String {
        val inside = names.mapIndexed { i, name -> if (i > 0 && locale().language == "pt" && !ACRONYM.containsMatchIn(name)) lowerFirst(name) else name }
        return if (inside.size > 3) res.getString(R.string.menu_plate_more, inside[0], inside[1], (inside.size - 2).toString()) else joinNames(inside)
    }

    /** "BCAA em pó" keeps its capitals in the middle of a sentence. */
    private val ACRONYM = Regex("^\\p{Lu}{2}")

    fun scaleKcal(food: FoodDetail, base: Double) = num(food.per100.kcal * base / 100, 0)

}
