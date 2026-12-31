package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.isImeVisible
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshots.Snapshot
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.layout
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.constrainHeight
import androidx.compose.ui.unit.dp

/**
 * RN-APP-TELA-002, the exception: the heights, in pixels, that say whether the top bar, the field being edited and the
 * main action fit together above the keyboard. One per app frame ([MfpNavigationSuite]) and one per sheet, which has
 * its own window.
 */
internal class MfpTypingRoom {
    private val topBars = mutableStateMapOf<Any, Int>()
    private val actions = mutableStateMapOf<Any, Int>()

    /** What the frame has above the keyboard. */
    var frame by mutableIntStateOf(0)

    /** The last field edited since the keyboard opened: between one field and the next there is none in focus. */
    var field by mutableStateOf<Int?>(null)

    /** The main action went to the end of the content. */
    var actionAtTheEnd by mutableStateOf(false)

    /** While one screen gives place to another there are two of each: the tallest counts. */
    val action: Int get() = actions.values.maxOrNull() ?: 0

    /** The top bar and the main action together. */
    val fixed: Int get() = (topBars.values.maxOrNull() ?: 0) + action

    fun tooSmall(statusBar: Int, otherField: Int): Boolean =
        action > 0 && frame > 0 && statusBar + (topBars.values.maxOrNull() ?: 0) + (field ?: otherField) + action > frame

    /** What the top bar and the field alone need beyond the frame. */
    fun lacking(statusBar: Int, otherField: Int): Int =
        (statusBar + (topBars.values.maxOrNull() ?: 0) + (field ?: otherField) - frame).coerceAtLeast(0)

    fun heights(part: MfpFixedPart) = if (part == MfpFixedPart.TopBar) topBars else actions
}

internal val LocalMfpTypingRoom = compositionLocalOf<MfpTypingRoom?> { null }

/** The parts of a screen that do not scroll with the content. */
enum class MfpFixedPart { TopBar, MainAction }

/**
 * Tells the app frame how tall a fixed [part] of the screen is, so that the main action leaves the footer when it does not
 * fit with the field above the keyboard (RN-APP-TELA-002). [MfpTopBar] and [MfpActionDock] already do it; only a screen
 * that draws its own needs this.
 */
@Composable
fun Modifier.mfpFixedPart(part: MfpFixedPart): Modifier {
    val room = LocalMfpTypingRoom.current ?: return this
    val self = remember { Any() }
    DisposableEffect(room, part) { onDispose { room.heights(part).remove(self) } }
    return layout { measurable, constraints ->
        val placeable = measurable.measure(constraints)
        // With no room left, the part measures what the others left it, down to zero, and would seem to fit: its height
        // stays the last one it had with room, which sends the action to the end, where it is measured whole again.
        val squeezed = constraints.hasBoundedHeight && placeable.height >= constraints.maxHeight
        val heights = room.heights(part)
        val known = Snapshot.withoutReadObservation { heights[self] }
        if (known == null || !squeezed && known != placeable.height) heights[self] = placeable.height
        layout(placeable.width, placeable.height) { placeable.place(0, 0) }
    }
}

/**
 * The screen in what is left above the keyboard. When the top bar, the field and the main action do not fit, the screen
 * grows by the height of the action, which goes below what is visible, and the whole scrolls: the content first, then up
 * to the action. Only modifiers change, so the screen keeps its place in the tree and what was typed.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
internal fun Modifier.mfpTypingRoom(room: MfpTypingRoom): Modifier {
    val typing = WindowInsets.isImeVisible
    val density = LocalDensity.current
    val otherField = with(density) { (ORDINARY_FIELD.dp * fontScale).roundToPx() }
    val scroll = rememberScrollState()
    val apart = typing && room.tooSmall(WindowInsets.statusBars.getTop(density), otherField)
    LaunchedEffect(room, typing) { if (!typing) room.field = null }
    LaunchedEffect(room, apart) {
        room.actionAtTheEnd = apart
        if (!apart) scroll.scrollTo(0)
    }
    val measured = onSizeChanged { room.frame = it.height }
    if (!apart) return measured
    // Read here: the action changes height while the screen is measured (the rest leaves the footer), and a height read
    // only inside `layout` would stay the old one.
    val action = room.action
    val lacking = room.lacking(WindowInsets.statusBars.getTop(density), otherField)
    return measured
        // The screen scrolls below the status bar, not behind its icons.
        .windowInsetsPadding(WindowInsets.statusBars)
        .verticalScroll(scroll)
        .layout { measurable, constraints ->
            // The scroll keeps the visible height as the minimum.
            val placeable = measurable.measure(Constraints.fixed(constraints.maxWidth, constraints.minHeight + action + lacking))
            layout(placeable.width, placeable.height) { placeable.place(0, 0) }
        }
}

/** The header or the actions of a sheet, always at their whole height, which [mfpSheetRoom] needs to know. */
@Composable
internal fun Modifier.mfpSheetPart(room: MfpTypingRoom, part: MfpFixedPart): Modifier {
    val self = remember { Any() }
    DisposableEffect(room, part) { onDispose { room.heights(part).remove(self) } }
    return layout { measurable, constraints ->
        val placeable = measurable.measure(constraints.copy(minHeight = 0, maxHeight = Constraints.Infinity))
        val heights = room.heights(part)
        if (Snapshot.withoutReadObservation { heights[self] } != placeable.height) heights[self] = placeable.height
        layout(placeable.width, constraints.constrainHeight(placeable.height)) { placeable.place(0, 0) }
    }
}

/**
 * The same exception for a sheet (RN-APP-TELA-007): on a phone on its side, with the keyboard or a large font, the header
 * and the actions leave no room for a field. The content then takes all the height there is, and the whole scrolls.
 * [padding] is what the sheet keeps above and below them.
 */
@Composable
internal fun Modifier.mfpSheetRoom(room: MfpTypingRoom, padding: Dp): Modifier {
    val density = LocalDensity.current
    val field = with(density) { (ORDINARY_FIELD.dp * fontScale).roundToPx() }
    val around = with(density) { padding.roundToPx() }
    val scroll = rememberScrollState()
    val apart by remember(room, field, around) { derivedStateOf { room.tooSmall(around, field) } }
    LaunchedEffect(room, apart) {
        room.actionAtTheEnd = apart
        if (!apart) scroll.scrollTo(0)
    }
    val measured = layout { measurable, constraints ->
        if (constraints.hasBoundedHeight) room.frame = constraints.maxHeight
        val placeable = measurable.measure(constraints)
        layout(placeable.width, placeable.height) { placeable.place(0, 0) }
    }
    if (!apart) return measured
    return measured.verticalScroll(scroll).layout { measurable, constraints ->
        val placeable = measurable.measure(constraints.copy(minHeight = 0, maxHeight = room.frame + room.fixed))
        layout(placeable.width, placeable.height) { placeable.place(0, 0) }
    }
}

/** Label and field, for what does not tell its height (a search box). */
private const val ORDINARY_FIELD = 72
