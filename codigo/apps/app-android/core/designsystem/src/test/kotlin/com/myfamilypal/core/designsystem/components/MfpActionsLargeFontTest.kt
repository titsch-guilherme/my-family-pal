package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.requiredWidth
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** The two actions of a card and the actions of the SetupGuide with a large font: no word splits (DIV-2652). */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp-xhdpi")
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class MfpActionsLargeFontTest {
    @get:Rule val compose = createComposeRule()

    private fun box(text: String) = compose.onNodeWithText(text, useUnmergedTree = true).getUnclippedBoundsInRoot()

    private fun lines(text: String): Int {
        val layouts = mutableListOf<TextLayoutResult>()
        compose.onNodeWithText(text, useUnmergedTree = true).fetchSemanticsNode().config[SemanticsActions.GetTextLayoutResult].action?.invoke(layouts)
        return layouts.single().lineCount
    }

    private fun card() = compose.setContent {
        MfpTheme {
            Box(Modifier.requiredWidth(358.dp)) {
                MfpCard(variant = MfpCardVariant.Brand) {
                    MfpCardActions {
                        MfpButton(OPEN, {}, style = MfpButtonStyle.Secondary, onBrand = true)
                        MfpButton(DISMISS, {}, style = MfpButtonStyle.Text, onBrand = true)
                    }
                }
            }
        }
    }

    private fun guide() = compose.setContent {
        MfpTheme {
            Box(Modifier.requiredWidth(358.dp)) {
                MfpSetupGuide(
                    "Primeiros passos",
                    TITLE,
                    listOf(MfpSetupGuideStep("goal", STEP, "0 de 2 adultos", done = false, actionText = ACTION, onAction = {})),
                    progressText = { done, total -> "$done de $total passos" },
                    doneText = "Feito. ",
                    dismissText = DISMISS,
                    onDismiss = {},
                )
            }
        }
    }

    @Test
    @Config(fontScale = 2f)
    fun `(RF-INI-RESUMO-002) com a letra em 200 por cento o segundo botao desce e nenhuma palavra parte`() {
        card()
        listOf(OPEN, DISMISS).forEach { assertEquals(it, 1, lines(it)) }
        assertTrue(box(DISMISS).top > box(OPEN).bottom)
    }

    @Test
    fun `(RF-INI-RESUMO-002) na letra padrao os dois botoes ficam lado a lado`() {
        card()
        assertEquals(box(OPEN).top, box(DISMISS).top)
        assertTrue(box(DISMISS).left > box(OPEN).right)
    }

    @Test
    @Config(fontScale = 2f)
    fun `(RF-INI-PASSOS-001) com a letra em 200 por cento os botoes do guia vao para baixo do texto`() {
        guide()
        listOf(DISMISS, ACTION).forEach { assertEquals(it, 1, lines(it)) }
        assertTrue(box(DISMISS).top > box(TITLE).bottom)
        assertTrue(box(ACTION).top > box("0 de 2 adultos").bottom)
    }

    @Test
    fun `(RF-INI-PASSOS-001) na letra padrao os botoes do guia ficam ao lado do texto`() {
        guide()
        assertTrue(box(DISMISS).left > box(TITLE).right)
        assertTrue(box(ACTION).left > box(STEP).right)
    }

    private companion object {
        const val OPEN = "Ver convite"
        const val DISMISS = "Dispensar"
        const val TITLE = "Comece pela alimentação"
        const val STEP = "Metas de quem é da família"
        const val ACTION = "Calcular"
    }
}
