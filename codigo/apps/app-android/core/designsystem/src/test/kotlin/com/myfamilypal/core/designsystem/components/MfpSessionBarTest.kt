package com.myfamilypal.core.designsystem.components

import kotlin.test.assertFalse
import org.robolectric.annotation.GraphicsMode
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.Text
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import kotlin.test.assertEquals
import kotlin.test.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

/** SessionBar and its place on the screen: above the ActionDock when there is one, once only (RF-SAU-EXECUCAO-015). */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "w390dp-h844dp")
class MfpSessionBarTest {
    @get:Rule val compose = createComposeRule()

    @Test
    fun `(RF-SAU-EXECUCAO-015) C07 o cartao e um botao so`() {
        var taps = 0
        compose.setContent { MfpTheme { MfpSessionBar("Puxar 1", "12:04", "Exercício 3 de 7", "Continuar", "Treino em andamento", { taps++ }) } }
        compose.onAllNodes(hasClickAction()).assertCountEquals(1)
        compose.onNodeWithContentDescription("Treino em andamento").assert(SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.Button)).performClick()
        assertEquals(1, taps)
        val card = compose.onNodeWithTag(MFP_SESSION_BAR_TAG).getUnclippedBoundsInRoot()
        assertEquals(12.dp, card.left)
        assertEquals(378.dp, card.right)
    }

    @Test
    @Config(qualifiers = "w1000dp-h800dp")
    fun `(RF-SAU-EXECUCAO-015) C05 na tela larga o cartao fica no centro, com 640`() {
        compose.setContent { MfpTheme { MfpSessionBar("Puxar 1", "12:04", "Exercício 3 de 7", "Continuar", "Treino em andamento", {}) } }
        val card = compose.onNodeWithTag(MFP_SESSION_BAR_TAG).getUnclippedBoundsInRoot()
        assertEquals(180.dp, card.left)
        assertEquals(820.dp, card.right)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-015) C01 com ActionDock o cartao fica acima dela, uma vez so`() {
        val docks = MfpDocks()
        var withDock by mutableStateOf(true)
        compose.setContent {
            MfpTheme {
                CompositionLocalProvider(
                    LocalMfpDocks provides docks,
                    LocalMfpAboveNavigation provides { MfpSessionBar("Puxar 1", "12:04", "Exercício 3 de 7", "Continuar", "Treino em andamento", {}) },
                ) {
                    Column { if (withDock) MfpActionDock { MfpButton("Adicionar", {}) } else Text("Sem dock") }
                }
            }
        }
        compose.onAllNodesWithTag(MFP_SESSION_BAR_TAG).assertCountEquals(1)
        assertTrue(docks.carriesAboveNavigation)
        assertTrue(compose.onNodeWithTag(MFP_SESSION_BAR_TAG).getUnclippedBoundsInRoot().bottom < compose.onNodeWithText("Adicionar").getUnclippedBoundsInRoot().top)
        withDock = false
        compose.waitForIdle()
        assertEquals(false, docks.carriesAboveNavigation)
    }

    private fun card(time: String, meta: String) = compose.setContent { MfpTheme { MfpSessionBar("Puxar 1", time, meta, "Continuar", "Treino em andamento. Continuar", { taps++ }) } }
    private var taps = 0
    private fun lineOf(text: String): TextLayoutResult = mutableListOf<TextLayoutResult>().also {
        compose.onNodeWithText(text, substring = true, useUnmergedTree = true).fetchSemanticsNode().config[SemanticsActions.GetTextLayoutResult].action!!(it)
    }.first()

    /** SAU-P-55: nothing of the line is cut, and the card is still what one taps and what the reader says. */
    @Test
    @Config(fontScale = 2f)
    @GraphicsMode(GraphicsMode.Mode.NATIVE)
    fun `(RF-SAU-EXECUCAO-015) C09 com a fonte em 200 por cento a linha aparece inteira e o botao da lugar a ela`() {
        card("Descanso 0:45", "Exercício 3 de 7")
        assertFalse(lineOf("Exercício 3 de 7").hasVisualOverflow)
        compose.onNodeWithText("Continuar", useUnmergedTree = true).assertDoesNotExist()
        compose.onNodeWithContentDescription("Treino em andamento. Continuar").performClick()
        assertEquals(1, taps)
    }

    @Test
    @Config(qualifiers = "w1000dp-h800dp", fontScale = 2f)
    @GraphicsMode(GraphicsMode.Mode.NATIVE)
    fun `(RF-SAU-EXECUCAO-015) C09 com a fonte em 200 por cento e lugar para os dois, o botao fica`() {
        card("12:04", "Exercício 3 de 7")
        assertEquals(1, lineOf("Exercício 3 de 7").lineCount)
        compose.onNodeWithText("Continuar", useUnmergedTree = true).assertIsDisplayed()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-015) C09 com a fonte padrao o botao fica`() {
        card("Descanso 0:45", "Exercício 3 de 7")
        compose.onNodeWithText("Continuar", useUnmergedTree = true).assertIsDisplayed()
    }

    /** A dock of the screen's own, as in Objetivos: the notices of the app stay above it too (DIV-2736). */
    @Test
    fun `what a screen puts in MfpAboveDock counts as a dock while it is there`() {
        val docks = MfpDocks()
        var withDock by mutableStateOf(true)
        compose.setContent {
            MfpTheme { CompositionLocalProvider(LocalMfpDocks provides docks) { if (withDock) MfpAboveDock { MfpButton("Novo objetivo", {}) } } }
        }
        compose.waitForIdle()
        assertTrue(docks.height > 0)
        withDock = false
        compose.waitForIdle()
        assertEquals(0, docks.height)
    }

    @Test
    fun `(RF-IA-TREINO-002) a tela que precisa do rodape inteiro esconde a barra so enquanto esta nela`() {
        val docks = MfpDocks()
        var isTraining by mutableStateOf(false)
        compose.setContent { CompositionLocalProvider(LocalMfpDocks provides docks) { if (isTraining) MfpHideTabBar() } }
        for (training in listOf(false, true, false)) {
            isTraining = training
            compose.waitForIdle()
            assertEquals(training, docks.hidesTabBar)
        }
    }
}
