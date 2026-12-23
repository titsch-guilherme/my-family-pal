package com.myfamilypal.feature.workouts.sessao

import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.session.SessionRules
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNotNull
import kotlin.test.assertTrue
import org.junit.Rule
import com.myfamilypal.feature.workouts.PortugueseRule

/** RF-SAU-EXECUCAO-002: log a set (ExecucaoTreino · serie, pesoCorporal). */
class RfSauExecucao002Test {
    @get:Rule val portuguese = PortugueseRule()
    private val pullover = 3

    @Test
    fun `(RF-SAU-EXECUCAO-002) C01 Valores sugeridos`() = runTest {
        val s = SessionWorld().start(PULL1)
        val e = s.exercises[pullover]
        assertEquals("Pullover com halter", e.item.name)
        assertEquals(Equipment.DUMBBELL_PAIR, e.item.equipment, "per dumbbell")
        assertEquals(12, e.sets[0].reps, "target reps")
        assertEquals(14.0, e.sets[0].loadKg, "no target load: the load of the last session")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C02 Registrar com um toque`() = runTest {
        val w = SessionWorld()
        val s = w.sessions.log(w.sessions.goTo(w.start(PULL1), pullover), pullover, 0)
        val e = s.exercises[pullover]
        assertTrue(e.sets[0].done)
        assertEquals(14.0 to 12, e.sets[0].loadKg to e.sets[0].reps)
        assertEquals(1, e.pendingSet, "set 2 is the current one")
        assertNotNull(s.rest, "the rest starts")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C03 Ajustar antes de registrar`() = runTest {
        val w = SessionWorld()
        var s = w.sessions.goTo(w.start(PULL1), pullover)
        s = w.sessions.edit(s, pullover, 0, 10, 14.0)
        s = w.sessions.log(s, pullover, 0)
        assertEquals(10, s.exercises[pullover].sets[0].reps)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C03 Valores que o serviço não aceita não são registrados`() = runTest {
        for ((load, reps) in listOf("14" to "0", "14" to "201", "1000" to "12")) {
            val w = SessionWorld()
            val vm = SessionVmHarness(w)
            vm.open(w.sessions.goTo(w.start(PULL1), pullover))
            vm.vm.setLoad(load)
            vm.vm.setReps(reps)
            vm.vm.logCurrent()
            assertTrue(!vm.session().exercises[pullover].sets[0].done)
        }
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C04 Registrar pela tecla de envio do teclado`() = runTest {
        // The keyboard send key of the rep field calls the same action as the button (MfpSetCell.onSubmit = logCurrent).
        val w = SessionWorld()
        val vm = SessionVmHarness(w)
        vm.open(w.sessions.goTo(w.start(PULL1), pullover))
        vm.vm.setReps("10")
        vm.vm.logCurrent()
        val set = vm.session().exercises[pullover].sets[0]
        assertTrue(set.done)
        assertEquals(14.0 to 10, set.loadKg to set.reps)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C05 Registrar pelo check da linha`() = runTest {
        val w = SessionWorld()
        val vm = SessionVmHarness(w)
        vm.open(w.sessions.goTo(w.start(PULL1), pullover))
        vm.vm.logCurrent() // the row check of the current set
        assertTrue(vm.session().exercises[pullover].sets[0].done)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C06 Peso corporal`() = runTest {
        val e = SessionWorld().start(PULL1).exercises[0]
        assertEquals("Barra fixa", e.item.name)
        assertEquals(LogType.Reps, e.item.logType)
        assertTrue(e.repsOnly, "only the reps column")
        assertTrue(e.sets.all { it.loadKg == null })
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C07 Corrigir série já registrada`() = runTest {
        val w = SessionWorld()
        var s = w.sessions.goTo(w.start(PULL1), pullover)
        s = w.sessions.edit(s, pullover, 0, 12, 30.0)
        s = w.sessions.log(s, pullover, 0)
        assertTrue(s.exercises[pullover].sets[0].record, "30 kg beats every pullover before")
        val before = SessionRules.summary(s, w.clock.instant())
        s = w.sessions.correct(s, pullover, 0, 12, 32.0)
        val after = SessionRules.summary(s, w.clock.instant())
        assertEquals(32.0 * 12 * 2, after.volumeKg, "volume recalculated")
        assertTrue(after.volumeKg != before.volumeKg)
        assertTrue(s.exercises[pullover].sets[0].record, "32 kg: still a record, by load")
        s = w.sessions.correct(s, pullover, 0, 8, 10.0)
        assertFalse(s.exercises[pullover].sets[0].record, "records recalculated")
    }
}
