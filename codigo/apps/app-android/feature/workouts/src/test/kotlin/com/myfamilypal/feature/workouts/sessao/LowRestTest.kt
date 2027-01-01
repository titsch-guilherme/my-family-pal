package com.myfamilypal.feature.workouts.sessao

import kotlin.test.assertFalse
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.click
import androidx.compose.ui.test.isRoot
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTouchInput
import com.myfamilypal.core.designsystem.components.MfpNavigationSuite
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSessionScreen
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/**
 * The rest on a phone on its side (RF-SAU-EXECUCAO-004, DIV-2493, DEC-2413): the sets show, and no tap moves a button of
 * the strip nor changes its height. With the real text sizes, which decide what fits.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class LowRestTest {
    @get:Rule val compose = createComposeRule()
    private val pullover = 3
    private val world = SessionWorld()
    private val harness = SessionVmHarness(world)

    private fun SemanticsNodeInteraction.box(): Rect = fetchSemanticsNode().let {
        assertEquals(it.size.height.toFloat(), it.boundsInWindow.height, "inteiro na altura")
        assertEquals(it.size.width.toFloat(), it.boundsInWindow.width, "inteiro na largura")
        it.boundsInWindow
    }
    private fun label(text: String) = compose.onNodeWithContentDescription(text)
    private fun text(text: String) = compose.onNodeWithText(text)
    private fun tapAt(at: Offset) {
        compose.onAllNodes(isRoot()).onFirst().performTouchInput { click(at) }
        compose.waitForIdle()
    }
    private fun buttons(pause: String) = listOf(
        label("Menos 15 segundos").box(), label("Mais 15 segundos").box(), text(pause).box().topLeft, text("Pular descanso").box(), label("Trocar").box(),
    )

    private fun SemanticsNodeInteraction.layout(): TextLayoutResult = mutableListOf<TextLayoutResult>().also { fetchSemanticsNode().config[SemanticsActions.GetTextLayoutResult].action!!(it) }.first()

    private fun unlabelled() {
        text("DESCANSO").assertDoesNotExist()
        label("Descanso 01:00").box()
    }

    private fun check() {
        harness.open(runBlocking { world.sessions.log(world.sessions.goTo(world.start(PULL1), pullover), pullover, 0) })
        compose.setContent {
            MfpTheme {
                MfpNavigationSuite(destinations = emptyList(), selected = null, onSelect = {}, showTabBar = false) { WorkoutSessionScreen(harness.vm) }
            }
        }
        compose.waitForIdle()
        val start = buttons("Pausar")
        // SAU-P-57: the word is whole or it is not there, and then the reader says it with the time.
        assertFalse(text("DESCANSO").also { it.box() }.layout().isLineEllipsized(0))
        val plus = label("Mais 15 segundos").box().center
        tapAt(plus)
        text("Usar 1:15 sempre").box()
        assertEquals(start, buttons("Pausar"), "depois do primeiro toque")
        tapAt(plus)
        text("01:30").assertIsDisplayed()
        text("Usar 1:30 sempre").box()
        assertEquals(start, buttons("Pausar"), "depois do segundo toque")

        text("Pausar").performClick()
        compose.waitForIdle()
        assertEquals(start, buttons("Retomar"), "em pausa")
        val set = compose.onNodeWithContentDescription("Carga da série 2", substring = true).performScrollTo().box()
        assertTrue(set.bottom <= start.first().let { it as Rect }.top, "serie $set, descanso ${start.first()}")
    }

    @Test
    @Config(sdk = [36], qualifiers = "pt-rBR-w844dp-h390dp-land-xhdpi")
    fun `(RF-SAU-EXECUCAO-004) Celular deitado, os botoes do descanso nao saem do lugar e a serie aparece`() = check()

    @Test
    @Config(sdk = [36], qualifiers = "pt-rBR-w740dp-h360dp-land-xhdpi")
    fun `(RF-SAU-EXECUCAO-004) Celular medio deitado, os botoes do descanso nao saem do lugar e a serie aparece`() = check()

    @Test
    @Config(sdk = [36], qualifiers = "pt-rBR-w640dp-h360dp-land-xhdpi")
    fun `(RF-SAU-EXECUCAO-004) Celular pequeno deitado, os botoes do descanso nao saem do lugar e a serie aparece`() = check()

    @Test
    @Config(sdk = [36], qualifiers = "pt-rBR-w740dp-h360dp-land-xhdpi", fontScale = 1.3f)
    fun `(RF-SAU-EXECUCAO-004) Celular deitado com letra maior, os botoes do descanso nao saem do lugar`() = check()

    @Test
    @Config(sdk = [36], qualifiers = "pt-rBR-w844dp-h390dp-land-xhdpi", fontScale = 2f)
    fun `(RF-SAU-EXECUCAO-004) Celular deitado com letra em dobro, os botoes do descanso nao saem do lugar`() = check()

    @Test
    @Config(sdk = [36], qualifiers = "pt-rBR-w640dp-h360dp-land-xhdpi", fontScale = 2f)
    fun `(RF-SAU-EXECUCAO-004) Celular pequeno deitado com letra em dobro, o rotulo que nao cabe some e o tempo fica`() {
        harness.open(runBlocking { world.sessions.log(world.sessions.goTo(world.start(PULL1), pullover), pullover, 0) })
        compose.setContent { MfpTheme { MfpNavigationSuite(destinations = emptyList(), selected = null, onSelect = {}, showTabBar = false) { WorkoutSessionScreen(harness.vm) } } }
        compose.waitForIdle()
        unlabelled()
    }
}
