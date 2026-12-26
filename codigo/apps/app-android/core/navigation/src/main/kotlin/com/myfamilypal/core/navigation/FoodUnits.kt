package com.myfamilypal.core.navigation

/**
 * Unit of the food amounts on the screens (RN-ALI-ALIMENTO-011, DIV-336), as the web's `food-units.ts`: the preference
 * of whoever uses the app, else the default of the app language (RN-IDF-MEMBRO-018). The service keeps grams and
 * milliliters; the screen converts on the way out and on the way in. Nutrients (g, mg, kcal) keep their units. The names
 * of the units come from the texts of each feature.
 */
object FoodUnits {
    val us: Boolean get() = UnitsInUse.current.food == UnitChoice.Food.Us

    private fun ounces(liquid: Boolean) = if (liquid) UnitConversion.Shown.FlOz else UnitConversion.Shown.Oz

    /** A food amount kept in g or mL, as the screen shows it (one decimal in oz and fl oz, DEC-647). */
    fun shown(value: Double, liquid: Boolean): Double = if (us) UnitConversion.shown(value, ounces(liquid)) else value

    /** A food amount typed on the screen, as kept in g or mL. */
    fun stored(typed: Double, liquid: Boolean): Double = if (us) UnitConversion.toSi(typed, ounces(liquid)) else typed

    /** Whether the measure is a plain amount, in the unit of the preferences: grams, or milliliters. */
    fun plain(measureId: String?) = measureId == "gram" || measureId == "milliliter"

    /** The quantity of a measure as typed on the screen: in oz or fl oz for the plain measures in US, else as kept. */
    fun typedQuantity(stored: Double, measureId: String?): Double = if (plain(measureId)) shown(stored, measureId == "milliliter") else stored

    /** The quantity typed for a measure, as kept: back to g or mL for the plain measures. */
    fun storedQuantity(typed: Double, measureId: String?): Double = if (plain(measureId)) stored(typed, measureId == "milliliter") else typed
}
