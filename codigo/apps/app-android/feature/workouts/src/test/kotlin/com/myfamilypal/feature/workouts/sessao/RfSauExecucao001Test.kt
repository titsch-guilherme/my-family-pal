package com.myfamilypal.feature.workouts.sessao

import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.LEGS1
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.application.session.StartResult
import com.myfamilypal.feature.workouts.domain.Plans
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** RF-SAU-EXECUCAO-001: start a guided session (ExecucaoTreino · serie, livre; TreinosPlano · sessaoAberta). */
class RfSauExecucao001Test {
    @Test
    fun `(RF-SAU-EXECUCAO-001) C01 Iniciar o próximo dia do plano`() = runTest {
        val w = SessionWorld()
        val plan = w.store.plans.getValue(GUILHERME)
        val next = plan.cycle[Plans.nextPosition(plan)!!]!!
        val s = w.start(next)
        assertEquals(w.store.workouts.getValue(next).name, s.workoutName, "the next day of Guilherme's plan")
        assertEquals(0, s.current, "starts at the first exercise")
        assertEquals(w.store.workouts.getValue(PULL1).exercises.size, s.exercises.size, "one progress segment per exercise")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-001) C02 Iniciar outro treino`() = runTest {
        val s = SessionWorld().start(LEGS1)
        assertEquals("Pernas 1", s.workoutName, "any workout starts, even when it is not the next day")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-001) C03 Treino livre`() = runTest {
        val s = SessionWorld().start(workoutId = null)
        assertTrue(s.free)
        assertTrue(s.exercises.isEmpty(), "starts empty: the first step is \"Adicionar exercício\"")
        assertNull(s.currentExercise)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-001) C04 Já há uma sessão em andamento`() = runTest {
        val w = SessionWorld()
        val open = w.start(PULL1)
        val again = w.sessions.start(GUILHERME, LEGS1).ok()
        assertEquals(open.id, assertIs<StartResult.AlreadyOpen>(again).open.id, "\"Continuar a sessão\" offered")
        assertEquals(open.id, w.sessions.active(GUILHERME)?.sessionId, "the plan screen sees the open session")
        val other = assertIs<StartResult.Started>(w.sessions.discardAndStart(GUILHERME, LEGS1).ok()).session
        assertEquals("Pernas 1", other.workoutName, "\"Descartar e começar outra\"")
        assertNull(w.drafts.byId(open.id))
    }
}
