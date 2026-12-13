package com.myfamilypal.core.designsystem.theme

import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.sp
import kotlin.math.roundToInt

/**
 * Line height snapped to the nearest whole pixel. Android rounds each line up to a whole pixel (18.2 sp at 2x is
 * 36.4 px, drawn as 37), so a column of small text drifts below the prototype, which keeps fractional lines.
 * Rounding to the nearest pixel first keeps the drift under half a pixel per line.
 */
@Composable
fun mfpLineHeight(value: Float): TextUnit = with(LocalDensity.current) {
    val px = (value.sp.toPx()).roundToInt().coerceAtLeast(1)
    px.toSp()
}
