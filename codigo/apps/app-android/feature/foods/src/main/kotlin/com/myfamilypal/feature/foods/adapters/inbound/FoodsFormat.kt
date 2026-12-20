package com.myfamilypal.feature.foods.adapters.inbound

import com.myfamilypal.core.common.nutrition.NutritionNames
import com.myfamilypal.core.common.nutrition.nameOf
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.Measure
import java.text.NumberFormat
import java.time.Instant
import java.time.ZoneOffset
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlin.math.abs

// Numbers, units and reference names of the food screens in the device language (RNF-I18N-001), as the web-app's
// `format.ts`.

internal object FoodsFormat {
    private fun locale() = Locale.getDefault()

    /** Up to [digits] decimals, no trailing zeros ("2,5", "28", "0,3"). */
    fun num(value: Double, digits: Int = 1): String = NumberFormat.getNumberInstance(locale()).apply {
        maximumFractionDigits = digits
        minimumFractionDigits = 0
        // Half up, as the web's Intl.NumberFormat and the prototype ("P 0,5 g" shows "P 1 g"), not Java's half-even.
        roundingMode = java.math.RoundingMode.HALF_UP
    }.format(value)

    /** Grams on a list or legend: whole grams from 1 g, one decimal below ("25 g", "0,3 g"). */
    fun grams(value: Double): String = num(value, if (abs(value) < 1 && value != 0.0) 1 else 0)

    fun percent(value: Int): String = NumberFormat.getPercentInstance(locale()).format(value / 100.0)

    fun unit(liquid: Boolean) = if (liquid) "mL" else "g"

    fun amount(value: Double, unit: String) = "${num(value, 2)} $unit"

    fun categoryName(id: String?) = NutritionNames.categories.nameOf(id, locale())
    fun allergenName(id: String) = NutritionNames.allergens.nameOf(id, locale())
    fun dietName(id: String) = NutritionNames.diets.nameOf(id, locale())
    fun measureKindName(id: String) = NutritionNames.measureKinds.nameOf(id, locale())
    fun nutrientName(id: String) = NutritionNames.nutrients.firstOrNull { it.id == id }?.name(locale()) ?: id
    fun nutrientUnit(id: String) = NutritionNames.nutrients.firstOrNull { it.id == id }?.unit ?: "g"
    fun nutrientParent(id: String): String? = NutritionNames.nutrients.firstOrNull { it.id == id }?.parent

    fun lower(text: String) = text.lowercase(locale())

    /** "unidade", "copo": the measure's own name, else the kind's name in lower case. */
    fun measureName(m: Measure) = m.name ?: lower(measureKindName(m.kind))

    /** Kinds the list shows by name ("1 porção"); other default measures come already named. */
    private val KINDS = setOf("serving", "unit", "slice", "piece", "small", "medium", "large")

    fun defaultMeasureName(value: String) = if (value in KINDS) lower(measureKindName(value)) else value

    /** "12 nov" style short date of `createdAt`. */
    fun shortDate(iso: String): String = runCatching {
        // Day and month only, as the web's Intl parts ("3 nov"; prototype Alimentos `detalheFamilia`).
        val pattern = if (locale().language == "pt") "d MMM" else "MMM d"
        DateTimeFormatter.ofPattern(pattern, locale()).format(Instant.parse(iso).atZone(ZoneOffset.UTC)).replace(".", "")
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

    fun scaleKcal(food: FoodDetail, base: Double) = num(food.per100.kcal * base / 100, 0)

}
