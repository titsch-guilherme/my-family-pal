package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.dp

/** How far the finger travels sideways for the swipe to count; less than this is a hesitation, and nothing changes. */
private val SWIPE_DISTANCE = 64.dp

/**
 * Swiping the screen sideways goes to the next or to the previous period, as the arrows of its header do (DEC-526):
 * from right to left, [onNext]; from left to right, [onPrevious]. It goes on the whole screen, over the vertical scroll,
 * which keeps its own gesture; a child that scrolls sideways keeps its own too. The arrows stay: a screen reader and a
 * keyboard have no swipe.
 */
@Composable
fun Modifier.mfpSwipePeriod(onPrevious: () -> Unit, onNext: () -> Unit): Modifier {
    val previous by rememberUpdatedState(onPrevious)
    val next by rememberUpdatedState(onNext)
    return pointerInput(Unit) {
        var travelled = 0f
        detectHorizontalDragGestures(
            onDragStart = { travelled = 0f },
            onDragEnd = {
                when {
                    travelled <= -SWIPE_DISTANCE.toPx() -> next()
                    travelled >= SWIPE_DISTANCE.toPx() -> previous()
                }
            },
        ) { change, amount ->
            change.consume()
            travelled += amount
        }
    }
}
