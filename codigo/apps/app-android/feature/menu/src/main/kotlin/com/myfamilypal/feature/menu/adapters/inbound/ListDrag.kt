package com.myfamilypal.feature.menu.adapters.inbound

import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInParent
import androidx.compose.ui.zIndex
import kotlin.math.sign

/**
 * Dragging a row of a list by its grip (RF-ALI-COMPRAS-006 C01): the row follows the finger and the others make room;
 * the new place is told once, on release. The rows do not change place in the layout while dragging. A tap on the grip
 * is not a drag: it opens the move actions (C02). As the web's `use-list-drag.ts`.
 */
internal class ListDrag {
    private class Slot(val top: Float, val height: Float) {
        val middle get() = top + height / 2
    }

    private data class Dragging(val id: String, val from: Int, val to: Int, val by: Float, val height: Float)

    private val rows = mutableMapOf<String, Slot>()

    /** The rows as they were when the drag started: they move on screen while it goes on. */
    private var start: List<Slot> = emptyList()
    private var drag by mutableStateOf<Dragging?>(null)
    var ids: List<String> = emptyList()
    var onMove: (id: String, beforeId: String?) -> Unit = { _, _ -> }

    fun placed(id: String, top: Float, height: Float) {
        rows[id] = Slot(top, height)
    }

    fun isLifted(id: String) = drag?.id == id

    fun start(id: String) {
        val from = ids.indexOf(id)
        start = ids.map { rows[it] ?: Slot(0f, 0f) }
        if (from >= 0) drag = Dragging(id, from, from, 0f, start[from].height)
    }

    fun move(delta: Float) {
        val d = drag ?: return
        val by = d.by + delta
        // A row is passed when the edge of the dragged one crosses its middle.
        val edge = start[d.from].middle + by + sign(by) * d.height / 2
        val to = if (by > 0) {
            d.from + start.withIndex().count { (i, s) -> i > d.from && s.middle < edge }
        } else {
            d.from - start.withIndex().count { (i, s) -> i < d.from && s.middle > edge }
        }
        drag = d.copy(by = by, to = to)
    }

    fun end() {
        val d = drag ?: return
        drag = null
        if (d.to != d.from) onMove(d.id, ids.getOrNull(if (d.to > d.from) d.to + 1 else d.to))
    }

    fun cancel() {
        drag = null
    }

    /** How far the row is drawn from its place, in px. */
    fun shift(id: String): Float {
        val d = drag ?: return 0f
        val index = ids.indexOf(id)
        return when {
            index == d.from -> d.by
            index in d.from + 1..d.to -> -d.height
            index in d.to until d.from -> d.height
            else -> 0f
        }
    }
}

/** The drag of a list whose rows are, in order, [ids]; [onMove] gets the row and the one it goes before (`null`: the end). */
@Composable
internal fun rememberListDrag(ids: List<String>, onMove: (id: String, beforeId: String?) -> Unit): ListDrag {
    val move by rememberUpdatedState(onMove)
    return remember { ListDrag().apply { this.onMove = { id, before -> move(id, before) } } }.also { it.ids = ids }
}

internal fun Modifier.dragRow(drag: ListDrag, id: String): Modifier = this
    .zIndex(if (drag.isLifted(id)) 1f else 0f)
    .onGloballyPositioned { drag.placed(id, it.positionInParent().y, it.size.height.toFloat()) }
    .graphicsLayer { translationY = drag.shift(id) }

internal fun Modifier.dragGrip(drag: ListDrag, id: String): Modifier = pointerInput(drag, id) {
    detectVerticalDragGestures(
        onDragStart = { drag.start(id) },
        onDragEnd = drag::end,
        onDragCancel = drag::cancel,
    ) { change, by ->
        change.consume()
        drag.move(by)
    }
}
