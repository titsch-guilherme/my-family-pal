package com.myfamilypal.feature.workouts.sessao

import androidx.activity.ComponentActivity
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.adapters.inbound.session.SessionOverlay
import com.myfamilypal.feature.workouts.domain.session.SessionSet
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import com.myfamilypal.feature.workouts.fake.SessionSeed
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlin.test.assertTrue
import kotlinx.coroutines.runBlocking
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** RF-SAU-EXECUCAO-016 on ExecucaoTreino and ResumoTreino, over the in-memory store (mocked layer). */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h1400dp")
class RfSauExecucao016ScreenTest {
    @get:Rule val compose = createAndroidComposeRule<ComponentActivity>()
    private val x by lazy { SessionScreens(compose) }

    @Before fun seed() { SessionSeed.timed(x.w.store) }

    private fun open(exercise: Int, change: (WorkoutSession) -> WorkoutSession = { it }) =
        x.session(x.prepare { change(sessions.goTo(start(SessionSeed.CARDIO_CORE), exercise)).also { drafts.put(it) } })

    /** The set 1 of the plank counting, 12 s in. */
    private fun running() { open(PLANK); x.tap("Iniciar contagem"); x.advance(17) }

    private fun logged(exercise: Int) = x.current.exercises[exercise].sets.map { if (it.done) it.durationSeconds else null }

    /** What a live region says of the clock, once each. */
    private fun said(): String? = compose.onAllNodes(SemanticsMatcher.keyIsDefined(SemanticsProperties.LiveRegion), useUnmergedTree = true)
        .fetchSemanticsNodes().mapNotNull { it.config.getOrElse(SemanticsProperties.ContentDescription) { emptyList() }.firstOrNull() }.firstOrNull()

