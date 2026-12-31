package com.myfamilypal.feature.workouts.sessao

import android.graphics.Bitmap
import androidx.activity.ComponentActivity
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.isRoot
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.fake.SessionSeed
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** The session on a phone on its side with the rest or the clock running (RN-SAU-EXECUCAO-019, SAU-P-47). */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w800dp-h360dp-land-xhdpi")
class LowSessionTest {
    @get:Rule val compose = createAndroidComposeRule<ComponentActivity>()
    private val x by lazy { SessionScreens(compose) }

    private fun SemanticsNodeInteraction.whole(): Rect = fetchSemanticsNode().let {
        assertEquals(it.size.height.toFloat(), it.boundsInWindow.height, 1f, "inteiro na altura")
        assertEquals(it.size.width.toFloat(), it.boundsInWindow.width, 1f, "inteiro na largura")
        it.boundsInWindow
    }

    private fun shot(name: String) = System.getenv("LOW_SHOTS")?.let { dir ->
        File(dir, "$name.png").outputStream().use { compose.onAllNodes(isRoot()).onFirst().captureToImage().asAndroidBitmap().compress(Bitmap.CompressFormat.PNG, 100, it) }
    }

    private fun rest(done: Int = 1) = x.session(x.prepare { (0 until done).fold(sessions.goTo(start(PULL1), 3)) { s, i -> sessions.log(s, 3, i) }.also { drafts.put(it) } })

    private fun clock() {
        SessionSeed.timed(x.w.store)
        x.session(x.prepare { sessions.goTo(start(SessionSeed.CARDIO_CORE), 1).also { drafts.put(it) } })
        compose.onNodeWithText("Iniciar contagem").performClick()
        x.advance(17)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C13 Celular deitado com o descanso correndo, a serie atual aparece inteira sem rolar`() {
        rest()
        shot("descanso-1")
        val load = compose.onNodeWithContentDescription("Carga da série 2", substring = true).whole()
        val reps = compose.onNodeWithContentDescription("Repetições da série 2", substring = true).whole()
        val rest = compose.onNodeWithContentDescription("Menos 15 segundos").whole()
        val skip = compose.onNodeWithText("Pular descanso").whole()
        assertTrue(load.bottom <= rest.top && reps.bottom <= rest.top && rest.bottom <= skip.top, "$load $reps $rest $skip")
        // One line for the top and one for the exercise.
        val step = compose.onNodeWithText("Exercício 4 de", substring = true).whole()
        val back = compose.onNodeWithContentDescription("Sair da execução", substring = true).whole()
        assertTrue(step.top >= back.top && step.bottom <= back.bottom, "$step $back")
        // The shortcuts come after the sets.
        val history = compose.onNodeWithText("Histórico").performScrollTo().whole()
        assertTrue(history.top > compose.onNodeWithText("Adicionar série", substring = true).fetchSemanticsNode().boundsInRoot.top)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C13 Celular deitado, a ultima serie atual rola sozinha para a vista`() {
        rest(done = 2)
        shot("descanso-3a")
        val load = compose.onNodeWithContentDescription("Carga da série 3", substring = true).whole()
        assertTrue(load.bottom <= compose.onNodeWithContentDescription("Menos 15 segundos").whole().top)
    }

    private fun largeRest(name: String) {
        rest()
        shot(name)
        compose.onNodeWithContentDescription("Carga da série 2", substring = true).whole()
        compose.onNodeWithText("Pular descanso").whole()
        compose.onNodeWithContentDescription("Mais 15 segundos").performClick()
        compose.waitForIdle()
        compose.onNodeWithText("Pular descanso").whole().let { skip ->
            compose.onNodeWithText("Pular descanso").performClick()
            compose.waitForIdle()
            assertTrue(skip.height > 0)
        }
        assertEquals(null, x.current.rest)
    }

    @Test
    @Config(fontScale = 1.3f)
    fun `(RF-SAU-EXECUCAO-004) C13 Celular deitado com letra maior, a serie e Pular descanso aparecem inteiros`() = largeRest("descanso-13")

    @Test
    @Config(fontScale = 2f)
    fun `(RF-SAU-EXECUCAO-004) C13 Celular deitado com letra em dobro, a serie e Pular descanso aparecem inteiros`() = largeRest("descanso-2")

    @Test
    @Config(qualifiers = "pt-rBR-w640dp-h360dp-land-xhdpi", fontScale = 2f)
    fun `(RF-SAU-EXECUCAO-004) C13 Celular pequeno deitado com letra em dobro, a serie e Pular descanso aparecem inteiros`() = largeRest("descanso-2-640")

    @Test
    @Config(qualifiers = "pt-rBR-w640dp-h290dp-land-xhdpi", fontScale = 2f)
    fun `(RF-SAU-EXECUCAO-004) C13 Sem lugar para a serie e a faixa, a faixa vem logo depois da serie e rola com ela`() {
        rest()
        shot("descanso-2-290")
        val load = compose.onNodeWithContentDescription("Carga da série 2", substring = true).whole()
        compose.onNodeWithText("Pular descanso").whole()
        fun top(node: SemanticsNodeInteraction) = node.fetchSemanticsNode().positionInRoot.y
        val minus = compose.onNodeWithContentDescription("Menos 15 segundos")
        assertTrue(top(minus) > load.bottom && top(minus) < top(compose.onNodeWithText("3")), "a faixa entre as series 2 e 3")
        minus.performScrollTo().whole()
        compose.onNodeWithText("Pausar").whole()
        compose.onNodeWithText("Pular descanso").whole()
        minus.performClick()
        compose.waitForIdle()
        compose.onNodeWithText("00:45").fetchSemanticsNode()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) Celular deitado com a contagem correndo, a serie atual e as acoes aparecem sem rolar`() {
        clock()
        shot("contagem-1")
        val stop = compose.onNodeWithText("Parar e registrar").whole()
        val pause = compose.onNodeWithText("Pausar").whole()
        assertTrue(pause.bottom <= stop.top)
        compose.onNodeWithText("Cancelar").whole()
    }

    @Test
    @Config(fontScale = 2f)
    fun `(RF-SAU-EXECUCAO-016) Celular deitado com letra em dobro, a contagem se pausa e se registra`() {
        clock()
        shot("contagem-2")
        compose.onNodeWithText("Parar e registrar").whole()
    }
}
