package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.isImeVisible
import androidx.compose.foundation.relocation.BringIntoViewRequester
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.retain.retain
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalDensity
import kotlinx.coroutines.flow.collectLatest

// Keyboard and sheets (RF-APP-TELA-001, RF-APP-TELA-002). The app frame (MfpNavigationSuite) ends at the keyboard, so
// every screen keeps its ActionDock on top of it; here are the pieces the fields and the footers use.

/**
 * RN-APP-TELA-001: while [focused], keeps the whole block (label, field, and help or error) in view when the keyboard
 * opens, changes height or the focus arrives. The text field alone asks only for its own line.
 */
@Composable
fun Modifier.mfpKeepInView(focused: Boolean): Modifier {
    val requester = remember { BringIntoViewRequester() }
    val ime = WindowInsets.ime
    val density = LocalDensity.current
    val room = LocalMfpTypingRoom.current
    var height by remember { mutableIntStateOf(0) }
    if (focused && room != null) LaunchedEffect(room, height) { if (height > 0) room.field = height }
    if (focused) LaunchedEffect(requester, ime, density, room) {
        snapshotFlow { ime.getBottom(density) to room?.actionAtTheEnd }.collectLatest {
            // The frame resizes first; then the block is scrolled into what is left of the screen.
            withFrameNanos { }
            requester.bringIntoView()
        }
    }
    return bringIntoViewRequester(requester).onSizeChanged { height = it.height }
}

/**
 * Scrolls to the block when it appears and at each [attempt] that keeps it: a refusal at the top of a form scrolled down
 * would go unseen (DIV-1163). A notice that leaves while the command runs and comes back with its answer needs no
 * [attempt] (DIV-2651).
 */
@Composable
fun Modifier.mfpShowAtEach(attempt: Int = 0): Modifier {
    val requester = remember { BringIntoViewRequester() }
    LaunchedEffect(requester, attempt) {
        // Once it has a place in the page.
        withFrameNanos { }
        requester.bringIntoView()
    }
    return bringIntoViewRequester(requester)
}

/** The place of a field that may have to be corrected: put it with [mfpFieldPlace] and go there with [show]. */
class MfpFieldPlace {
    internal val focus = FocusRequester()
    internal val view = BringIntoViewRequester()

    /** The focus alone does not scroll back to a field that already has it (DIV-1163). A field not on the page is left alone. */
    suspend fun show() {
        runCatching { focus.requestFocus() }
        withFrameNanos { }
        view.bringIntoView()
    }
}

fun Modifier.mfpFieldPlace(place: MfpFieldPlace): Modifier = bringIntoViewRequester(place.view).focusRequester(place.focus)

/** RN-APP-TELA-003: how a panel over the main action (the rest of the workout) shows with the keyboard open. */
enum class MfpFooterPanel { Full, OneLine, Hidden }

/**
 * Full without the keyboard, one line with it, and hidden when what is left of the screen, at the current font size, is
 * not enough for the field being edited, the panel and the action.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun mfpFooterPanel(): MfpFooterPanel {
    if (!WindowInsets.isImeVisible) return MfpFooterPanel.Full
    val density = LocalDensity.current
    val left = LocalConfiguration.current.screenHeightDp - WindowInsets.ime.getBottom(density) / density.density
    return if (left / density.fontScale >= MIN_HEIGHT_FOR_PANEL) MfpFooterPanel.OneLine else MfpFooterPanel.Hidden
}

/** A phone on its side with the keyboard open: of a search, only the way out, the field and the results fit (SAU-P-48, SAU-P-56). */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun mfpTypingOnSide(): Boolean = mfpLowWindow() && WindowInsets.isImeVisible

/** Top bar (64), the set being edited with its header (130), the one-line panel (60) and the action (84). */
private const val MIN_HEIGHT_FOR_PANEL = 338f

/**
 * What was changed in a sheet and not saved (RN-APP-TELA-006): a text field whose value is no longer the one it had when
 * the person entered it, or a choice (option, checkbox, date) that is no longer the one it was before the first tap.
 * What went back to its first value does not count, nor does a field that left the sheet.
 */
class MfpTypedFields internal constructor() {
    private val changed = mutableStateMapOf<Any, Boolean>()
    val any: Boolean get() = changed.values.any { it }

    internal fun report(field: Any, differs: Boolean) {
        changed[field] = differs
    }

    internal fun forget(field: Any) {
        changed.remove(field)
    }
}

internal val LocalMfpTypedFields = compositionLocalOf<MfpTypedFields?> { null }

/** For a text field drawn outside [MfpField]: tells the sheet around it that something was typed. Not for searches. */
@Composable
fun MfpTrackTyped(value: String, focused: Boolean) {
    val fields = LocalMfpTypedFields.current ?: return
    val entry = retain { TypedEntry() }
    if (focused && entry.initial == null) entry.initial = value
    val initial = entry.initial
    LaunchedEffect(fields, value, initial) { if (initial != null) fields.report(entry, value != initial) }
    DisposableEffect(fields) { onDispose { fields.forget(entry) } }
}

/**
 * For what a sheet keeps on its own, as the amounts of a dish: tells the sheet around it that what it shows is no longer
 * what it opened with. Outside a sheet it does nothing.
 */
@Composable
fun MfpTrackChanged(differs: Boolean) {
    val fields = LocalMfpTypedFields.current ?: return
    val entry = remember { Any() }
    LaunchedEffect(fields, differs) { fields.report(entry, differs) }
    DisposableEffect(fields) { onDispose { fields.forget(entry) } }
}

private class TypedEntry {
    var initial: String? = null
}

/**
 * For a choice (option, checkbox, date) that the person confirms later: tells the sheet around it that the choice is no
 * longer the first one (DEC-631). Call the returned function right before changing [value]; a value that arrives by
 * itself, like data that finishes loading, is not a change. Outside a sheet it does nothing.
 */
@Composable
fun <T> rememberMfpChoice(value: T): () -> Unit {
    val fields = LocalMfpTypedFields.current ?: return {}
    val entry = retain { ChoiceEntry<T>() }
    val now by rememberUpdatedState(value)
    LaunchedEffect(fields, value) { if (entry.touched) fields.report(entry, value != entry.initial) }
    DisposableEffect(fields) { onDispose { fields.forget(entry) } }
    return remember(entry) {
        {
            if (!entry.touched) {
                entry.touched = true
                entry.initial = now
            }
        }
    }
}

private class ChoiceEntry<T> {
    var touched = false
    var initial: T? = null
}

/** Texts of the question asked before discarding what was changed in a sheet (RN-APP-TELA-006). */
data class MfpSheetTexts(
    val discardTitle: String = "Descartar o que você mudou?",
    val keepEditing: String = "Continuar editando",
    val discard: String = "Descartar",
)

/** The app passes the texts in the language of the interface once, above every screen. */
val LocalMfpSheetTexts = staticCompositionLocalOf { MfpSheetTexts() }
