package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performImeAction
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipe
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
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

    private fun form(topBar: Boolean = false, panel: Boolean = false) {
        compose.setContent {
            MfpTheme {
                MfpNavigationSuite(destinations = emptyList(), selected = null, onSelect = {}, showTabBar = false) {
                    Scaffold(Modifier.fillMaxSize().testTag("tela"), topBar = { if (topBar) MfpTopBar("Adicionar membro") }, bottomBar = {
                        Column(Modifier.mfpFixedPart(MfpFixedPart.MainAction).testTag("rodape")) {
                            if (panel && mfpFooterPanel() == MfpFooterPanel.Full) Spacer(Modifier.height(250.dp))
                            MfpActionDock { MfpButton("Adicionar", { saved++ }, large = true) }
                        }
                    }) { padding ->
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

    /** The keyboard of a phone on its side: about half of the 390 dp. */
    private val landscapeKeyboard = 400
    private fun button() = compose.onNodeWithText("Adicionar")
    private fun visible(node: SemanticsNodeInteraction) = node.fetchSemanticsNode().let { it.boundsInWindow.height == it.size.height.toFloat() }

    /** The label, the field and the help whole above the keyboard. */
    private fun assertFieldAboveKeyboard(i: Int, keyboard: Int) {
        val bottom = compose.onRoot().fetchSemanticsNode().size.height - keyboard
        listOf(compose.onNodeWithText("Campo $i"), field(i), compose.onNodeWithText("Ajuda $i")).forEach {
            assertTrue(visible(it) && it.bounds().bottom <= bottom, "campo $i inteiro acima do teclado: ${it.bounds()}, teclado em $bottom")
        }
    }

    @Test
    @Config(sdk = [36], qualifiers = "w360dp-h560dp-xhdpi", fontScale = 2f)
    fun `(RF-APP-TELA-001) C05 Fonte grande e tela baixa, a acao se alcanca rolando`() {
        form(topBar = true)
        field(3).performScrollTo().performClick()
        keyboard(SimulatedKeyboard.HEIGHT)
        assertFieldAboveKeyboard(3, SimulatedKeyboard.HEIGHT)
        assertTrue(!visible(button()), "a acao saiu do rodape")
        button().performScrollTo().performClick()
        assertEquals(1, saved)
    }

    @Test
    @Config(sdk = [36], qualifiers = "w844dp-h390dp-land-xhdpi")
    fun `(RF-APP-TELA-001) C07 Celular deitado`() {
        form(topBar = true)
        val footer = button().bounds()
        listOf(0, 4, 8).forEach { i ->
            field(i).performScrollTo().performClick()
            keyboard(landscapeKeyboard)
            assertFieldAboveKeyboard(i, landscapeKeyboard)
            assertTrue(!visible(button()), "a acao saiu do rodape")
            field(i).performTextInput("Ana")

            // By hand: the content first, then up to the action, with the keyboard still open.
            repeat(6) { compose.onRoot().performTouchInput { swipe(Offset(centerX, 360f), Offset(centerX, 140f), 200) } }
            compose.waitForIdle()
            assertTrue(visible(button()) && button().bounds().bottom <= compose.onRoot().fetchSemanticsNode().size.height - landscapeKeyboard, "a acao no fim da rolagem: ${button().bounds()}")
            button().performClick()
            assertEquals("Ana", values[i])

            keyboard(0)
            assertEquals(footer, button().bounds(), "a acao volta ao rodape")
            assertEquals("Ana", values[i])
        }
        assertEquals(3, saved)
    }

    @Test
    @Config(sdk = [36], qualifiers = "w844dp-h390dp-land-xhdpi")
    fun `(RF-APP-TELA-001) C07 Celular deitado, com espaco a acao fica no rodape`() {
        form(topBar = true)
        field(0).performClick()
        keyboard(120)
        assertWhole(0)
        assertTrue(visible(button()), "a acao no rodape")
    }

    @Test
    @Config(sdk = [36], qualifiers = "w844dp-h390dp-land-xhdpi")
    fun `(RF-APP-TELA-001) C07 Celular deitado, passar para o proximo campo`() {
        form(topBar = true)
        field(0).performClick()
        keyboard(landscapeKeyboard)
        (0..6).forEach { i ->
            field(i).performImeAction()
            compose.waitForIdle()
            assertFieldAboveKeyboard(i + 1, landscapeKeyboard)
        }
    }

    /** RN-APP-TELA-001: the help is part of the field, also when the top bar and the field alone do not fit. */
    @Test
    @Config(sdk = [36], qualifiers = "w740dp-h360dp-land-xhdpi", fontScale = 1.15f)
    fun `(RF-APP-TELA-001) C07 Celular deitado, com letra maior o campo sai inteiro`() {
        form(topBar = true)
        listOf(0, 4, 8).forEach { i ->
            field(i).performScrollTo().performClick()
            keyboard(landscapeKeyboard)
            assertFieldAboveKeyboard(i, landscapeKeyboard)
            keyboard(0)
        }
    }

    /** RN-APP-TELA-003: the panel leaves the footer in the same moment, so the action is shorter than it was. */
    @Test
    @Config(sdk = [36], qualifiers = "w844dp-h390dp-land-xhdpi")
    fun `(RF-APP-TELA-001) C07 Celular deitado, o painel que some nao deixa espaco vazio`() {
        form(topBar = true, panel = true)
        keyboard(landscapeKeyboard)
        val left = compose.onRoot().fetchSemanticsNode().size.height - landscapeKeyboard
        val height = { tag: String -> compose.onNodeWithTag(tag).fetchSemanticsNode().size.height }
        assertEquals(left + height("rodape"), height("tela"))
    }
}
