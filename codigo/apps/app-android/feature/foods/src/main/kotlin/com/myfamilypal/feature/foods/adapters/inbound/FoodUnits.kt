package com.myfamilypal.feature.foods.adapters.inbound

import android.content.res.Resources
import com.myfamilypal.core.navigation.FoodUnits
import com.myfamilypal.feature.foods.R

/** "g", "mL", "oz" or "fl oz". */
internal fun FoodUnits.label(res: Resources, liquid: Boolean): String =
    if (us) res.getString(if (liquid) R.string.nutrition_unit_fl_oz else R.string.nutrition_unit_oz) else FoodsFormat.unit(liquid)

/** The weight of a measure in a line, whole in g or mL, one decimal in oz or fl oz ("100 g", "3,5 oz"). */
internal fun FoodUnits.baseAmount(res: Resources, value: Double, liquid: Boolean) =
    "${FoodsFormat.num(shown(value, liquid), if (us) 1 else 0)} ${label(res, liquid)}"
