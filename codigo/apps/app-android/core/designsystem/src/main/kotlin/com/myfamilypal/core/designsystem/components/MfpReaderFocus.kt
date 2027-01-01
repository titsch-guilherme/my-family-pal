package com.myfamilypal.core.designsystem.components

import android.graphics.Rect
import android.view.View
import android.view.accessibility.AccessibilityManager
import android.view.accessibility.AccessibilityNodeInfo
import androidx.compose.foundation.focusGroup
import androidx.compose.foundation.focusable
import androidx.compose.foundation.layout.Box
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusManager
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusProperties
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionOnScreen
import androidx.compose.ui.node.RootForTest
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getAllSemanticsNodes
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.toSize
import kotlinx.coroutines.delay

/**
 * Knows whether the focus of the screen reader is inside a part of the screen whose controls are about to be replaced by
 * themselves, as the rest that ends. When the control with the focus goes away, TalkBack jumps to the first one of the
 * screen and that cuts the announcement short: the part that comes in then has to take the focus.
 */
class MfpReaderFocus internal constructor(private val view: View) {
    private val manager = view.context.getSystemService(AccessibilityManager::class.java)
    private var place = androidx.compose.ui.geometry.Rect.Zero

    /** As it was at the last [look]: after the control is gone there is no focus to ask about. */
    var inside = false
        private set

    val on: Boolean get() = manager?.isTouchExplorationEnabled == true

    fun look() {
        inside = on && here()
    }

    /** Whether the reader is on and its focus is nowhere on the screen, as after the keyboard that had it closes. */
    val lost: Boolean get() = on && node() == null

    /** The control with the focus, to ask later whether it is still [shown]; null without a reader or with it nowhere here. */
    fun control(): Int? {
        val at = (if (on) focused() else null)?.let { Offset(it.exactCenterX(), it.exactCenterY()) } ?: return null
        return controls().filter { androidx.compose.ui.geometry.Rect(it.positionOnScreen, it.size.toSize()).contains(at) }
            .firstOrNull { view.accessibilityNodeProvider?.createAccessibilityNodeInfo(it.id)?.isAccessibilityFocused == true }?.id
    }

    /** The field with the focus of the keyboard, if any. */
    fun field(): Int? = if (on) controls().firstOrNull { it.config.getOrNull(SemanticsProperties.Focused) == true && SemanticsActions.SetText in it.config }?.id else null

    /**
     * Whether [control] is where TalkBack goes by itself when it loses its place, and not where the person took it: the
     * [field] that had the keyboard, or the first control of the screen.
     */
    fun jumped(control: Int, field: Int? = null): Boolean = control == field || control == first()

    /** Takes the reader back to a [control] of another moment. */
    fun giveBack(control: Int) {
        view.accessibilityNodeProvider?.performAction(control, AccessibilityNodeInfo.ACTION_ACCESSIBILITY_FOCUS, null)
    }

    private fun controls() = (view as? RootForTest)?.semanticsOwner?.getAllSemanticsNodes(mergingEnabled = false).orEmpty()

    /** Only what is in sight counts: a control rolled behind the header is above it. */
    private fun first(): Int? = controls().filter { SemanticsActions.OnClick in it.config && !it.boundsInWindow.isEmpty }
        .minWithOrNull(compareBy({ it.boundsInWindow.top }, { it.boundsInWindow.left }))?.id

    /** Whether a [control] of another moment is still on the screen. */
    fun shown(control: Int): Boolean = view.accessibilityNodeProvider?.createAccessibilityNodeInfo(control) != null

    /** Whether the focus is inside the part now. */
    internal fun here(): Boolean = focused()?.let { place.contains(Offset(it.exactCenterX(), it.exactCenterY())) } == true

    private fun node(): AccessibilityNodeInfo? = view.accessibilityNodeProvider?.findFocus(AccessibilityNodeInfo.FOCUS_ACCESSIBILITY)

    internal fun focused(): Rect? = node()?.let { node -> Rect().also(node::getBoundsInScreen) }

    internal fun placed(at: Offset, size: Size) {
        place = androidx.compose.ui.geometry.Rect(at, size)
    }
}

@Composable
fun rememberMfpReaderFocus(): MfpReaderFocus {
    val view = LocalView.current
    return remember(view) { MfpReaderFocus(view) }
}

