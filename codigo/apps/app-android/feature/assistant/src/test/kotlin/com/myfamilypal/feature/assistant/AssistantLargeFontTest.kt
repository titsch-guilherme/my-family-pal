package com.myfamilypal.feature.assistant

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.assistant.fake.PrototypeConversations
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
}
