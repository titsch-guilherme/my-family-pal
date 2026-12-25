package com.myfamilypal.feature.foods.adapters.inbound

import androidx.compose.runtime.Composable
import androidx.compose.ui.res.stringResource
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitConversion
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.feature.foods.R

/**
 * Body weight in the unit of the preferences (RN-IDF-MEMBRO-018, -019): the service keeps kg, the screen converts on the
 * way out and on the way in, as the web-app's `food-units.ts`.
 */
internal object WeightFormat {
    private val pounds get() = UnitsInUse.current.bodyWeight == UnitChoice.Mass.Lb

    fun shown(kg: Double) = if (pounds) UnitConversion.shown(kg, UnitConversion.Shown.Lb) else kg
    fun stored(typed: Double) = if (pounds) UnitConversion.toSi(typed, UnitConversion.Shown.Lb) else typed

    /** "84", "81,4". */
    fun text(kg: Double, digits: Int = 1) = FoodsFormat.num(shown(kg), digits)

    @Composable
    fun unit() = stringResource(if (pounds) R.string.health_unit_lb else R.string.health_unit_kg)

    @Composable
    fun withUnit(kg: Double) = "${text(kg)} ${unit()}"
}