    @Test
    fun `(RF-SAU-EXECUCAO-016) C01 Iniciar a contagem regressiva`() {
        open(PLANK)
        x.sees("Tempo")
        x.seesPart("peso corporal · última vez: 30 s")
        x.doesNotSee("1RM")
        x.tap("Iniciar contagem")
        x.label("Prancha, Prepare-se, 5").assertExists()
        x.sees("Prancha · 30 s")
        x.advance(5)
        x.label("Prancha, Série 1 de 3, 0:30").assertExists()
        x.sees("Alvo: 30 s")
        x.tap("Cancelar")
        x.tap("Iniciar contagem")
        x.tap("Começar agora")
        x.label("Prancha, Série 1 de 3, 0:30").assertExists()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C02 Contagem chega ao fim`() {
        running()
        x.advance(15)
        x.label("Prancha, Série 1 de 3, 0:03").assertExists()
        assertEquals(1, x.w.alerts.countdowns)
        x.advance(3)
        assertEquals(listOf(30, null, null), logged(PLANK))
        assertEquals(1, x.w.alerts.finished, "it vibrates at zero")
        x.sees("Depois: série 2 · 30 s", "Pular descanso")
        assertNull(x.current.timer, "the rest takes the place of the clock")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C02 o fim com outro exercicio na tela nao tira a pessoa de onde esta`() {
        running()
        x.tapLabel("Exercício anterior")
        x.advance(20)
        assertEquals(listOf(30, null, null), logged(PLANK))
        assertEquals(RUN, x.current.current)
    }

    /** The plank and the side plank as a superset: the end of a set of the first takes the screen to the second. */
    private fun superset() {
        open(PLANK) { runBlocking { x.w.sessions.toggleSuperset(it, PLANK) } }
        x.tap("Iniciar contagem")
        x.advance(17)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C02 a nota aberta quando a contagem acaba fica no exercicio dela (DIV-2296)`() {
        superset()
        compose.runOnIdle { x.vm.openNote(); x.vm.editNote("quadril alto") }
        x.advance(18)
        assertEquals(listOf(30, null, null), logged(PLANK))
        assertEquals(SIDE, x.current.current, "the superset moved on behind the sheet")
        x.sees("Nota · Prancha", "quadril alto")
        x.tap("Salvar")
        assertEquals("quadril alto", x.current.exercises[PLANK].note)
        assertNull(x.current.exercises[SIDE].note)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C02 o descanso aberto quando a contagem acaba muda o do exercicio dele (DIV-2296)`() {
        superset()
        val before = x.current.exercises.map { it.item.restSeconds }
        compose.runOnIdle { x.vm.openRest() }
        x.advance(18)
        assertEquals(SIDE, x.current.current)
        compose.runOnIdle { x.vm.changeRest(15) }
        assertEquals(before.mapIndexed { i, r -> if (i == PLANK) r + 15 else r }, x.current.exercises.map { it.item.restSeconds })
    }

    /** Only the last set of the plank is still to do, and its clock is about to end. */
    private fun lastSet() {
        open(PLANK) { s ->
            runBlocking {
                var next = s
                for (e in listOf(RUN, SIDE)) next = x.w.logAll(next, e)
                next = x.w.sessions.goTo(next, PLANK)
                repeat(2) { next = x.w.sessions.skipRest(x.w.sessions.log(next, PLANK, it)) }
                next
            }
        }
        x.tap("Iniciar contagem")
        x.advance(17)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C02 a ultima serie acaba com a nota aberta, e o resumo espera por ela (DIV-2296)`() {
        lastSet()
        compose.runOnIdle { x.vm.openNote(); x.vm.editNote("quadril alto") }
        x.advance(18)
        assertTrue(x.current.allDone)
        x.sees("Nota · Prancha", "quadril alto")
        assertTrue(x.replaced.isEmpty(), "the summary does not take the note away")
        x.tap("Salvar")
        assertEquals("quadril alto", x.current.exercises[PLANK].note)
        assertIs<MfpRoute.WorkoutSummary>(x.replaced.single())
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C02 o historico completo aberto pela folha nao da lugar ao resumo, que abre na volta (DIV-2296)`() {
        lastSet()
        compose.runOnIdle { x.vm.openHistory() }
        x.advance(18)
        assertTrue(x.current.allDone)
        compose.runOnIdle { x.vm.fullHistory() }
        compose.waitForIdle()
        assertIs<MfpRoute.ExerciseHistory>(x.navigated.single())
        assertTrue(x.replaced.isEmpty(), "the summary would take the place of the history just opened")
        // Back from it, the screen of the execution starts again.
        compose.runOnIdle { x.vm.visible(false); x.vm.visible(true) }
        compose.waitForIdle()
        assertIs<MfpRoute.WorkoutSummary>(x.replaced.single())
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C03 Parar antes do fim`() {
        running()
        x.advance(10)
        x.tap("Parar e registrar")
        assertEquals(listOf(22, null, null), logged(PLANK))
        x.sees("22 s", "Pular descanso")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C04 Um lado de cada vez`() {
        open(SIDE)
        x.sees("Tempo por lado")
        x.seesPart("por lado · última vez: 25 s")
        x.tap("Iniciar contagem")
        x.tap("Começar agora")
        x.sees("Trocar de lado")
        x.advance(30)
        x.label("Prancha lateral, Troque de lado, 5").assertExists()
        x.sees("Prancha lateral · 2º lado · 30 s")
        x.advance(5)
        x.sees("Parar e registrar")
        x.advance(30)
        assertEquals(listOf(30, null), logged(SIDE))
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C05 Registrar com o cronometro`() {
        open(RUN)
        x.tap("Iniciar cronômetro")
        x.label("Corrida, Série 1 de 1, 0:00").assertExists()
        x.advance(23 * 60 + 41)
        x.label("Corrida, Série 1 de 1, 23:41").assertExists()
        x.tap("Concluir série")
        assertEquals(listOf(1421), logged(RUN))
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C06 Cronometro passa do alvo`() {
        open(RUN)
        x.tap("Iniciar cronômetro")
        x.advance(12 * 60 + 46)
        x.sees("Alvo: 20:00")
        x.advance(7 * 60 + 14)
        x.sees("Alvo de 20:00 alcançado")
        assertEquals(1, x.w.alerts.countdowns)
        x.advance(60)
        x.label("Corrida, Série 1 de 1, 21:00").assertExists()
        assertEquals(1, x.w.alerts.countdowns, "the target sounds once")
        assertEquals(listOf(null), logged(RUN))
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C07 Pausar o relogio da serie`() {
        running()
        x.tap("Pausar")
        x.advance(60)
        x.label("Prancha, Série em pausa, 0:18").assertExists()
        x.sees("1:17 de treino")
        x.tap("Retomar")
        x.advance(1)
        x.label("Prancha, Série 1 de 3, 0:17").assertExists()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C08 Cancelar sem registrar`() {
        running()
        x.tap("Cancelar")
        x.label("Tempo da série 1").assertExists()
        x.sees("Iniciar contagem")
        assertEquals(listOf(null, null, null), logged(PLANK))
        assertEquals("30 s", x.vm.ui!!.reps)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C09 Digitar o tempo`() {
        open(PLANK)
        x.type("Tempo da série 1", "1:75")
        x.tapLabel("Registrar série 1")
        x.sees("Use de 1 segundo a 6 horas.")
        assertEquals(listOf(null, null, null), logged(PLANK))
        x.type("Tempo da série 1", "1:30")
        x.tapLabel("Registrar série 1")
        assertEquals(listOf(90, null, null), logged(PLANK))
        x.sees("1:30")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C09 o resumo mostra o tempo, e as repeticoes de antes continuam repeticoes`() {
        x.summary(x.prepare {
            val s = logAll(start(SessionSeed.CARDIO_CORE), PLANK)
            val sets = listOf(SessionSet(durationSeconds = 45, done = true), SessionSet(durationSeconds = 90, done = true), SessionSet(reps = 12, done = true))
            s.copy(exercises = s.exercises.mapIndexed { i, e -> if (i == PLANK) e.copy(sets = sets) else e }).also { drafts.put(it) }
        })
        x.sees("45 s", "1:30", "12 repetições")
        x.doesNotSee("0 s ")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C10 Um relogio de serie por vez`() {
        open(RUN)
        x.tap("Iniciar cronômetro")
        x.advance(60)
        x.tapLabel("Próximo exercício")
        x.tap("Iniciar contagem")
        x.sees("Corrida está contando.")
        assertEquals(RUN, x.current.timer!!.exercise)
        x.tap("Ir para Corrida")
        x.label("Corrida, Série 1 de 1, 1:00").assertExists()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C02 Contagem chega ao fim com o resumo aberto, e a serie entra no treino salvo`() {
        summaryWithClock()
        x.w.clock.advance(36)
        x.follow()
        assertEquals(PLANK, x.prepare { reload(x.summary.ui!!.session) }.timer?.exercise, "first the notification: it logs the set and says so")
        x.w.clock.advance(2)
        x.follow()
        assertEquals(listOf(30, null, null), x.summary.ui!!.session.exercises[PLANK].sets.map { if (it.done) it.durationSeconds else null })
        assertEquals(1, x.summary.ui!!.summary.doneSets, "the numbers follow")
        assertNull(x.w.drafts.sessions.values.single().rest, "no rest starts in the summary")
        x.summary.save()
        assertEquals(1, saved().exercises.sumOf { it.doneSets })
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C11 a serie registrada pela notificacao com o resumo aberto entra no treino salvo`() {
        val s = summaryWithClock()
        x.w.clock.advance(35)
        x.prepare { sessions.tick(reload(s)) }
        x.follow()
        x.summary.save()
        assertEquals(1, saved().exercises.sumOf { it.doneSets })
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C02 Salvar logo depois do zero leva a serie que acabou de terminar`() {
        summaryWithClock { logAll(it, RUN) }
        x.w.clock.advance(35)
        x.summary.save()
        assertEquals(2, saved().exercises.sumOf { it.doneSets })
    }

    /** The summary opened with the first set of the plank counting. */
    private fun summaryWithClock(before: suspend SessionWorld.(WorkoutSession) -> WorkoutSession = { it }): WorkoutSession =
        x.prepare { sessions.reachSummary(sessions.startTimer(before(start(SessionSeed.CARDIO_CORE)), PLANK, 30)) }.also(x::summary)

    private fun saved() = x.w.service.saved.last()

    @Test
    fun `(RF-SAU-EXECUCAO-016) C12 App fechado durante a contagem`() {
        val s = x.prepare { sessions.startTimer(start(SessionSeed.CARDIO_CORE), RUN, 1200) }
        x.w.clock.advance(7 * 60)
        x.session(x.prepare { reload(s) })
        x.label("Corrida, Série 1 de 1, 7:00").assertExists()
        assertEquals(RUN, x.w.alerts.clocks.last()!!.exercise, "the notification comes back with it")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C13 Leitor de tela`() {
        open(PLANK) { s -> s.copy(exercises = s.exercises.mapIndexed { i, e -> if (i == PLANK) e.copy(sets = e.sets.map { it.copy(durationSeconds = 60) }) else e }) }
        val heard = mutableListOf<String>()
        fun note() { said()?.let { if (it != heard.lastOrNull()) heard += it } }
        x.tap("Iniciar contagem")
        note()
        x.tap("Começar agora")
        note()
        repeat(60) { x.advance(1); note() }
        assertEquals(listOf("Prepare-se", "Contagem iniciada: 1:00", "Metade: faltam 30 s", "Faltam 10 segundos", "Tempo! Série 1 de Prancha registrada."), heard)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) antes do primeiro relogio, o app explica as notificacoes e depois o inicia`() {
        x.w.alerts.asked = false
        open(PLANK)
        x.tap("Iniciar contagem")
        assertIs<SessionOverlay.Permission>(x.vm.ui!!.overlay)
        x.tap("Agora não")
        x.label("Prancha, Prepare-se, 5").assertExists()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C11 a serie concluida pela notificacao deixa na tela o alvo da proxima`() {
        open(RUN)
        x.tap("Iniciar cronômetro")
        x.advance(60)
        x.vm.visible(false)
        // "Concluir série" of the notification, over the session kept on the device.
        x.prepare { sessions.nextOfTimer(sessions.session(x.current.id)!!) }
        x.vm.visible(true)
        compose.waitForIdle()
        assertEquals(PLANK, x.current.current)
        assertEquals("30 s", x.vm.ui!!.reps, "not the 20:00 of the run")
        x.tap("Pular descanso")
        x.tap("Iniciar contagem")
        assertEquals(30, x.current.timer!!.targetSeconds)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C11 a acao da notificacao com a execucao na frente muda a tela`() {
        open(RUN)
        x.tap("Iniciar cronômetro")
        x.advance(60)
        x.prepare { sessions.nextOfTimer(reload(x.current)) }
        compose.waitForIdle()
        assertNull(x.current.timer)
        assertEquals(listOf(60), logged(RUN))
        x.tap("Pular descanso")
        assertEquals(listOf(60), logged(RUN), "the next change is over what the notification logged")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C11 o descanso que acaba fora do app nao desfaz a serie concluida pela notificacao`() {
        open(RUN)
        x.tap("Iniciar cronômetro")
        x.advance(60)
        x.tapLabel("Próximo exercício")
        x.tapLabel("Registrar série 1")
        val rest = x.current.rest!!
        x.vm.visible(false)
        // "Pular descanso" and then "Concluir série" of the notification, with the screen open behind.
        x.prepare { sessions.nextOfTimer(sessions.skipRest(reload(x.current))) }
        x.advance(rest.totalSeconds + 1L)
        val kept = x.prepare { reload(x.current) }
        assertNull(kept.timer, "the clock does not come back")
        assertEquals(60, kept.exercises[RUN].sets.single().durationSeconds)
        assertEquals(true, kept.exercises[RUN].sets.single().done)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C11 fora do app, com o descanso de outro exercicio, quem registra em zero e o aviso`() {
        running()
        x.tapLabel("Exercício anterior")
        x.tapLabel("Registrar série 1")
        x.current.rest!!
        x.vm.visible(false)
        x.advance(19)
        assertEquals(PLANK, x.prepare { reload(x.current) }.timer?.exercise, "left to the notification, which says it was logged")
        x.vm.visible(true)
        compose.waitForIdle()
        assertEquals(listOf(30, null, null), logged(PLANK))
    }

    private companion object { const val RUN = 0; const val PLANK = 1; const val SIDE = 2 }
}
