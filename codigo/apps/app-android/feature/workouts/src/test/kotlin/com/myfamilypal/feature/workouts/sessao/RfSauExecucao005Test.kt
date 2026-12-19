package com.myfamilypal.feature.workouts.sessao

import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue
import org.junit.Rule
import com.myfamilypal.feature.workouts.PortugueseRule

/** RF-SAU-EXECUCAO-005: move around and change exercises on the spot (ExecucaoTreino · menu). */
class RfSauExecucao005Test {
    @get:Rule val portuguese = PortugueseRule()
    @Test
    fun `(RF-SAU-EXECUCAO-005) C01 Ir para outro exercício`() = runTest {
        val w = SessionWorld()
        var s = w.sessions.log(w.start(PULL1), 0, 0)
        s = w.sessions.goTo(s, 3) // the fourth segment
        assertEquals(3, s.current)
        assertTrue(w.reload(s).exercises[0].sets[0].done, "what was in progress is kept")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C02 Trocar na hora`() = runTest {
        val w = SessionWorld()
        val s = w.sessions.swap(w.start(PULL1), 1, w.store.exercise("one-arm-dumbbell-row")!!)
        assertEquals("Remada unilateral com halter", s.exercises[1].item.name)
        assertEquals("Remada curvada com barra", s.exercises[1].swappedFrom)
        assertEquals("barbell-bent-over-row", w.store.workouts.getValue(PULL1).exercises[1].exerciseId, "the workout does not change")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C03 Adicionar exercício na hora`() = runTest {
        val w = SessionWorld()
        // "Encolhimento com halteres" of the Gherkin is not in the exercise catalog: any library exercise works the same.
        val shrug = w.store.exercise("face-pull")!!
        var s = w.sessions.goTo(w.start(PULL1), 3)
        w.sessions.addAfter(s, 3, shrug)
        s = w.reload(s)
        assertEquals(shrug.name, s.exercises[4].item.name, "after the current one")
        assertEquals(3, s.exercises[4].sets.size, "with 3 sets")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C04 Pular exercício`() = runTest {
        val w = SessionWorld()
        val s = w.sessions.skip(w.sessions.goTo(w.start(PULL1), 4), 4)
        assertTrue(s.exercises[4].skipped, "the segment shows as skipped")
        assertEquals(5, s.current, "the next one")
    }
}
