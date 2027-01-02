package com.myfamilypal.feature.assistant

import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.networking.FixedConnectivity
import com.myfamilypal.feature.assistant.adapters.inbound.ConversationView
import com.myfamilypal.feature.assistant.adapters.inbound.McpRoute
import com.myfamilypal.feature.assistant.adapters.inbound.McpViewModel
import com.myfamilypal.feature.assistant.fake.FakeMcpGateway
import com.myfamilypal.feature.assistant.fake.PrototypeConversations
import com.myfamilypal.feature.assistant.fake.PrototypeMcp
import com.myfamilypal.feature.assistant.fake.PrototypeViews
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import kotlin.test.assertTrue

/** RNF-USAB-005 on the conversation: with the font at 200%, nothing of it is cut. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], fontScale = 2f, qualifiers = "pt-rBR-w360dp-h640dp-port-notnight-xhdpi")
class AssistantLargeFontTest {
    @get:Rule val compose = createComposeRule()

    @Test
    fun `(RNF-USAB-005) com o limite atingido, a saudação rola inteira abaixo do aviso`() {
        AssistantHarness(compose, ScriptedGateway(MfpResult.Success(PrototypeConversations.start("limite"))))
        val greeting = compose.onNodeWithText("Como posso ajudar hoje?")
        val whole = greeting.fetchSemanticsNode().size.height
        greeting.performScrollTo().assertIsDisplayed()
        val shown = greeting.fetchSemanticsNode().boundsInRoot
        assertTrue(shown.height >= whole - 1, "the greeting is cut: $shown of $whole")
    }

    @Test
    fun `(RNF-USAB-005) o texto de apoio do campo quebra a linha em vez de ser cortado`() {
        AssistantHarness(compose)
        val field = compose.onNode(hasSetTextAction()).getUnclippedBoundsInRoot()
        // Two lines of 22.4 sp at 200%.
        assertTrue(field.bottom - field.top >= 89.dp, "the hint has one line: $field")
    }

    @Test
    @Config(qualifiers = "pt-rBR-w360dp-h2400dp-port-notnight-xhdpi")
    fun `(RNF-USAB-005) nos cartões, nenhum texto é cortado e os botões cabem na largura`() {
        val shown = mutableStateOf("reforcada")
        compose.setContent {
            MfpTheme { key(shown.value) { ConversationView(PrototypeConversations.byState.getValue(shown.value), PaddingValues(16.dp), {}, { _, _ -> }, { _, _ -> }, {}, {}, {}, onPickPhoto = {}, photoProblem = null, banner = null) } }
        }
        for (state in listOf("reforcada", "lote", "refeicao-marcas", "refeicao-dependente", "plano", "escolha") + PrototypeViews.byState.keys) {
            shown.value = state
            compose.waitForIdle()
            assertEveryTextIsWhole(state)
        }
    }

    @Test
    @Config(qualifiers = "pt-rBR-w360dp-h2400dp-port-notnight-xhdpi")
    fun `(RNF-USAB-005) em Conectar outra IA, nenhum texto é cortado e os botões cabem na largura`() {
        val shown = mutableStateOf("pedido")
        compose.setContent {
            MfpTheme { key(shown.value) { McpRoute(remember { McpViewModel(FakeMcpGateway(PrototypeMcp.access(shown.value)), FixedConnectivity()) }) } }
        }
        for (state in listOf("pedido", "conectar", "avisoNovo", "semAcesso")) {
            shown.value = state
            compose.waitForIdle()
            assertEveryTextIsWhole(state)
        }
    }

    private fun assertEveryTextIsWhole(state: String) {
        for (node in compose.onAllNodes(SemanticsMatcher.keyIsDefined(SemanticsActions.GetTextLayoutResult), useUnmergedTree = true).fetchSemanticsNodes()) {
            val layouts = mutableListOf<TextLayoutResult>()
            node.config[SemanticsActions.GetTextLayoutResult].action?.invoke(layouts)
            val layout = layouts.single()
            val text = layout.layoutInput.text.text
            // The initial of an avatar is taller than its circle on purpose, and stays whole in the middle of it.
            if (text.length == 1) continue
            val breaks = (0 until layout.lineCount - 1).map { layout.getLineEnd(it) }
            assertTrue(breaks.none { text[it - 1].isLetter() && text[it].isLetter() }, "$state: a word is broken: $text")
            // `hasVisualOverflow` is also true for a fraction of a pixel of rounding.
            val isWhole = !layout.multiParagraph.didExceedMaxLines && layout.multiParagraph.height <= layout.size.height + 2
            assertTrue(isWhole, "$state: cut: $text")
            assertTrue(node.boundsInRoot.right <= with(compose.density) { 344.dp.toPx() } + 1, "$state: out of the screen: $text")
        }
    }
}
