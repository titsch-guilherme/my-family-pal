package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.dp

private val SWIPE_MIN = 60.dp

/**
 * Swiping right to left goes to the next page (the next day, the next week) and left to right to the previous one, as
 * the arrows (DEC-526, only in the apps: the web keeps the arrows). A vertical scroll does not, and a row that scrolls
 * sideways (the members' chips) keeps its own drag, because it consumes it first.
 */
@Composable
fun Modifier.mfpSwipePages(onPrevious: () -> Unit, onNext: () -> Unit, enabled: Boolean = true): Modifier {
    if (!enabled) return this
    val previous by rememberUpdatedState(onPrevious)
    val next by rememberUpdatedState(onNext)
    return pointerInput(Unit) {
        var moved = 0f
        detectHorizontalDragGestures(
            onDragStart = { moved = 0f },
            onDragEnd = { if (moved <= -SWIPE_MIN.toPx()) next() else if (moved >= SWIPE_MIN.toPx()) previous() },
        ) { _, dx -> moved += dx }
    }
}
