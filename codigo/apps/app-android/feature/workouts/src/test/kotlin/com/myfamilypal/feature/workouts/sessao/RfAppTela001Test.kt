package com.myfamilypal.feature.workouts.sessao

import android.graphics.Insets
import android.view.View
import android.view.WindowInsets
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isRoot
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import com.myfamilypal.core.designsystem.components.MfpNavigationSuite
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.testing.SimulatedKeyboard
import com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSessionScreen
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertTrue

/** RF-APP-TELA-001 in the workout: the set being edited while the rest counts (RN-APP-TELA-003). */
@RunWith(RobolectricTestRunner::class)
class RfAppTela001Test {
    @get:Rule val compose = createComposeRule()
    private val pullover = 3
    private val world = SessionWorld()
    private val harness = SessionVmHarness(world)
    private lateinit var view: View

    private fun resting() = show(runBlocking { world.sessions.log(world.sessions.goTo(world.start(PULL1), pullover), pullover, 0) })

    private fun show(session: WorkoutSession) {
        harness.open(session)
        compose.setContent {
            view = LocalView.current
            MfpTheme {
                MfpNavigationSuite(destinations = emptyList(), selected = null, onSelect = {}, showTabBar = false) { WorkoutSessionScreen(harness.vm) }
            }
        }
        compose.waitForIdle()
    }

    /** The status bar takes from the same height as the keyboard. */
    private fun phone(keyboardPx: Int) = view.rootView.dispatchApplyWindowInsets(
        WindowInsets.Builder()
            .setInsets(WindowInsets.Type.statusBars(), Insets.of(0, 63, 0, 0))
            .setInsets(WindowInsets.Type.ime(), Insets.of(0, 0, 0, keyboardPx))
            .setVisible(WindowInsets.Type.ime(), keyboardPx > 0)
            .build(),
    )

    private fun keyboard(heightPx: Int) {
        compose.runOnIdle { SimulatedKeyboard.show(heightPx) }
        compose.waitForIdle()
    }

    private fun load() = compose.onNodeWithContentDescription("Carga da série 2", substring = true)
    private fun SemanticsNodeInteraction.box() = fetchSemanticsNode().let { assertEquals(it.size.height.toFloat(), it.boundsInWindow.height, "inteiro"); it.boundsInWindow }

    @Test
    @Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-xhdpi")
    fun `(RF-APP-TELA-001) C03 Serie do treino durante o descanso`() {
        resting()
        compose.onNodeWithText("Pular descanso").assertIsDisplayed()
        load().performClick()
        keyboard(SimulatedKeyboard.HEIGHT)

        val top = compose.onAllNodes(isRoot()).onFirst().fetchSemanticsNode().size.height - SimulatedKeyboard.HEIGHT
        val field = load().box()
        val rest = compose.onNodeWithText("DESCANSO").box()
        val log = compose.onNodeWithText("Registrar série").box()
        assertTrue(field.bottom <= rest.top && rest.bottom <= log.top && log.bottom <= top, "serie $field, descanso $rest, acao $log, teclado $top")
        compose.onNodeWithContentDescription("Pular descanso").assertIsDisplayed()
        compose.onAllNodes(hasText("+15 s")).fetchSemanticsNodes().let { assertTrue(it.isEmpty(), "uma linha, sem os ajustes") }

        compose.onNodeWithText("01:00").assertIsDisplayed()
        world.clock.advance(2)
        compose.runOnIdle { harness.vm.tick() }
        compose.onNodeWithText("00:58").assertIsDisplayed()

        keyboard(0)
        compose.onNodeWithText("Pular descanso").assertIsDisplayed()
    }

    @Test
    @Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-xhdpi")
    fun `(RF-APP-TELA-001) C03 Registrar no primeiro toque durante o descanso`() {
        resting()
        load().performClick()
        keyboard(SimulatedKeyboard.HEIGHT)
        compose.onNodeWithText("Registrar série").performClick()
        compose.waitForIdle()
        val s = assertNotNull(runBlocking { world.drafts.byId("session-1") })
        assertEquals(2, s.exercises[pullover].doneSets)
    }

    @Test
    @Config(sdk = [36], qualifiers = "pt-rBR-w360dp-h640dp-xhdpi", fontScale = 2f)
    fun `(RF-APP-TELA-001) C05 Sem espaco o descanso some antes do campo e da acao`() {
        resting()
        load().performScrollTo().performClick()
        keyboard(SimulatedKeyboard.HEIGHT)
        compose.onNodeWithText("DESCANSO").assertDoesNotExist()
        load().box()
        compose.onNodeWithText("Registrar série").box()
    }

    @Test
    @Config(sdk = [36], qualifiers = "pt-rBR-w844dp-h390dp-land-xhdpi")
    fun `(RF-APP-TELA-001) C07 Celular deitado, a serie fica visivel e a acao se alcanca rolando`() {
        show(runBlocking { world.sessions.skipRest(world.sessions.log(world.sessions.goTo(world.start(PULL1), pullover), pullover, 0)) })
        load().performScrollTo().performClick()
        keyboard(400)
        val top = compose.onAllNodes(isRoot()).onFirst().fetchSemanticsNode().size.height - 400
        assertTrue(load().box().bottom <= top, "a serie acima do teclado")
        compose.onNodeWithText("Registrar série").performScrollTo().performClick()
        compose.waitForIdle()
        val s = assertNotNull(runBlocking { world.drafts.byId("session-1") })
        assertEquals(2, s.exercises[pullover].doneSets)
    }

    /** 914 x 411 dp with a status bar and a keyboard of 262 dp: the bar of the workout alone takes what is left. */
    private fun lowPhone(steps: Int) {
        val keyboard = 688
        resting()
        compose.runOnIdle { phone(0) }
        load().performScrollTo().performClick()
        compose.mainClock.autoAdvance = false
        (1..steps).forEach {
            compose.runOnUiThread { phone(keyboard * it / steps) }
            compose.mainClock.advanceTimeByFrame()
        }
        compose.mainClock.autoAdvance = true
        compose.waitForIdle()
        val top = compose.onAllNodes(isRoot()).onFirst().fetchSemanticsNode().size.height - keyboard
        assertTrue(load().box().bottom <= top, "a serie acima do teclado: ${load().box()}, teclado em $top")
        compose.onNodeWithText("Registrar série").performScrollTo().performClick()
        compose.waitForIdle()
        assertEquals(2, assertNotNull(runBlocking { world.drafts.byId("session-1") }).exercises[pullover].doneSets)
    }

    @Test
    @Config(sdk = [36], qualifiers = "pt-rBR-w914dp-h411dp-land-420dpi")
    fun `(RF-APP-TELA-001) C07 Celular deitado no descanso, o teclado que abre de uma vez nao cobre a serie`() = lowPhone(steps = 1)

    @Test
    @Config(sdk = [36], qualifiers = "pt-rBR-w914dp-h411dp-land-420dpi")
    fun `(RF-APP-TELA-001) C07 Celular deitado no descanso, o teclado que sobe aos poucos nao cobre a serie`() = lowPhone(steps = 18)
}
