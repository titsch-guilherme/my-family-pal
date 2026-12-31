package com.myfamilypal.core.designsystem.components

import android.graphics.Rect
import android.view.View
import android.view.accessibility.AccessibilityManager
import android.view.accessibility.AccessibilityNodeInfo
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionOnScreen
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.unit.toSize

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
        inside = manager?.isTouchExplorationEnabled == true && focused()?.let { place.contains(Offset(it.exactCenterX(), it.exactCenterY())) } == true
    }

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
