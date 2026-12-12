package com.myfamilypal.feature.goals.adapters.inbound

import kotlin.math.ceil
import kotlin.math.floor

/**
 * Scale of the ProgressChart, as the prototypes draw it: with a target, 4 round labels from the top of the data (or the
 * target) down in a "nice" step; without a target, 1 unit of room above and below split in 4 labels; one point alone
 * sits in the middle of ±0.6 with 3 labels. Points are spread evenly by order, and 4 dates sit under the plot.
 */
internal object ChartScale {
    data class Scale(val min: Double, val max: Double, val labels: List<Double>)

    private val NICE = listOf(1.0, 2.0, 3.0, 5.0, 10.0, 20.0, 25.0, 50.0, 100.0, 200.0, 250.0, 500.0, 1000.0, 2000.0, 2500.0, 5000.0, 10000.0)

    fun scale(values: List<Double>, target: Double?): Scale {
        require(values.isNotEmpty())
        if (values.size == 1) {
            val v = values.first()
            return Scale(v - 0.6, v + 0.6, listOf(v + 0.6, v, v - 0.6))
        }
        return if (target != null) {
            val all = values + target
            val hi = ceil(all.max())
            val lo0 = floor(all.min())
            val step = NICE.firstOrNull { it >= (hi - lo0) / 3 } ?: ceil((hi - lo0) / 3)
            val lo = hi - 3 * step
            Scale(lo, hi, (0..3).map { hi - it * step })
        } else {
            val lo = floor(values.min() - 1)
            val hi = ceil(values.max() + 1)
            Scale(lo, hi, (0..3).map { hi - it * (hi - lo) / 3 })
        }
    }

    /** Position of each point across (0..1): evenly by order; a single point in the middle. */
    fun xs(count: Int): List<Float> = if (count == 1) listOf(0.5f) else (0 until count).map { it.toFloat() / (count - 1) }

    /** Indexes of the dates under the plot: every date up to 4 points; then 4 (0, ⌈n/3⌉, ⌈2n/3⌉, last, n = count − 1). */
    fun xLabelIndexes(count: Int): List<Int> = if (count <= 4) (0 until count).toList() else (0..3).map { ceil(it * (count - 1) / 3.0 - 1e-9).toInt() }
}
