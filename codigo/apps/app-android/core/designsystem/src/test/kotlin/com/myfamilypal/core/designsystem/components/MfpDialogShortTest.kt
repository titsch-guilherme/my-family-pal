package com.myfamilypal.core.designsystem.components

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.isDialog
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextInput
import com.myfamilypal.core.designsystem.theme.MfpTheme
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** A dialog with a field in the 150 dp that the keyboard leaves on a phone on its side (review of PR 1066, DIV-2478). */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w640dp-h150dp-land-xhdpi")
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class MfpDialogShortTest {
    @get:Rule
    val compose = createComposeRule()

    @Test
    fun `(RNF-USAB-005) campo no diálogo com pouca altura - o rótulo e o campo inteiros, e as ações na rolagem`() {
        var value by mutableStateOf("")
        var confirmed = 0
        compose.setContent {
            MfpTheme { MfpDialog("Excluir conta?", "Excluir", { confirmed++ }, {}, body = "Digite para confirmar.") { MfpField("Palavra", value, { value = it }) } }
        }
        val field = compose.onNode(hasSetTextAction())
        field.performScrollTo().performClick().performTextInput("excluir")
        compose.waitForIdle()
        val window = compose.onNode(isDialog()).getUnclippedBoundsInRoot()
        val label = compose.onNodeWithText("Palavra").getUnclippedBoundsInRoot()
        val box = field.getUnclippedBoundsInRoot()
        assertTrue("label $label and field $box are cut in $window", label.top >= window.top && box.bottom <= window.bottom)
        compose.onNodeWithText("Excluir").performScrollTo().assertIsDisplayed().performClick()
        assertEquals("excluir" to 1, value to confirmed)
    }
}
