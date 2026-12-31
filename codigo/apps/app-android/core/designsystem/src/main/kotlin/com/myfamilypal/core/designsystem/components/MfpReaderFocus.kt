package com.myfamilypal.core.designsystem.components

import android.graphics.Rect
import android.view.View
import android.view.accessibility.AccessibilityManager
import android.view.accessibility.AccessibilityNodeInfo
import androidx.compose.foundation.focusable
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionOnScreen
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalView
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

    fun look() {
        inside = manager?.isTouchExplorationEnabled == true && here()
    }

    /** Whether the focus is inside the part now. */
    internal fun here(): Boolean = focused()?.let { place.contains(Offset(it.exactCenterX(), it.exactCenterY())) } == true

    private fun focused(): Rect? =
        view.accessibilityNodeProvider?.findFocus(AccessibilityNodeInfo.FOCUS_ACCESSIBILITY)?.let { node -> Rect().also(node::getBoundsInScreen) }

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
 * One stop for the screen reader, which goes to it when it shows. On a busy phone TalkBack may only notice later that the
 * control with its focus went away, and jump to the first one of the screen after the request: while the focus has not
 * been here, the request is made again (DIV-2414). Once it has, the person goes wherever they want.
 */
@Composable
internal fun Modifier.takesReaderFocus(): Modifier {
    val requester = remember { FocusRequester() }
    val manager = LocalFocusManager.current
    val reader = rememberMfpReaderFocus()
    LaunchedEffect(requester) {
        requester.requestFocus()
        repeat(READER_RETRIES) {
            repeat(READER_CHECKS) {
                delay(READER_CHECK_MILLIS)
                if (reader.here()) return@LaunchedEffect
            }
            // The reader only hears of a focus that changes: it leaves the panel for as long as that takes to be sent.
            manager.clearFocus()
            delay(READER_CHECK_MILLIS * 2)
            requester.requestFocus()
        }
    }
    return mfpReaderFocus(reader).focusRequester(requester).focusable().semantics(mergeDescendants = true) {}
}

private const val READER_RETRIES = 2
private const val READER_CHECKS = 6
private const val READER_CHECK_MILLIS = 100L
