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
import androidx.compose.ui.test.performClick
import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSessionScreen
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.core.testing.SimulatedKeyboard
import kotlinx.coroutines.runBlocking
import org.junit.Before
import org.junit.Rule
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import kotlin.test.Test
import kotlin.test.assertEquals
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

    @Test
    fun `(RF-SAU-EXECUCAO-004) Fim do descanso pede o foco de novo se o leitor de tela pulou para outro lugar`() {
        compose.mainClock.autoAdvance = false
        harness.open(runBlocking { world.sessions.log(world.sessions.goTo(world.start(PULL1), 3), 3, 0) })
        compose.setContent {
            view = LocalView.current
            MfpTheme { WorkoutSessionScreen(harness.vm) }
        }
        compose.mainClock.advanceTimeBy(500)
        readerTo(compose.onNodeWithText("Pular descanso"))
        world.clock.advance(1); compose.runOnUiThread { harness.vm.tick() }
        compose.mainClock.advanceTimeBy(100)
        world.clock.advance(120); compose.runOnUiThread { harness.vm.tick() }
        compose.mainClock.advanceTimeBy(100)
        panelTakesTheFocus()
        readerTo(compose.onNodeWithContentDescription("Sair da execução", substring = true))
        val held = { compose.onAllNodes(isFocused()).fetchSemanticsNodes().isNotEmpty() }
        assertTrue((1..10).any { compose.mainClock.advanceTimeBy(100); !held() }, "o painel solta o foco")
        assertTrue((1..4).any { compose.mainClock.advanceTimeBy(100); held() }, "e o pede de novo")
        panelTakesTheFocus()
        readerTo(compose.onNodeWithText("DESCANSO ACABOU"))
        compose.mainClock.advanceTimeBy(200)
        readerTo(compose.onNodeWithContentDescription("Sair da execução", substring = true))
        repeat(20) {
            compose.mainClock.advanceTimeBy(100)
            panelTakesTheFocus()
        }
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) Botao principal e o mesmo quando o descanso comeca`() {
        harness.open(runBlocking { world.sessions.goTo(world.start(PULL1), 3) })
        compose.setContent { MfpTheme { WorkoutSessionScreen(harness.vm) } }
        compose.waitForIdle()
        val before = compose.onNodeWithText("Registrar série").fetchSemanticsNode().id
        compose.runOnIdle { harness.vm.logCurrent() }
        compose.waitForIdle()
        assertEquals(before, compose.onNodeWithText("Pular descanso").fetchSemanticsNode().id)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) Fechar o teclado nao repete o aviso do fim do descanso`() {
        harness.open(runBlocking { world.sessions.log(world.sessions.goTo(world.start(PULL1), 3), 3, 0) })
        compose.setContent {
            view = LocalView.current
            MfpTheme { WorkoutSessionScreen(harness.vm) }
        }
        compose.onNodeWithContentDescription("Carga da série 2", substring = true).performClick()
        keyboard(SimulatedKeyboard.HEIGHT)
        advance(120)
        val told = hasAnyDescendant(hasText("DESCANSO ACABOU")) and SemanticsMatcher.keyIsDefined(SemanticsProperties.LiveRegion)
        compose.onNode(told).assertExists()
        keyboard(0)
        compose.onNodeWithText("DESCANSO ACABOU").assertExists()
        compose.onNode(told).assertDoesNotExist()
    }

    private fun keyboard(heightPx: Int) {
        compose.runOnIdle { SimulatedKeyboard.show(heightPx) }
        compose.waitForIdle()
    }

    private fun readerTo(node: SemanticsNodeInteraction) {
        val id = node.fetchSemanticsNode().id
        compose.runOnUiThread { assertTrue(view.accessibilityNodeProvider.performAction(id, AccessibilityNodeInfo.ACTION_ACCESSIBILITY_FOCUS, null)) }
    }
}
