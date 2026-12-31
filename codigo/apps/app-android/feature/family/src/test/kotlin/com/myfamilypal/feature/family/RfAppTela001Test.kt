package com.myfamilypal.feature.family

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipe
import com.myfamilypal.core.designsystem.components.MfpNavigationSuite
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.SimulatedKeyboard
import com.myfamilypal.feature.family.adapters.inbound.AddMemberRoute
import com.myfamilypal.feature.family.adapters.inbound.AddMemberViewModel
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertTrue

/** RF-APP-TELA-001 C07 in "Adicionar membro": the phone on its side (RN-APP-TELA-002, DEC-2542). */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w844dp-h390dp-land-notnight-xhdpi")
class RfAppTela001Test {
    @get:Rule val compose = createComposeRule()

    private fun keyboard(heightPx: Int) {
        compose.runOnIdle { SimulatedKeyboard.show(heightPx) }
        compose.waitForIdle()
    }

    private fun SemanticsNodeInteraction.whole() = fetchSemanticsNode().let { it.boundsInWindow.height == it.size.height.toFloat() }
    private fun action() = compose.onNodeWithText("Compartilhar convite")
    private fun name(text: String) = compose.onNode(hasSetTextAction().and(hasText(text)))

    @Test
    fun `(RF-APP-TELA-001) C07 Celular deitado`() {
        val viewModel = AddMemberViewModel(World().useCases, testConfig)
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides NoNavigation) {
                MfpTheme { MfpNavigationSuite(destinations = emptyList(), selected = null, onSelect = {}, showTabBar = false) { AddMemberRoute(viewModel) } }
            }
        }
        compose.waitForIdle()
        val footer = action().fetchSemanticsNode().boundsInWindow

        val field = name("Como a família vai ver")
        field.performScrollTo().performClick()
        keyboard(KEYBOARD)
        val top = compose.onRoot().fetchSemanticsNode().size.height - KEYBOARD
        assertTrue(field.whole() && field.fetchSemanticsNode().boundsInWindow.bottom <= top, "o campo Nome inteiro acima do teclado")
        assertTrue(compose.onNodeWithText("Nome").whole(), "o rotulo inteiro")
        assertTrue(!action().whole(), "a acao saiu do rodape")
        field.performTextInput("Rafa")

        repeat(8) { compose.onRoot().performTouchInput { swipe(Offset(centerX, 360f), Offset(centerX, 140f), 200) } }
        compose.waitForIdle()
        assertTrue(action().whole() && action().fetchSemanticsNode().boundsInWindow.bottom <= top, "a acao no fim da rolagem")

        keyboard(0)
        assertEquals(footer, action().fetchSemanticsNode().boundsInWindow, "a acao volta ao rodape")
        name("Rafa").assertExists()

        name("Rafa").performScrollTo().performClick()
        keyboard(KEYBOARD)
        action().performScrollTo().performClick()
        compose.waitForIdle()
        assertNotNull(shadowOf(RuntimeEnvironment.getApplication()).nextStartedActivity, "funciona no primeiro toque")
    }

    private object NoNavigation : MfpNavigator {
        override fun navigate(route: MfpRoute) = Unit
        override fun back() = Unit
    }

    private companion object {
        /** The keyboard of a phone on its side: about half of the 390 dp, at 2x. */
        const val KEYBOARD = 400
    }
}
