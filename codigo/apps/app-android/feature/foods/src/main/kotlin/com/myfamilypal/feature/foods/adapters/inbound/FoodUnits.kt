package com.myfamilypal.feature.foods.adapters.inbound

import android.content.res.Resources
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import com.myfamilypal.core.navigation.FoodUnits
import com.myfamilypal.feature.foods.R

/** "g", "mL", "oz" or "fl oz". */
internal fun FoodUnits.label(res: Resources, liquid: Boolean): String =
    if (us) res.getString(if (liquid) R.string.nutrition_unit_fl_oz else R.string.nutrition_unit_oz) else FoodsFormat.unit(liquid)

/** The weight of a measure in a line, whole in g or mL, one decimal in oz or fl oz ("100 g", "3,5 oz"). */
internal fun FoodUnits.baseAmount(res: Resources, value: Double, liquid: Boolean) =
    "${FoodsFormat.num(shown(value, liquid), if (us) 1 else 0)} ${label(res, liquid)}"

/**
 * Calls [restart] when [units] change with a form open (the account's choice arrives after the screen): a number typed in
 * grams would become ounces. For the forms kept in a ViewModel; the others use the units as a key.
 */
@Composable
internal fun OnUnitsChange(units: Boolean, restart: () -> Unit) {
    var seen by rememberSaveable { mutableStateOf(units) }
    LaunchedEffect(units) {
        if (seen == units) return@LaunchedEffect
        seen = units
        restart()
    }
}
