package com.myfamilypal.core.designsystem.components

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.test.click
import androidx.compose.ui.test.isDialog
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.performTouchInput
import com.myfamilypal.core.designsystem.theme.MfpTheme
import kotlin.test.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.shadows.ShadowDialog

/** Ways out of the approved Dialog: a tap outside does not close a destructive one, and the system back does unless it is being sent. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "w390dp-h844dp-xhdpi")
class MfpDialogTest {
    @get:Rule val compose = createComposeRule()

    private var dismissed = 0
    private var gaveUp = 0

    private fun open(danger: Boolean = true, busy: Boolean = false) = compose.setContent {
        MfpTheme { MfpDialog("Excluir?", "Excluir", {}, { dismissed++ }, danger = danger, busy = busy) }
    }

    private fun openChoice(way: Boolean) = compose.setContent {
        MfpTheme { MfpDialog("Excluir?", "Excluir", {}, { dismissed++ }, dismiss = "Arquivar", dismissOnScrim = false, onBack = if (way) ({ gaveUp++ }) else null) }
    }

    private fun window() = ShadowDialog.getShownDialogs().last { it.isShowing }

    private fun back() {
        compose.runOnIdle { @Suppress("DEPRECATION") window().onBackPressed() }
        compose.waitForIdle()
    }

    private fun tapOutside() {
        compose.onNode(isDialog()).performTouchInput { click(Offset(centerX, 20f)) }
        compose.waitForIdle()
    }

    @Test fun `back closes a destructive dialog and a tap outside does not`() {
        open()
        tapOutside()
        assertEquals(0, dismissed)
        back()
        assertEquals(1, dismissed)
    }

    @Test fun `a simple dialog closes both ways`() {
        open(danger = false)
        tapOutside()
        back()
        assertEquals(2, dismissed)
    }

    @Test fun `nothing closes it while it is being sent`() {
        open(busy = true)
        tapOutside()
        back()
        assertEquals(0, dismissed)
    }

    @Test fun `when the other button is a choice, back never makes it`() {
        openChoice(way = false)
        back()
        assertEquals(0, dismissed)
    }

    @Test fun `when the other button is a choice, back takes its own way out`() {
        openChoice(way = true)
        tapOutside()
        assertEquals(0, gaveUp)
        back()
        assertEquals(1, gaveUp)
        assertEquals(0, dismissed)
    }

    @Test fun `the window has the title of the dialog for the screen reader`() {
        open()
        compose.runOnIdle { assertEquals("Excluir?", window().window!!.attributes.title.toString()) }
    }
}
