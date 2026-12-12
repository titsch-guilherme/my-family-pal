package com.myfamilypal.feature.workouts.sessao

import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.PULL1
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-SAU-EXECUCAO-006: notes of the exercise and of the session. */
class RfSauExecucao006Test {
    @Test
    fun `(RF-SAU-EXECUCAO-006) C01 Nota do exercício`() = runTest {
        val w = SessionWorld()
        val row = 2
        var s = w.sessions.exerciseNote(w.sessions.goTo(w.start(PULL1), row), row, "banco no furo 3")
        assertEquals("banco no furo 3", s.exercises[row].note, "kept in the session")
        s = w.logAll(s, row)
        w.sessions.save(s).ok()
        val next = w.start(PULL1)
        assertEquals("banco no furo 3", next.exercises[row].lastNote, "\"Nota da última vez\" in the next session")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-006) C02 Nota geral`() = runTest {
        val w = SessionWorld()
        val vm = summaryVm(w)
        val s = w.logAll(w.start(PULL1), 0)
        vm.open(s)
        vm.setNote("dormi mal")
        vm.closeDialog()
        vm.save()
        assertEquals("dormi mal", w.archive.saved.values.single().note, "kept with the session")
    }
}