/** The part of the screen [focus] asks about. */
fun Modifier.mfpReaderFocus(focus: MfpReaderFocus): Modifier = onGloballyPositioned { focus.placed(it.positionOnScreen(), it.size.toSize()) }

/**
 * Lets the focus of a field go without the first control of the screen taking it. Out of touch mode, where a screen
 * reader or a key puts the window, Android gives a focus that is cleared to the first control it finds, and TalkBack
 * follows it there: "Sair da execução" in a workout (DIV-2650).
 */
internal class MfpFocusGate {
    var shut = false
        private set

    fun clear(manager: FocusManager) {
        shut = true
        try {
            manager.clearFocus()
        } finally {
            shut = false
        }
    }
}

internal val LocalMfpFocusGate = staticCompositionLocalOf<MfpFocusGate?> { null }

/** A screen whose fields give the focus up when the keyboard closes ([MfpFocusGate]). */
@Composable
fun MfpKeepsReaderPlace(content: @Composable () -> Unit) {
    val gate = remember { MfpFocusGate() }
    CompositionLocalProvider(LocalMfpFocusGate provides gate) {
        Box(Modifier.focusProperties { onEnter = { if (gate.shut) cancelFocusChange() } }.focusGroup(), propagateMinConstraints = true) { content() }
    }
}

internal fun MfpFocusGate?.clearOr(manager: FocusManager) = if (this != null) clear(manager) else manager.clearFocus()

/**
 * One stop for the screen reader, which goes to it when it shows. On a busy phone TalkBack may only notice later that the
 * control with its focus went away, and jump to the first one of the screen after the request: while the focus has not
 * been here, the request is made again (DIV-2414). It stops once the focus has been here, once it is where neither
 * TalkBack takes it by itself nor it was at the start, and once the focus of the keyboard went to another control.
 */
@Composable
internal fun Modifier.takesReaderFocus(turn: Any = Unit): Modifier {
    val requester = remember { FocusRequester() }
    val manager = LocalFocusManager.current
    val gate = LocalMfpFocusGate.current
    val reader = rememberMfpReaderFocus()
    val held = remember { booleanArrayOf(false) }
    LaunchedEffect(requester, turn) {
        val start = reader.control()
        requester.requestFocus()
        var left = false
        var last = start
        repeat(READER_RETRIES) { round ->
            repeat(READER_CHECKS) {
                delay(READER_CHECK_MILLIS)
                if (reader.here()) return@LaunchedEffect
                val at = reader.control()
                if (at != start) left = true
                // TalkBack jumps soon after its place is gone: who gets to the first control later went there.
                if (at != null && left && (!reader.jumped(at) || round > 0 && at != last)) return@LaunchedEffect
                last = at
            }
            if (!held[0]) return@LaunchedEffect
            // The reader only hears of a focus that changes: it leaves for as long as that takes to be sent.
            gate.clearOr(manager)
            delay(READER_CHECK_MILLIS * 2)
            requester.requestFocus()
        }
    }
    return mfpReaderFocus(reader).focusRequester(requester).onFocusChanged { held[0] = it.hasFocus }.focusable().semantics(mergeDescendants = true) {}
}

/**
 * Takes the focus of the screen reader when [turn] stops being null, and again at each new value, for a control that stays while the one in use goes away,
 * as the field of a set that was logged by closing the keyboard: the focus was on a key, and TalkBack has nowhere to go
 * back to (DIV-2414). Without a screen reader it does nothing.
 */
@Composable
fun Modifier.mfpTakesReaderFocus(turn: Any?): Modifier {
    val reader = rememberMfpReaderFocus()
    return if (turn != null && reader.on) takesReaderFocus(turn) else this
}

/**
 * The screen that closes took away what it was about, as a goal that was deleted: the reader goes to the title of the
 * one the person goes back to, and not to its first control (DIV-2734). Only for a moment, and only the first title to
 * show: a screen opened much later does not take the reader. Provided by the app.
 */
class MfpReaderReturn(private val nanos: () -> Long = System::nanoTime) {
    private var since: Long? = null

    /** The screen is closing now. */
    fun expect() { since = nanos() }

    internal fun take(): Any? = since.also { since = null }?.takeIf { nanos() - it < RETURN_NANOS }
}

val LocalMfpReaderReturn = staticCompositionLocalOf<MfpReaderReturn?> { null }

private const val RETURN_NANOS = 5_000_000_000L
private const val READER_RETRIES = 2
private const val READER_CHECKS = 6
private const val READER_CHECK_MILLIS = 100L
