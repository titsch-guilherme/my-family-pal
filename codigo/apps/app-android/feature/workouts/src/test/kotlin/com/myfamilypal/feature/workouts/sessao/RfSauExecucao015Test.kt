package com.myfamilypal.feature.workouts.sessao

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import com.myfamilypal.core.designsystem.components.MFP_SESSION_BAR_TAG
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.adapters.inbound.session.SessionBarViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutAboveNavigation
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.THEO
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.THEO_A
import java.util.Locale
import kotlin.test.assertEquals
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.test.TestCoroutineScheduler
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.setMain
import org.junit.After
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

/** RF-SAU-EXECUCAO-015, mocked layer: the card of the workout in progress over the session kept on the device. */
@OptIn(ExperimentalCoroutinesApi::class)
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp")
class RfSauExecucao015Test {
    @get:Rule val compose = createComposeRule()

    private val w = SessionWorld()
    private val scheduler = TestCoroutineScheduler()
    private val navigated = mutableListOf<MfpRoute>()
    private var route by mutableStateOf<MfpRoute>(MfpRoute.Home)

    private val navigator = object : MfpNavigator {
        override fun navigate(route: MfpRoute) { navigated += route }
        override fun replace(route: MfpRoute) = Unit
        override fun back() = Unit
    }

    @Before
    fun main() {
        Locale.setDefault(Locale.forLanguageTag("pt-BR"))
        Dispatchers.setMain(UnconfinedTestDispatcher(scheduler))
    }

    @After
    fun noMain() = Dispatchers.resetMain()

    private fun session(block: suspend SessionWorld.() -> WorkoutSession): WorkoutSession = runBlocking { w.block() }

    /** Puxar 1 for 12:04, on the exercise 3 of 7. */
    private fun puxar(): WorkoutSession = session { sessions.goTo(start(), 2) }.also { w.clock.advance(724) }

    private fun show() {
        val vm = SessionBarViewModel(w.sessions)
        val above = WorkoutAboveNavigation { vm }
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides navigator) { MfpTheme { if (above.shows(route)) above.Content() } }
        }
        compose.waitForIdle()
    }

    private fun sees(vararg texts: String) = texts.forEach { compose.onNodeWithText(it, useUnmergedTree = true).assertIsDisplayed() }

    private fun cards(n: Int) = compose.onAllNodesWithTag(MFP_SESSION_BAR_TAG).assertCountEquals(n)

    private fun passes(seconds: Int) {
        repeat(seconds) {
            w.clock.advance(1)
            scheduler.advanceTimeBy(1_000)
            scheduler.runCurrent()
        }
        compose.waitForIdle()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-015) C01 Cartão Continuar`() {
        val s = puxar()
        show()
        sees("Puxar 1", "12:04 · Exercício 3 de 7", "Continuar")
        passes(2)
        sees("12:06 · Exercício 3 de 7")
        compose.onNodeWithTag(MFP_SESSION_BAR_TAG).performClick()
        assertEquals(listOf<MfpRoute>(MfpRoute.WorkoutSession(memberId = s.memberId)), navigated)
    }

    @Test
    fun `(RF-IA-TREINO-001) C03 no assistente, a faixa é a da conversa`() {
        puxar()
        show()
        cards(1)
        route = MfpRoute.Assistant
        compose.waitForIdle()
        cards(0)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-015) C01 Treino livre ainda sem exercícios`() {
        session { start(workoutId = null) }
        show()
        sees("Treino livre", "0:00 · nenhum exercício ainda")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-015) C02 Onde não aparece`() {
        puxar()
        show()
        cards(1)
        route = MfpRoute.Workouts
        compose.waitForIdle()
        cards(0)
        route = MfpRoute.Goals
        compose.waitForIdle()
        cards(1)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-015) C02 sem treino em andamento não há cartão, e ele sai quando o treino acaba`() {
        show()
        cards(0)
        val s = puxar()
        scheduler.runCurrent()
        compose.waitForIdle()
        cards(1)
        runBlocking { w.sessions.discard(s.id) }
        compose.waitForIdle()
        cards(0)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-015) C03 Descanso correndo`() {
        val s = session { sessions.log(sessions.goTo(start(), 2), 2, 0) }
        w.clock.advance(s.rest!!.totalSeconds - 45L)
        show()
        sees("Descanso 0:45 · Exercício 3 de 7")
        passes(1)
        sees("Descanso 0:44 · Exercício 3 de 7")
        passes(44)
        // The rest is over and the execution is not open: the card goes back to the time of the workout.
        val time = s.rest!!.totalSeconds
        sees("%d:%02d · Exercício 3 de 7".format(time / 60, time % 60))
    }

    @Test
    fun `(RF-SAU-EXECUCAO-015) C03 com só o descanso pausado, o tempo do treino segue`() {
        session { sessions.toggleRest(sessions.log(sessions.goTo(start(), 2), 2, 0)) }
        w.clock.advance(20)
        show()
        sees("0:20 · Exercício 3 de 7")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-015) C04 Pausado`() {
        val s = puxar()
        session { sessions.toggleWorkout(s) }
        w.clock.advance(60)
        show()
        sees("Pausado · 12:04 · Exercício 3 de 7")
        passes(5)
        sees("Pausado · 12:04 · Exercício 3 de 7")
        compose.onNodeWithContentDescription("Treino pausado: Puxar 1, 12 minutos, exercício 3 de 7. Continuar").assertExists()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-015) C06 Sessão de outro membro`() {
        session { start(THEO_A, THEO) }
        w.clock.advance(60)
        show()
        sees("Theo · Corpo todo A")
        compose.onNodeWithContentDescription("Treino em andamento: Theo, Corpo todo A, 1 minuto, exercício 1 de", substring = true).performClick()
        assertEquals(listOf<MfpRoute>(MfpRoute.WorkoutSession(memberId = THEO)), navigated)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-015) C06 o próprio treino vem antes do treino do dependente`() {
        puxar()
        session { start(THEO_A, THEO) }
        show()
        sees("Puxar 1")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-015) C07 Leitor de tela`() {
        puxar()
        show()
        compose.onAllNodes(hasClickAction()).assertCountEquals(1)
        compose.onNodeWithContentDescription("Treino em andamento: Puxar 1, 12 minutos, exercício 3 de 7. Continuar").assertIsDisplayed()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-015) C07 o descanso é lido em passos de 15 segundos`() {
        val s = session { sessions.log(sessions.goTo(start(), 2), 2, 0) }
        w.clock.advance(s.rest!!.totalSeconds - 44L)
        show()
        compose.onNodeWithContentDescription("descanso de 45 segundos", substring = true).assertExists()
    }
}
