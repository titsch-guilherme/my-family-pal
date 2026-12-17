package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performImeAction
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.text.input.ImeAction
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.testing.SimulatedKeyboard
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** RF-APP-TELA-001 on the app frame, the Field and the ActionDock, with a simulated keyboard (RN-APP-TELA-001, -002). */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "w390dp-h844dp-xhdpi")
class MfpKeyboardTest {
    @get:Rule val compose = createComposeRule()

    private var saved = 0
    private val values = mutableStateListOf(*Array(9) { "" })

    private fun form() {
        compose.setContent {
            MfpTheme {
                MfpNavigationSuite(destinations = emptyList(), selected = null, onSelect = {}, showTabBar = false) {
                    Scaffold(Modifier.fillMaxSize(), bottomBar = { MfpActionDock { MfpButton("Adicionar", { saved++ }, large = true) } }) { padding ->
                        Column(Modifier.padding(padding).verticalScroll(rememberScrollState())) {
                            values.indices.forEach { i ->
                                MfpField("Campo $i", values[i], { values[i] = it }, help = "Ajuda $i", imeAction = ImeAction.Next)
                            }
                        }
                    }
                }
            }
        }
        compose.waitForIdle()
    }

    private fun SemanticsNodeInteraction.bounds(): Rect = fetchSemanticsNode().boundsInWindow
    private fun field(i: Int) = compose.onNodeWithContentDescription("Campo $i")
    private val keyboardTop get() = compose.onRoot().fetchSemanticsNode().size.height - SimulatedKeyboard.HEIGHT

    private fun assertWhole(i: Int) {
        val dock = compose.onNodeWithText("Adicionar").bounds()
        val label = compose.onNodeWithText("Campo $i").fetchSemanticsNode()
        val help = compose.onNodeWithText("Ajuda $i").fetchSemanticsNode()
        // boundsInWindow is clipped by the scroll: the whole block is in view when nothing was cut.
        assertEquals(label.size.height.toFloat(), label.boundsInWindow.height, "rotulo $i")
        assertEquals(help.size.height.toFloat(), help.boundsInWindow.height, "ajuda $i")
        assertTrue(help.boundsInWindow.bottom <= dock.top, "ajuda $i acima do rodape")
    }

    private fun keyboard(heightPx: Int) {
        compose.runOnIdle { SimulatedKeyboard.show(heightPx) }
        compose.waitForIdle()
    }

    @Test fun `(RF-APP-TELA-001) C01 Campo no fim do formulario`() {
        form()
        field(8).performScrollTo().performClick()
        keyboard(SimulatedKeyboard.HEIGHT)
        assertWhole(8)
        keyboard(0)
        compose.onNodeWithText("Adicionar").assertExists()
    }

    @Test fun `(RF-APP-TELA-001) C02 Acao principal com o teclado aberto`() {
        form()
        field(0).performClick()
        keyboard(SimulatedKeyboard.HEIGHT)
        val button = compose.onNodeWithText("Adicionar").bounds()
        assertTrue(button.bottom <= keyboardTop && keyboardTop - button.bottom < 80, "botao em ${button.bottom}, teclado em $keyboardTop")
        compose.onNodeWithText("Adicionar").performClick()
        assertEquals(1, saved)
    }

    @Test fun `(RF-APP-TELA-001) C04 Passar para o proximo campo`() {
        form()
        field(0).performClick()
        keyboard(SimulatedKeyboard.HEIGHT)
        (0..6).forEach { i ->
            field(i).performImeAction()
            compose.waitForIdle()
            assertWhole(i + 1)
        }
    }

    @Test
    @Config(sdk = [36], qualifiers = "w360dp-h640dp-xhdpi", fontScale = 2f)
    fun `(RF-APP-TELA-001) C05 Fonte grande e tela baixa`() {
        form()
        field(3).performScrollTo().performClick()
        keyboard(SimulatedKeyboard.HEIGHT)
        assertWhole(3)
        compose.onNodeWithText("Adicionar").performClick()
        assertEquals(1, saved)
    }
}
