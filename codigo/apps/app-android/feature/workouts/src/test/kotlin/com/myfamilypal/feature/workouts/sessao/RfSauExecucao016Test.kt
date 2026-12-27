package com.myfamilypal.feature.workouts.sessao

import com.myfamilypal.feature.workouts.domain.TimerMode
import com.myfamilypal.feature.workouts.domain.session.SetTimers
import com.myfamilypal.feature.workouts.domain.session.TimerCue
import com.myfamilypal.feature.workouts.domain.session.TimerPhase
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import com.myfamilypal.feature.workouts.fake.FakeHealthStore
import com.myfamilypal.feature.workouts.fake.SessionSeed
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertSame
import kotlin.test.assertTrue
import kotlinx.coroutines.test.runTest
import org.junit.Test

/** RF-SAU-EXECUCAO-016 Marcar a série por tempo com cronômetro ou contagem regressiva: the rules (unit layer). */
class RfSauExecucao016Test {
    private val w = SessionWorld().apply { SessionSeed.timed(store) }
    private suspend fun open(exercise: Int): WorkoutSession = w.sessions.goTo(w.start(SessionSeed.CARDIO_CORE), exercise)
    private fun WorkoutSession.logged(exercise: Int) = exercises[exercise].sets.map { if (it.done) it.durationSeconds else null }
    private fun read(s: WorkoutSession) = SetTimers.read(s.timer!!, w.clock.instant())
    private fun cue(s: WorkoutSession) = SetTimers.cue(s.timer!!, w.clock.instant())?.kind

