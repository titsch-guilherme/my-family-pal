package com.myfamilypal.core.designsystem.components

/** Columns of the widget grid by the width of its area, in dp, never by the window (RN-INI-PAINEL-001). */
internal fun widgetColumns(areaWidthDp: Float): Int = when {
    areaWidthDp < 600f -> 2
    areaWidthDp < 900f -> 4
    else -> 6
}

/** First cell of an item: [span] columns of row [row] from [column]. */
internal data class WidgetCell(val row: Int, val column: Int, val span: Int)

/**
 * Cells of each item, in reading order, as CSS `grid-auto-flow: row dense`: every item takes the first free place from the
 * top, so two squares or two circles sit side by side. A span larger than the grid takes the whole row.
 */
internal fun placeWidgets(spans: List<Int>, columns: Int): List<WidgetCell> {
    val taken = mutableListOf<BooleanArray>()
    return spans.map { wanted ->
        val span = wanted.coerceIn(1, columns)
        var row = 0
        var column = -1
        while (column < 0) {
            if (row == taken.size) taken += BooleanArray(columns)
            column = (0..columns - span).firstOrNull { from -> (from until from + span).none { taken[row][it] } } ?: -1
            if (column < 0) row++
        }
        for (i in column until column + span) taken[row][i] = true
        WidgetCell(row, column, span)
    }
}
