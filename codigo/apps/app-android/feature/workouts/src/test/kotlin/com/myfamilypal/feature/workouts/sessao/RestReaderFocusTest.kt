package com.myfamilypal.feature.workouts.sessao

import android.accessibilityservice.AccessibilityServiceInfo
import android.content.Context
import android.view.View
import android.view.accessibility.AccessibilityManager
import android.view.accessibility.AccessibilityNodeInfo
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.foundation.layout.imePadding
import androidx.compose.ui.test.swipeUp
import androidx.compose.ui.test.assertCountEquals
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
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.performTextReplacement
import androidx.compose.ui.test.performImeAction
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

    /** The end of the rest, and TalkBack that went to the first control of the screen. */
    private fun jumped() {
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
        jumped()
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

    @Test
    fun `(RF-SAU-EXECUCAO-004) Pedido de foco para quando a pessoa ja foi para outro controle`() {
        jumped()
        compose.mainClock.advanceTimeBy(200)
        readerTo(compose.onNodeWithText("Pullover com halter"))
        repeat(20) {
            compose.mainClock.advanceTimeBy(100)
            panelTakesTheFocus()
        }
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) Toque que comeca em Pular descanso nao registra a serie se o descanso acaba`() {
        harness.open(runBlocking { world.sessions.log(world.sessions.goTo(world.start(PULL1), 3), 3, 0) })
        compose.setContent { MfpTheme { WorkoutSessionScreen(harness.vm) } }
        val at = compose.onNodeWithText("Pular descanso").fetchSemanticsNode().boundsInRoot.center
        compose.onRoot().performTouchInput { down(at) }
        advance(120)
        compose.onNodeWithText("Registrar série").assertExists()
        compose.onRoot().performTouchInput { up() }
        compose.waitForIdle()
        assertEquals(1, done())
        compose.onNodeWithText("Registrar série").performClick()
        compose.waitForIdle()
        assertEquals(2, done())
    }

    private fun logWithTheKeyboard(close: () -> Unit) {
        harness.open(runBlocking { world.sessions.goTo(world.start(PULL1), 3) })
        compose.setContent {
            view = LocalView.current
            MfpTheme { WorkoutSessionScreen(harness.vm) }
        }
        val load = compose.onNodeWithContentDescription("Carga da série 1", substring = true)
        load.performClick()
        keyboard(SimulatedKeyboard.HEIGHT)
        load.performTextReplacement("16")
        close()
        compose.waitForIdle()
        assertEquals(1, done())
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) Serie registrada ao fechar o teclado leva o leitor de tela ao botao principal`() {
        logWithTheKeyboard { keyboard(0) }
        compose.onNodeWithText("Pular descanso").assertIsFocused()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) Serie registrada pela tecla do teclado leva o leitor de tela ao botao principal`() {
        logWithTheKeyboard { compose.onNodeWithContentDescription("Carga da série 1", substring = true).performImeAction(); keyboard(0) }
        compose.onNodeWithText("Pular descanso").assertIsFocused()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) Cada serie registrada ao fechar o teclado leva o leitor de tela ao botao principal`() {
        logWithTheKeyboard { keyboard(0) }
        compose.onNodeWithText("Pular descanso").performClick()
        val load = compose.onNodeWithContentDescription("Carga da série 2", substring = true)
        load.performClick()
        load.assertIsFocused()
        keyboard(SimulatedKeyboard.HEIGHT)
        load.performTextReplacement("17")
        keyboard(0)
        assertEquals(2, done())
        compose.onNodeWithText("Pular descanso").assertIsFocused()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) Fechar o teclado sem mudar nada leva o leitor de tela sem lugar ao botao principal`() {
        harness.open(runBlocking { world.sessions.goTo(world.start(PULL1), 3) })
        compose.setContent {
            view = LocalView.current
            MfpTheme { WorkoutSessionScreen(harness.vm) }
        }
        compose.onNodeWithContentDescription("Carga da série 1", substring = true).performClick()
        keyboard(SimulatedKeyboard.HEIGHT)
        keyboard(0)
        settled()
        assertEquals(0, done())
        compose.onNodeWithText("Registrar série").assertIsFocused()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) Fechar o teclado deixa o leitor de tela no controle que a pessoa escolheu`() {
        listOf("Trocar", "Mais ações do exercício").forEachIndexed { i, control ->
            if (i == 0) logWithTheKeyboard { readerTo(compose.onNodeWithContentDescription(control)); keyboard(0) } else {
                compose.onNodeWithText("Pular descanso").performClick()
                val load = compose.onNodeWithContentDescription("Carga da série 2", substring = true)
                load.performClick()
                keyboard(SimulatedKeyboard.HEIGHT)
                load.performTextReplacement("17")
                readerTo(compose.onNodeWithContentDescription(control))
                keyboard(0)
            }
            settled()
            assertEquals(i + 1, done())
            assertTrue(compose.onAllNodes(isFocused() and hasText("Pular descanso")).fetchSemanticsNodes().isEmpty(), control)
        }
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) Fechar o teclado com o leitor de tela em Pular leva ao botao principal`() {
        logWithTheKeyboard { keyboard(0) }
        val load = compose.onNodeWithContentDescription("Carga da série 2", substring = true)
        load.performClick()
        keyboard(SimulatedKeyboard.HEIGHT)
        load.performTextReplacement("17")
        readerTo(compose.onNodeWithContentDescription("Pular descanso"))
        keyboard(0)
        settled()
        assertEquals(2, done())
        compose.onNodeWithText("Pular descanso").assertIsFocused()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) Folha aberta com o teclado aberto fica com o leitor de tela`() {
        harness.open(runBlocking { world.sessions.goTo(world.start(PULL1), 3) })
        compose.setContent {
            view = LocalView.current
            MfpTheme { WorkoutSessionScreen(harness.vm) }
        }
        val behind = { compose.onAllNodes(isFocused() and hasText("Registrar série")).fetchSemanticsNodes().size }
        compose.onNodeWithContentDescription("Carga da série 1", substring = true).performClick()
        keyboard(SimulatedKeyboard.HEIGHT)
        // The sheet is another window, and the keyboard closes when it opens.
        compose.onNodeWithContentDescription("Trocar").performClick()
        keyboard(0)
        settled()
        assertEquals(0, behind(), "com a folha aberta")
        compose.runOnIdle { harness.vm.close() }
        settled()
        assertEquals(0, behind(), "depois de fechar a folha")
    }

    /** DIV-2650: out of touch mode Android hands a cleared focus to the first control, "Sair da execução". */
    @Test
    fun `a refused load closes twice without the first control taking the focus`() {
        lateinit var mode: androidx.compose.ui.input.InputModeManager
        harness.open(runBlocking { world.sessions.goTo(world.start(PULL1), 3) })
        compose.setContent {
            view = LocalView.current
            mode = androidx.compose.ui.platform.LocalInputModeManager.current
            MfpTheme { WorkoutSessionScreen(harness.vm) }
        }
        listOf("1118" to "Mais ações do exercício", "1119" to "Trocar").forEach { (value, control) ->
            val load = compose.onNodeWithContentDescription("Carga da série 1", substring = true)
            load.performClick()
            compose.runOnIdle { assertTrue(mode.requestInputMode(androidx.compose.ui.input.InputMode.Keyboard)) }
            keyboard(SimulatedKeyboard.HEIGHT)
            load.performTextReplacement(value)
            readerTo(compose.onNodeWithContentDescription(control))
            keyboard(0)
            compose.onAllNodes(isFocused()).assertCountEquals(0)
            settled()
            compose.onAllNodes(isFocused()).assertCountEquals(0)
            assertEquals(0, done())
        }
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) Quem segue para outro controle depois de fechar o teclado nao e puxado de volta`() {
        // Before the first look, and between it and the second.
        listOf(400L, 1_300L).forEachIndexed { i, moment ->
            if (i == 0) logWithTheKeyboard { readerTo(compose.onNodeWithContentDescription("Trocar")); closeAndMoveOn(moment) } else {
                compose.mainClock.autoAdvance = true
                compose.onNodeWithText("Pular descanso").performClick()
                val load = compose.onNodeWithContentDescription("Carga da série 2", substring = true)
                load.performClick()
                keyboard(SimulatedKeyboard.HEIGHT)
                load.performTextReplacement("17")
                readerTo(compose.onNodeWithContentDescription("Trocar"))
                closeAndMoveOn(moment)
            }
            assertEquals(i + 1, done())
        }
    }

    private fun closeAndMoveOn(moment: Long) {
        compose.mainClock.advanceTimeBy(300)
        compose.mainClock.autoAdvance = false
        compose.runOnUiThread { SimulatedKeyboard.show(0) }
        compose.mainClock.advanceTimeBy(moment)
        val chosen = compose.onNodeWithContentDescription("Mais ações do exercício").fetchSemanticsNode().id
        readerTo(compose.onNodeWithContentDescription("Mais ações do exercício"))
        repeat(25) {
            compose.mainClock.advanceTimeBy(100)
            compose.onAllNodes(isFocused()).assertCountEquals(0)
        }
        assertTrue(compose.runOnUiThread { view.accessibilityNodeProvider.createAccessibilityNodeInfo(chosen)!!.isAccessibilityFocused })
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) Folha aberta logo depois de registrar pelo teclado nao tira a vez do botao principal`() {
        lateinit var mode: androidx.compose.ui.input.InputModeManager
        harness.open(runBlocking { world.sessions.goTo(world.start(PULL1), 3) })
        compose.setContent {
            view = LocalView.current
            mode = androidx.compose.ui.platform.LocalInputModeManager.current
            MfpTheme { WorkoutSessionScreen(harness.vm) }
        }
        val load = compose.onNodeWithContentDescription("Carga da série 1", substring = true)
        load.performClick()
        compose.runOnIdle { assertTrue(mode.requestInputMode(androidx.compose.ui.input.InputMode.Keyboard)) }
        keyboard(SimulatedKeyboard.HEIGHT)
        load.performTextReplacement("16")
        compose.mainClock.autoAdvance = false
        compose.runOnUiThread { SimulatedKeyboard.show(0) }
        compose.mainClock.advanceTimeBy(300)
        assertEquals(1, done())
        compose.runOnUiThread { harness.vm.openMenu() }
        compose.mainClock.advanceTimeBy(2_800)
        compose.runOnUiThread { harness.vm.close() }
        compose.mainClock.advanceTimeBy(2_800)
        compose.onNodeWithText("Pular descanso").assertIsFocused()
    }

    /** DIV-2650: as the keyboard closes TalkBack itself leaves the control for the field, which goes away. */
    @Test
    fun `(RF-SAU-EXECUCAO-004) O leitor de tela que o TalkBack tirou do controle escolhido volta a ele com a pagina rolada`() {
        harness.open(runBlocking { world.sessions.goTo(world.start(PULL1), 3) })
        compose.setContent {
            view = LocalView.current
            MfpTheme { androidx.compose.foundation.layout.Box(androidx.compose.ui.Modifier.imePadding()) { WorkoutSessionScreen(harness.vm) } }
        }
        val name = { compose.onNodeWithText("Pullover com halter").fetchSemanticsNode().positionInRoot.y }
        val top = name()
        listOf("Mais ações do exercício", "Trocar").forEachIndexed { i, control ->
            compose.mainClock.autoAdvance = true
            if (i > 0) compose.onNodeWithText("Pular descanso").performClick()
            val load = compose.onNodeWithContentDescription("Carga da série ${i + 1}", substring = true)
            load.performClick()
            keyboard(SimulatedKeyboard.HEIGHT)
            load.performTextReplacement("1118")
            keyboard(0)
            settled()
            load.performClick()
            keyboard(SimulatedKeyboard.HEIGHT)
            load.performTextReplacement("118")
            compose.onNodeWithText("Pullover com halter").performTouchInput { swipeUp(startY = 0f, endY = -400f) }
            compose.waitForIdle()
            assertTrue(name() < top, "a página rolou")
            val chosen = compose.onNodeWithContentDescription(control).fetchSemanticsNode().id
            readerTo(compose.onNodeWithContentDescription(control))
            compose.mainClock.advanceTimeBy(300)
            val field = load.fetchSemanticsNode().id
            compose.mainClock.autoAdvance = false
            compose.runOnUiThread {
                SimulatedKeyboard.show(0)
                assertTrue(view.accessibilityNodeProvider.performAction(field, AccessibilityNodeInfo.ACTION_ACCESSIBILITY_FOCUS, null))
            }
            compose.mainClock.advanceTimeBy(300)
            assertEquals(i + 1, done())
            repeat(25) {
                compose.mainClock.advanceTimeBy(100)
                compose.onAllNodes(isFocused()).assertCountEquals(0)
            }
            assertTrue(compose.runOnUiThread { view.accessibilityNodeProvider.createAccessibilityNodeInfo(chosen)!!.isAccessibilityFocused }, control)
        }
    }

    /** The field stays when nothing was typed, so the person can go back to it. */
    @Test
    fun `(RF-SAU-EXECUCAO-004) Quem insiste em voltar ao campo depois de fechar o teclado fica nele`() {
        harness.open(runBlocking { world.sessions.goTo(world.start(PULL1), 3) })
        compose.setContent {
            view = LocalView.current
            MfpTheme { WorkoutSessionScreen(harness.vm) }
        }
        val load = compose.onNodeWithContentDescription("Carga da série 1", substring = true)
        load.performClick()
        keyboard(SimulatedKeyboard.HEIGHT)
        val field = load.fetchSemanticsNode().id
        val chosen = compose.onNodeWithContentDescription("Trocar").fetchSemanticsNode().id
        readerTo(compose.onNodeWithContentDescription("Trocar"))
        compose.mainClock.advanceTimeBy(300)
        compose.mainClock.autoAdvance = false
        compose.runOnUiThread { SimulatedKeyboard.show(0) }
        compose.mainClock.advanceTimeBy(50)
        val readerAt = { id: Int -> compose.runOnUiThread { view.accessibilityNodeProvider.createAccessibilityNodeInfo(id)!!.isAccessibilityFocused } }
        repeat(2) {
            readerTo(load)
            compose.mainClock.advanceTimeBy(200)
            assertTrue(readerAt(chosen), "volta ao controle escolhido")
        }
        readerTo(load)
        repeat(25) {
            compose.mainClock.advanceTimeBy(100)
            assertTrue(readerAt(field), "fica no campo")
        }
        assertEquals(0, done())
    }

    /** DIV-2650: with nothing changed the field stays, and TalkBack may be left without a place though the app still sees it there. */
    private fun closeAfterTheRest(lost: Boolean) {
        endOfRest(compose.onNodeWithText("Pullover com halter"))
        val load = compose.onNodeWithContentDescription("Carga da série 2", substring = true)
        load.performClick()
        readerTo(load)
        keyboard(SimulatedKeyboard.HEIGHT)
        val field = load.fetchSemanticsNode().id
        keyboard(0)
        if (lost) compose.runOnUiThread { view.accessibilityNodeProvider.performAction(field, AccessibilityNodeInfo.ACTION_CLEAR_ACCESSIBILITY_FOCUS, null) }
        settled()
        assertEquals(1, done())
        compose.onNodeWithText("Registrar série").assertIsFocused()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) Fechar o teclado com o descanso acabado leva o leitor de tela sem lugar ao botao principal`() = closeAfterTheRest(lost = true)

    @Test
    fun `(RF-SAU-EXECUCAO-004) Fechar o teclado com o descanso acabado leva o leitor de tela do campo ao botao principal`() = closeAfterTheRest(lost = false)

    @Test
    fun `(RF-SAU-EXECUCAO-004) Quem estava numa tecla e segue para outro controle nao e puxado para o botao principal`() {
        harness.open(runBlocking { world.sessions.goTo(world.start(PULL1), 3) })
        compose.setContent {
            view = LocalView.current
            MfpTheme { WorkoutSessionScreen(harness.vm) }
        }
        val load = compose.onNodeWithContentDescription("Carga da série 1", substring = true)
        load.performClick()
        keyboard(SimulatedKeyboard.HEIGHT)
        load.performTextReplacement("16")
        compose.mainClock.advanceTimeBy(300)
        compose.mainClock.autoAdvance = false
        compose.runOnUiThread { SimulatedKeyboard.show(0) }
        compose.mainClock.advanceTimeBy(500)
        assertEquals(1, done())
        val held = { compose.onAllNodes(isFocused()).fetchSemanticsNodes().isNotEmpty() }
        assertTrue(held(), "o botão principal pede o foco")
        readerTo(compose.onNodeWithContentDescription("Mais ações do exercício"))
        repeat(25) {
            compose.mainClock.advanceTimeBy(100)
            assertTrue(held(), "e não o pede de novo")
        }
    }

    @Test
    @Config(qualifiers = "pt-rBR-w411dp-h640dp-420dpi")
    fun `(RF-SAU-EXECUCAO-004) Salto para o primeiro controle a vista com a pagina bem rolada nao fica la`() {
        harness.open(runBlocking { world.sessions.goTo(world.start(PULL1), 3) })
        compose.setContent {
            view = LocalView.current
            MfpTheme { androidx.compose.foundation.layout.Box(androidx.compose.ui.Modifier.imePadding()) { WorkoutSessionScreen(harness.vm) } }
        }
        val load = compose.onNodeWithContentDescription("Carga da série 1", substring = true)
        load.performClick()
        keyboard(SimulatedKeyboard.HEIGHT)
        load.performTextReplacement("118")
        val name = compose.onNodeWithText("Pullover com halter")
        name.performTouchInput { swipeUp(startY = 0f, endY = -500f) }
        compose.mainClock.advanceTimeBy(300)
        assertTrue(name.fetchSemanticsNode().positionOnScreen.y < compose.onNodeWithContentDescription("Sair da execução", substring = true).fetchSemanticsNode().positionOnScreen.y, "o nome está atrás do cabeçalho")
        compose.mainClock.autoAdvance = false
        // The reader was on a key: TalkBack has no place to go back to.
        compose.runOnUiThread { SimulatedKeyboard.show(0) }
        compose.mainClock.advanceTimeBy(50)
        readerTo(compose.onNodeWithContentDescription("Sair da execução", substring = true))
        // It lets the focus go and asks for it again, which it does only while the reader is where TalkBack jumps to.
        val held = (1..15).map { compose.mainClock.advanceTimeBy(100); compose.onAllNodes(isFocused()).fetchSemanticsNodes().isNotEmpty() }
        assertEquals(1, done())
        assertTrue(false in held.dropWhile { !it }, "o botão principal pede o foco de novo")
        compose.onNodeWithText("Pular descanso").assertIsFocused()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) Quem vai de proposito a Sair da execucao depois de fechar o teclado fica la`() {
        harness.open(runBlocking { world.sessions.goTo(world.start(PULL1), 3) })
        compose.setContent {
            view = LocalView.current
            MfpTheme { WorkoutSessionScreen(harness.vm) }
        }
        val load = compose.onNodeWithContentDescription("Carga da série 1", substring = true)
        load.performClick()
        keyboard(SimulatedKeyboard.HEIGHT)
        load.performTextReplacement("118")
        readerTo(compose.onNodeWithContentDescription("Trocar"))
        compose.mainClock.advanceTimeBy(300)
        compose.mainClock.autoAdvance = false
        compose.runOnUiThread { SimulatedKeyboard.show(0) }
        compose.mainClock.advanceTimeBy(700)
        assertEquals(1, done())
        val exit = compose.onNodeWithContentDescription("Sair da execução", substring = true)
        val id = exit.fetchSemanticsNode().id
        readerTo(exit)
        repeat(20) {
            compose.mainClock.advanceTimeBy(100)
            assertTrue(compose.runOnUiThread { view.accessibilityNodeProvider.createAccessibilityNodeInfo(id)!!.isAccessibilityFocused })
            compose.onAllNodes(isFocused()).assertCountEquals(0)
        }
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) Fechar o teclado sem mudar nada com o leitor de tela em Pular leva ao botao principal`() {
        logWithTheKeyboard { keyboard(0) }
        compose.onNodeWithContentDescription("Carga da série 2", substring = true).performClick()
        keyboard(SimulatedKeyboard.HEIGHT)
        readerTo(compose.onNodeWithContentDescription("Pular descanso"))
        keyboard(0)
        settled()
        assertEquals(1, done())
        compose.onNodeWithText("Pular descanso").assertIsFocused()
    }

    private fun settled() {
        compose.mainClock.advanceTimeBy(2_100)
        compose.waitForIdle()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) Sem leitor de tela o foco nao vai ao botao principal`() {
        shadowOf(ApplicationProvider.getApplicationContext<Context>().getSystemService(AccessibilityManager::class.java)).setTouchExplorationEnabled(false)
        logWithTheKeyboard { keyboard(0) }
        compose.onNode(isFocused()).assertDoesNotExist()
    }

    private fun done() = runBlocking { world.drafts.byId("session-1") }!!.exercises[3].doneSets

    private fun keyboard(heightPx: Int) {
        // What the person does with the keyboard open takes longer than two looks of the app at where the reader is.
        if (heightPx == 0) compose.mainClock.advanceTimeBy(300)
        compose.runOnIdle { SimulatedKeyboard.show(heightPx) }
        compose.waitForIdle()
    }

    private fun readerTo(node: SemanticsNodeInteraction) {
        val id = node.fetchSemanticsNode().id
        compose.runOnUiThread { assertTrue(view.accessibilityNodeProvider.performAction(id, AccessibilityNodeInfo.ACTION_ACCESSIBILITY_FOCUS, null)) }
    }
}