    @Test
    fun `(RF-SAU-EXECUCAO-016) C01 Iniciar a contagem regressiva`() = runTest {
        val s = w.sessions.startTimer(open(PLANK), PLANK, 30)
        assertEquals(TimerPhase.Prepare, read(s).phase)
        assertEquals(5, read(s).seconds)
        w.clock.advance(5)
        assertEquals(TimerPhase.Run, read(s).phase)
        assertEquals(30, read(s).seconds)
        // "Começar agora" skips the preparation.
        val again = w.sessions.startTimer(w.sessions.cancelTimer(s), PLANK, 30)
        w.clock.advance(1)
        assertEquals(30, read(w.sessions.nextOfTimer(again)).seconds)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C02 Contagem chega ao fim`() = runTest {
        val s = w.sessions.startTimer(open(PLANK), PLANK, 30)
        w.clock.advance(5 + 26)
        assertNull(cue(s))
        w.clock.advance(1)
        assertEquals(TimerCue.Kind.Ending, cue(s))
        w.clock.advance(3)
        assertEquals(TimerCue.Kind.Zero, cue(s))
        val done = w.sessions.tick(s)
        assertEquals(listOf(30, null, null), done.logged(PLANK))
        assertNull(done.timer)
        assertEquals(60, done.rest!!.remainingSeconds(w.clock.instant()))
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C02 o descanso conta do zero e a pessoa fica no exercicio que esta na tela`() = runTest {
        val s = w.sessions.goTo(w.sessions.startTimer(open(PLANK), PLANK, 30), RUN)
        w.clock.advance(37)
        val done = w.sessions.tick(s)
        assertEquals(RUN, done.current)
        assertEquals(listOf(30, null, null), done.logged(PLANK))
        assertEquals(58, done.rest!!.remainingSeconds(w.clock.instant()))
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C03 Parar antes do fim`() = runTest {
        val s = w.sessions.startTimer(open(PLANK), PLANK, 30)
        w.clock.advance(5 + 22)
        assertEquals(listOf(22, null, null), w.sessions.nextOfTimer(s).logged(PLANK))
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C04 Um lado de cada vez`() = runTest {
        var s = w.sessions.startTimer(open(SIDE), SIDE, 30)
        assertTrue(s.timer!!.perSide)
        w.clock.advance(5 + 30)
        assertEquals(TimerPhase.Switch, read(s).phase)
        assertEquals(TimerCue.Kind.Zero, cue(s))
        s = w.sessions.tick(s)
        assertEquals(listOf(null, null), s.logged(SIDE))
        w.clock.advance(5 + 30)
        assertEquals(listOf(30, null), w.sessions.tick(s).logged(SIDE))
        // The shorter side is the one that counts.
        s = w.sessions.skipRest(w.sessions.tick(s))
        s = w.sessions.startTimer(s, SIDE, 30)
        w.clock.advance(5 + 18)
        s = w.sessions.nextOfTimer(s)
        assertEquals(TimerPhase.Switch, read(s).phase)
        w.clock.advance(5 + 25)
        assertEquals(listOf(30, 18), w.sessions.nextOfTimer(s).logged(SIDE))
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C05 Registrar com o cronometro`() = runTest {
        val s = w.sessions.startTimer(open(RUN), RUN, 1200)
        assertEquals(TimerMode.Stopwatch, s.timer!!.mode)
        assertEquals(0, read(s).seconds, "a stopwatch starts at once")
        w.clock.advance(23 * 60 + 41)
        assertEquals(listOf(1421), w.sessions.nextOfTimer(s).logged(RUN))
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C06 Cronometro passa do alvo`() = runTest {
        val s = w.sessions.startTimer(open(RUN), RUN, 1200)
        w.clock.advance(1200)
        assertTrue(read(s).targetReached)
        assertEquals(TimerCue.Kind.Target, cue(s))
        w.clock.advance(60)
        assertSame(s.timer, w.sessions.tick(s).timer, "it goes on")
        assertNull(cue(s))
        assertEquals(1260, read(s).seconds)
        w.clock.advance(7 * 3600)
        assertEquals(SetTimers.MAX_SET_SECONDS, read(s).seconds, "a set has at most 6 h")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C07 Pausar o relogio da serie`() = runTest {
        var s = w.sessions.startTimer(open(PLANK), PLANK, 30)
        w.clock.advance(5 + 12)
        s = w.sessions.toggleTimer(s)
        w.clock.advance(60)
        assertEquals(18, read(s).seconds)
        assertTrue(!s.paused, "the workout goes on")
        s = w.sessions.toggleTimer(s)
        w.clock.advance(1)
        assertEquals(17, read(s).seconds)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C07 pausar o treino para o relogio, e retomar o segue`() = runTest {
        var s = w.sessions.startTimer(open(PLANK), PLANK, 30)
        w.clock.advance(5 + 12)
        s = w.sessions.toggleWorkout(s)
        w.clock.advance(60)
        assertEquals(18, read(s).seconds)
        s = w.sessions.toggleWorkout(s)
        assertNull(s.timer!!.paused)
        assertEquals(18, read(s).seconds)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C08 Cancelar sem registrar`() = runTest {
        val s = w.sessions.startTimer(open(PLANK), PLANK, 30)
        w.clock.advance(17)
        val cancelled = w.sessions.cancelTimer(s)
        assertNull(cancelled.timer)
        assertEquals(listOf(null, null, null), cancelled.logged(PLANK))
        assertEquals(30, cancelled.exercises[PLANK].sets[0].durationSeconds)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C09 Digitar o tempo`() {
        assertEquals(listOf(45, 45, 90, 90 * 60, 3900, 21_600), listOf("45", "45 s", "1:30", "90:00", "1:05:00", "6:00:00").map(SetTimers::parse))
        listOf("", "0", "1:75", "1:5", "6:00:01", "21601", "1:70:00", "abc", "-3").forEach { assertNull(SetTimers.parse(it), it) }
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C10 Um relogio de serie por vez`() = runTest {
        val s = w.sessions.startTimer(open(RUN), RUN, 1200)
        val other = w.sessions.startTimer(w.sessions.goTo(s, PLANK), PLANK, 30)
        assertEquals(RUN, other.timer!!.exercise)
        assertNotNull(SetTimers.other(other, PLANK))
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C12 App fechado durante a contagem`() = runTest {
        val s = w.sessions.startTimer(open(RUN), RUN, 1200)
        w.clock.advance(7 * 60)
        val back = w.reload(s)
        assertEquals(7 * 60, read(back).seconds)
        // A countdown that ended with the app closed is logged with its target, and the rest counts from there.
        val plank = w.sessions.startTimer(w.sessions.goTo(w.sessions.cancelTimer(back), PLANK), PLANK, 30)
        w.clock.advance(600)
        val done = w.sessions.tick(w.reload(plank))
        assertEquals(listOf(30, null, null), done.logged(PLANK))
        assertNull(done.rest, "the rest ended too")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) trocar por um exercicio por tempo da a ele o alvo do modo`() = runTest {
        val run = w.store.exercise(SessionSeed.RUNNING)!!
        // Both by time: the target of the place stays, as on the web.
        val kept = w.sessions.swap(w.sessions.startTimer(open(PLANK), PLANK, 30), PLANK, run)
        assertNull(kept.timer, "the clock was of the exercise that left")
        assertEquals(listOf(30, 30, 30), kept.exercises[PLANK].sets.map { it.durationSeconds })
        // From repetitions: the usual time of the mode, in one set with the stopwatch.
        w.sessions.discard(kept.id)
        val pull = w.start(FakeHealthStore.PULL1)
        assertEquals(listOf(1200), w.sessions.swap(pull, 0, run).exercises[0].sets.map { it.durationSeconds })
        val held = w.sessions.swap(pull, 1, w.store.exercise(SessionSeed.PLANK)!!).exercises[1].sets
        assertTrue(held.size > 1 && held.all { it.durationSeconds == 60 && it.reps == null })
    }

    private companion object { const val RUN = 0; const val PLANK = 1; const val SIDE = 2 }
}
