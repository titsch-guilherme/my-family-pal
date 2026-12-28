package com.myfamilypal.feature.foods.adapters.inbound

import android.content.res.Resources
import com.myfamilypal.core.designsystem.components.MfpMealLogIngredient
import com.myfamilypal.core.designsystem.components.MfpMealLogIngredients
import com.myfamilypal.core.navigation.FoodUnits
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.DiaryEntry
import com.myfamilypal.feature.foods.domain.Dish
import com.myfamilypal.feature.foods.domain.DishIngredient
import com.myfamilypal.feature.foods.domain.FoodRules
import com.myfamilypal.feature.foods.domain.IngredientMeasure
import com.myfamilypal.feature.foods.domain.Measure
import java.text.NumberFormat
import java.util.Locale

/** The most the service keeps of one ingredient, in g or mL (CMD-LogFood). */
private const val MAX_AMOUNT = 10_000.0

/**
 * The amount of an ingredient, kept in g or mL, as the screens show and read it: whole grams, one decimal in a pinch
 * ("1,5 g") and in ounces, or the food's own measure when the recipe uses one ("2 fatias").
 */
internal class IngredientFormat(private val res: Resources, private val liquid: Boolean, private val measure: IngredientMeasure?) {
    constructor(res: Resources, i: DishIngredient) : this(res, i.liquid, i.measure)

    private fun inMeasure(value: Double, m: IngredientMeasure) = FoodRules.round2(value / m.baseAmount)

    /** Only the number, as the field shows it: without the thousands separator, which it would read back as a decimal. */
    fun number(value: Double): String {
        val digits = if (measure != null) 2 else if (FoodUnits.us || value < 10) 1 else 0
        val shown = if (measure != null) inMeasure(value, measure) else FoodUnits.shown(value, liquid)
        return NumberFormat.getNumberInstance(Locale.getDefault()).apply {
            maximumFractionDigits = digits
            isGroupingUsed = false
            roundingMode = java.math.RoundingMode.HALF_UP
        }.format(shown)
    }

    /** Only the unit: "g", "fatias". */
    fun unit(value: Double): String = if (measure != null) DiaryFormat.measureLabel(res, measure.measureName, inMeasure(value, measure)) else FoodUnits.label(res, liquid)

    /** "80 g", "1,6 oz", "2 fatias". */
    fun text(value: Double): String = "${number(value)} ${unit(value)}"

    /** Spoken with the field: "gramas", "fatias". */
    val unitName: String
        get() = if (measure != null) {
            DiaryFormat.measureLabel(res, measure.measureName, 2.0)
        } else {
            (if (liquid) "milliliter" else "gram").let { DiaryFormat.measureOption(res, Measure(it, "custom", it, 1.0), liquid) }
        }

    /** What was typed, in g or mL; null when it cannot be read. */
    fun parse(text: String): Double? = FoodRules.parseDecimal(text)
        ?.takeUnless { it.isNaN() }
        ?.let { FoodRules.round2(if (measure != null) it * measure.baseAmount else FoodUnits.stored(it, liquid)) }
        ?.takeIf { it <= MAX_AMOUNT }
}

/** The ingredients under a dish of the diary (RF-ALI-DIARIO-018); null in an entry from before the list and in a simple food. */
internal fun DiaryFormat.entryIngredients(res: Resources, entry: DiaryEntry): MfpMealLogIngredients? {
    val (list, shown) = Dish.listed(entry.ingredients ?: return null)
    val more = list.size - shown
    return MfpMealLogIngredients(
        label = res.getString(R.string.recipes_ingredients),
        items = list.map { i -> MfpMealLogIngredient(i.name, IngredientFormat(res, i).text(i.amount), res.getString(R.string.menu_kcal_amount, kcal(i.values.kcal))) },
        shown = shown,
        more = if (more == 1) res.getString(R.string.diary_more_ingredient) else res.getString(R.string.diary_more_ingredients, more.toString()),
        less = res.getString(R.string.menu_fewer_warnings),
    )
}
