package com.myfamilypal.feature.foods.adapters.inbound

import com.myfamilypal.core.common.nutrition.NutritionNames
import com.myfamilypal.core.common.nutrition.nameOf
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitConversion
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.Measure
import com.myfamilypal.feature.foods.domain.MenuMealGroup
import com.myfamilypal.feature.foods.R
import android.content.res.Resources
import java.math.RoundingMode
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

    /** Grams on a list or legend: whole grams from 1 g, one decimal below ("25 g", "0,3 g"). */
    fun grams(value: Double): String = num(value, if (abs(value) < 1 && value != 0.0) 1 else 0)

    fun percent(value: Int): String = NumberFormat.getPercentInstance(locale()).format(value / 100.0)

    fun unit(liquid: Boolean) = if (liquid) "mL" else "g"

    /** An amount with its unit; g and mL in the unit of the preferences: "250 g", or "8,8 oz" in US (RN-ALI-ALIMENTO-011). */
    fun amount(value: Double, unit: String) = if (unit == "g" || unit == "mL") foodAmount(value, unit == "mL") else "${num(value, 2)} $unit"

    /** The basis of the nutrient values, always 100 g or 100 mL: the nutrients keep the unit of the label. */
    fun basis(liquid: Boolean) = "${num(100.0, 0)} ${unit(liquid)}"

    // Food amounts in the unit of the preferences (RN-ALI-ALIMENTO-011, RN-IDF-MEMBRO-018/-019): the service keeps grams
    // and millilitres; the screen converts on the way out and on the way in, as the web's `food-units.ts`. Nutrients (g,
    // mg, kcal) and the values per 100 g or 100 mL keep their units.

    /** True when the account (or the app language) uses oz and fl oz. */
    fun us(): Boolean = UnitsInUse.current.food == UnitChoice.Food.Us

    private fun shownUnit(liquid: Boolean) = if (liquid) UnitConversion.Shown.FlOz else UnitConversion.Shown.Oz

    /** "g", "mL", "oz" or "fl oz" (the symbols of `nutrition.unitOz` and `nutrition.unitFlOz`). */
    fun foodUnit(liquid: Boolean) = if (!us()) unit(liquid) else if (liquid) "fl oz" else "oz"

    /** An amount kept in g or mL as the screen shows it: one decimal in oz and fl oz (DEC-647), two in g and mL. */
    fun shownFood(si: Double, liquid: Boolean): Double = if (us()) UnitConversion.shown(si, shownUnit(liquid)) else si

    /** An amount typed on the screen, as kept in g or mL. */
    fun storedFood(typed: Double, liquid: Boolean): Double = if (us()) UnitConversion.toSi(typed, shownUnit(liquid)) else typed

    /** The form with the label serving typed in oz or fl oz turned into g or mL, as the service keeps it. */
    fun storedServing(form: com.myfamilypal.feature.foods.domain.FoodForm): com.myfamilypal.feature.foods.domain.FoodForm {
        if (!us() || !form.perServing) return form
        val typed = com.myfamilypal.feature.foods.domain.FoodRules.parseDecimal(form.servingAmount)?.takeIf { !it.isNaN() && it > 0 } ?: return form
        return form.copy(servingAmount = storedFood(typed, form.liquid).toString())
    }

    /** "200 mL" or "6,8 fl oz". */
    fun foodAmount(si: Double, liquid: Boolean) = "${num(shownFood(si, liquid), 2)} ${foodUnit(liquid)}"

    /** The measures that are a plain amount: `gram` and `milliliter`; the liquid flag of the one given, else null. */
    fun plainMeasureLiquid(measureId: String?): Boolean? = when (measureId) {
        "gram" -> false
        "milliliter" -> true
        else -> null
    }

    /** The quantity of a measure as typed on the screen: in oz or fl oz for the plain measures in US, else as kept. */
    fun typedQuantity(stored: Double, measureId: String?) = plainMeasureLiquid(measureId)?.let { shownFood(stored, it) } ?: stored

    /** The quantity typed for a measure, as kept: back to g or mL for the plain measures. */
    fun storedQuantity(typed: Double, measureId: String?) = plainMeasureLiquid(measureId)?.let { storedFood(typed, it) } ?: typed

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

    /** "12 de nov." style short date of `createdAt`. */
    fun shortDate(iso: String): String = runCatching {
        val pattern = if (locale().language == "pt") "d 'de' MMM" else "MMM d"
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
