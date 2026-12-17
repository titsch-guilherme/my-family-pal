package com.myfamilypal.feature.workouts.adapters.inbound

import androidx.compose.foundation.gestures.detectDragGesturesAfterLongPress
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInParent
import androidx.compose.ui.zIndex

/**
 * Order of a list changed by dragging (RF-SAU-TREINO-010 C07, -012 C01): by the handle at once, or by the row after a
 * long press. The item follows the finger and, when released, goes to the place of the item under its centre.
 */
internal class DragOrder {
    private val places = mutableMapOf<Int, Pair<Float, Int>>()
    private var dragging by mutableStateOf<Int?>(null)
    private var offset by mutableFloatStateOf(0f)

    fun place(index: Int, top: Float, height: Int) { places[index] = top to height }

    fun start(index: Int) { dragging = index; offset = 0f }
    fun by(delta: Float) { offset += delta }
    fun cancel() { dragging = null; offset = 0f }

    /** Ends the drag and returns where the item goes, or null when it stays. */
    fun drop(count: Int): Int? {
        val from = dragging
        val place = from?.let(places::get)
        val centre = place?.let { (top, height) -> top + offset + height / 2f }
        cancel()
        if (from == null || centre == null) return null
        val to = (0 until count).filter { it in places }.lastOrNull { places.getValue(it).first <= centre } ?: 0
        return to.takeIf { it != from }
    }

    fun isDragging(index: Int) = dragging == index
    fun offsetOf(index: Int) = if (dragging == index) offset else 0f
}

@Composable
internal fun rememberDragOrder(): DragOrder = remember { DragOrder() }

/** A row of the list: says where it is, follows the finger and starts the drag after a long press. */
internal fun Modifier.dragItem(order: DragOrder, index: Int, count: Int, onMove: (from: Int, to: Int) -> Unit): Modifier = composed {
    val move by rememberUpdatedState(onMove)
    val size by rememberUpdatedState(count)
    this
        .zIndex(if (order.isDragging(index)) 1f else 0f)
        .onGloballyPositioned { order.place(index, it.positionInParent().y, it.size.height) }
        .graphicsLayer { translationY = order.offsetOf(index) }
        .pointerInput(order, index) {
            detectDragGesturesAfterLongPress(
                onDragStart = { order.start(index) },
                onDragEnd = { order.drop(size)?.let { move(index, it) } },
                onDragCancel = order::cancel,
            ) { change, drag -> change.consume(); order.by(drag.y) }
        }
}

/** The six dots: the drag starts as soon as the finger moves. */
internal fun Modifier.dragHandle(order: DragOrder, index: Int, count: Int, onMove: (from: Int, to: Int) -> Unit): Modifier = composed {
    val move by rememberUpdatedState(onMove)
    val size by rememberUpdatedState(count)
    pointerInput(order, index) {
        detectVerticalDragGestures(
            onDragStart = { order.start(index) },
            onDragEnd = { order.drop(size)?.let { move(index, it) } },
            onDragCancel = order::cancel,
        ) { change, drag -> change.consume(); order.by(drag) }
    }
}
