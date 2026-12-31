package com.myfamilypal.feature.workouts.sessao

import androidx.activity.ComponentActivity
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.isRoot
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.testing.SimulatedKeyboard
import com.myfamilypal.feature.workouts.HealthWorld
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsPlanViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsRoute
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.LEGS1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.fake.SessionSeed
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** What the check on the emulator (914 x 411 dp) could not reach with the phone on its side (DIV-2631 and DIV-2632). */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w914dp-h411dp-land-420dpi", fontScale = 2f)
class LandscapeLargeFontTest {
    @get:Rule val compose = createAndroidComposeRule<ComponentActivity>()
    private val x by lazy { SessionScreens(compose) }

    private fun SemanticsNodeInteraction.whole(): Rect = fetchSemanticsNode().let {
        assertEquals(it.size.height.toFloat(), it.boundsInWindow.height, 1f, "inteiro na altura")
        it.boundsInWindow
    }

    private fun timer() {
        SessionSeed.timed(x.w.store)
        x.session(x.prepare { sessions.goTo(start(SessionSeed.CARDIO_CORE), 1).also { drafts.put(it) } })
        compose.onNodeWithText("Iniciar contagem").performClick()
        x.advance(17)
        compose.onNodeWithText("Parar e registrar").whole()
        assertTrue(compose.onNodeWithText("Pausar").performScrollTo().whole().height > 0)
        compose.onNodeWithText("Parar e registrar").whole()
        compose.onNodeWithText("Cancelar").performScrollTo().whole()
        compose.onNodeWithText("Cancelar").performClick()
        compose.waitForIdle()
        compose.onNodeWithText("Iniciar contagem").whole()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C01 Celular deitado com letra em dobro, a contagem se pausa e se registra`() = timer()

    @Test
    @Config(fontScale = 1f)
    fun `(RF-SAU-EXECUCAO-016) C01 Celular deitado, a contagem se pausa e se registra`() = timer()

    @Test
    fun `(RF-SAU-EXECUCAO-005) C01 Celular deitado com letra em dobro, a folha Trocar chega as sugestoes e a busca`() {
        x.session(x.prepare { start(PULL1) })
        compose.runOnIdle { x.vm.openPicker(swap = true) }
        compose.waitForIdle()
        compose.onNodeWithText("Buscar outro exercício").performScrollTo().whole()
        compose.onNodeWithText("Remada baixa no cabo").performScrollTo().whole()
        compose.onNodeWithText("Remada baixa no cabo").performClick()
        compose.waitForIdle()
        assertEquals("Remada baixa no cabo", x.current.exercises.last { it.place == x.current.exercises[0].place }.item.name)
    }

    /** The "Séries" sheet of the plan with a keyboard of 262 dp, which leaves it some 150 dp. */
    private fun setsSheet() {
        val world = HealthWorld()
        val vm = WorkoutsPlanViewModel(world.workouts, world.exercises)
        compose.setContent { MfpTheme { WorkoutsRoute(vm) } }
        compose.waitForIdle()
        val press = world.workout(LEGS1).exercises.first { it.exerciseId == "leg-press-45" }
        compose.runOnIdle { vm.openDay(2); vm.editSets(press.id) }
        compose.waitForIdle()
        val field = compose.onNodeWithContentDescription("Carga da série 2", substring = true)
        field.performScrollTo().performClick()
        compose.runOnIdle { SimulatedKeyboard.show(KEYBOARD) }
        compose.waitForIdle()
        val top = compose.onAllNodes(isRoot()).fetchSemanticsNodes().maxOf { it.size.height } - KEYBOARD
        assertTrue(field.whole().bottom <= top, "serie ${field.whole()}, teclado em $top")
        val done = compose.onNodeWithText("Pronto").performScrollTo().whole()
        assertTrue(done.bottom <= top, "Pronto $done, teclado em $top")
    }

    @Test
    fun `(RF-APP-TELA-002) C04 Folha de series deitada com letra em dobro, o campo fica acima do teclado`() = setsSheet()

    @Test
    @Config(fontScale = 1f)
    fun `(RF-APP-TELA-002) C04 Folha de series deitada, o campo fica acima do teclado`() = setsSheet()

    private companion object {
        const val KEYBOARD = 688
    }
}
