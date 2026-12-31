package com.myfamilypal.feature.workouts.sessao

import android.accessibilityservice.AccessibilityServiceInfo
import android.content.Context
import android.view.View
import android.view.accessibility.AccessibilityManager
import android.view.accessibility.AccessibilityNodeInfo
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.assertTextContains
import androidx.compose.ui.test.hasAnyDescendant
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.isFocused
import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSessionScreen
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import kotlinx.coroutines.runBlocking
import org.junit.Before
import org.junit.Rule
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import kotlin.test.Test
import kotlin.test.assertTrue

/**
 * The end of the rest with a screen reader (RN-SAU-EXECUCAO-005, DIV-2414): when the focus was on a control that goes away
 * with the rest, the panel takes it, instead of leaving TalkBack to jump to "Sair da execução" over the announcement.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w411dp-h914dp-420dpi")
class RestReaderFocusTest {
    @get:Rule val compose = createComposeRule()
    private val world = SessionWorld()
    private val harness = SessionVmHarness(world)
    private lateinit var view: View

    @Before
    fun talkBack() {
        shadowOf(ApplicationProvider.getApplicationContext<Context>().getSystemService(AccessibilityManager::class.java)).apply {
            setEnabledAccessibilityServiceList(listOf(AccessibilityServiceInfo()))
            setEnabled(true)
            setTouchExplorationEnabled(true)
        }
    }

    private fun endOfRest(focus: SemanticsNodeInteraction) {
        harness.open(runBlocking { world.sessions.log(world.sessions.goTo(world.start(PULL1), 3), 3, 0) })
        compose.setContent {
            view = LocalView.current
            MfpTheme { WorkoutSessionScreen(harness.vm) }
        }
        compose.waitForIdle()
        val id = focus.fetchSemanticsNode().id
        compose.runOnIdle { assertTrue(view.accessibilityNodeProvider.performAction(id, AccessibilityNodeInfo.ACTION_ACCESSIBILITY_FOCUS, null), "o leitor de tela no controle") }
        advance(1)
        compose.onNodeWithText("Pular descanso").assertExists()
        advance(120)
        compose.onNodeWithText("Pular descanso").assertDoesNotExist()
    }

    private fun advance(seconds: Long) {
        world.clock.advance(seconds)
        compose.runOnIdle { harness.vm.tick() }
        compose.waitForIdle()
    }

    private fun panelTakesTheFocus() {
        compose.onNodeWithText("DESCANSO ACABOU").assertIsFocused().assertTextContains("Série 2", substring = true)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) Fim do descanso com o leitor de tela no painel`() {
        endOfRest(compose.onNodeWithContentDescription("Mais 15 segundos"))
        panelTakesTheFocus()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) Fim do descanso com o leitor de tela no botao principal`() {
        endOfRest(compose.onNodeWithText("Pular descanso"))
        panelTakesTheFocus()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) Fim do descanso com o leitor de tela em outro lugar so anuncia`() {
        endOfRest(compose.onNodeWithText("Pullover com halter"))
        compose.onNode(isFocused()).assertDoesNotExist()
        compose.onNode(hasAnyDescendant(hasText("DESCANSO ACABOU")) and SemanticsMatcher.keyIsDefined(SemanticsProperties.LiveRegion))
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.LiveRegion, LiveRegionMode.Assertive))
    }
}
