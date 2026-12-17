package com.myfamilypal.feature.workouts.sessao

import androidx.activity.ComponentActivity
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.onRoot
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.LoggedSet
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULLOVER
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.THEO
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.THEO_A
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.time.LocalDate

/** The scenarios of Treinos and Exercícios that happen during a session, mocked layer (DEC-261). */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class SessionHistoryScreenTest {
    @get:Rule val compose = createAndroidComposeRule<ComponentActivity>()
    private val x by lazy { SessionScreens(compose) }
    private val pullover = 3

    private fun atPullover() = x.prepare { sessions.goTo(start(PULL1), pullover) }

    private fun save() {
        x.tap("Salvar treino")
        if (x.summary.ui!!.dialog != null) x.tap("Salvar assim")
    }

    @Test
    fun `(RF-SAU-TREINO-007) C01 Registrar sessao na tela`() {
        x.summary(x.prepare { var s = start(PULL1); clock.advance(58 * 60); for (e in 0..6) s = logAll(s, e); s })
        save()
        val saved = x.w.archive.saved.values.single()
        assertEquals(Triple("Puxar 1", LocalDate.of(2026, 12, 8), 58), Triple(saved.workoutName, saved.date, saved.durationMinutes))
        assertEquals("the list shows \"hoje\"", LocalDate.of(2026, 12, 8), x.w.store.workouts.getValue(PULL1).lastSessionOn)
    }

    @Test
    fun `(RF-SAU-TREINO-007) C02 Sessao com ajustes na tela`() {
        val target = x.w.store.workouts.getValue(PULL1).exercises[pullover].sets
        x.session(atPullover())
        x.type("Carga da série 1", "16")
        x.tap("Registrar série")
        assertEquals(16.0, x.current.exercises[pullover].sets[0].loadKg)
        assertEquals("the workout does not change", target, x.w.store.workouts.getValue(PULL1).exercises[pullover].sets)
    }

    @Test
    fun `(RF-SAU-TREINO-007) C03 Dependente com conta vinculada na tela`() {
        x.w.store.viewerId = THEO
        x.session(x.prepare { start(THEO_A, THEO) })
        x.tap("Registrar série")
        assertEquals(THEO, x.current.memberId)
        assertTrue(x.current.exercises[0].sets[0].done)
    }

    @Test
    fun `(RF-SAU-TREINO-013) C03 Descanso do superset na tela`() {
        val w = x.w.store.workouts.getValue(PULL1)
        x.w.store.workouts[PULL1] = w.copy(exercises = w.exercises.mapIndexed { i, e -> if (i == 6) e.copy(restSeconds = 90) else e })
        x.session(x.prepare { sessions.goTo(start(PULL1), 5) })
        x.tap("Registrar série")
        assertNull("no rest between the exercises of the group", x.current.rest)
        x.tap("Registrar série")
        x.sees("02:30")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-005) C02 Durante a execucao na tela`() {
        val open = atPullover()
        x.session(open)
        x.tap("Histórico")
        x.seesPart("Última vez, 2 de dezembro")
        assertEquals("the session goes on", open.id, x.current.id)
        assertTrue(x.navigated.isEmpty())
    }

    @Test
    fun `(RF-SAU-EXERCICIO-006) C01 Recorde na sessao na tela`() {
        x.session(atPullover())
        x.type("Carga da série 1", "16,5")
        x.tap("Registrar série")
        x.sees("Recorde")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-006) C01 Recorde na sessao contado no resumo`() {
        x.summary(x.prepare { logAll(sessions.edit(sessions.goTo(start(PULL1), pullover), pullover, 0, 12, 16.5), pullover) })
        assertEquals(1, x.summary.ui!!.summary.records)
        x.sees("Recordes", "Recorde")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-006) C03 Primeira vez nao e recorde, na sessao`() {
        x.w.store.history.remove(GUILHERME to PULLOVER)
        x.session(atPullover())
        x.type("Carga da série 1", "30")
        x.tap("Registrar série")
        x.doesNotSee("Recorde")
    }

    // Seen on the device: the sheets of the workout are drawn in the screen, and a short one stayed whole behind the keyboard.
    @Test
    fun `a folha da nota fica inteira acima do teclado`() {
        x.session(atPullover())
        x.tap("Nota")
        val keyboard = 900
        compose.runOnIdle {
            val insets = WindowInsetsCompat.Builder().setInsets(WindowInsetsCompat.Type.ime(), Insets.of(0, 0, 0, keyboard)).setVisible(WindowInsetsCompat.Type.ime(), true).build()
            ViewCompat.dispatchApplyWindowInsets(compose.activity.window.decorView, insets)
        }
        compose.waitForIdle()
        val screen = compose.onRoot().fetchSemanticsNode().size.height
        val save = compose.onNode(hasText("Salvar") and hasClickAction()).fetchSemanticsNode().boundsInRoot
        assertTrue("$save, $screen", save.bottom <= screen - keyboard)
    }
}
