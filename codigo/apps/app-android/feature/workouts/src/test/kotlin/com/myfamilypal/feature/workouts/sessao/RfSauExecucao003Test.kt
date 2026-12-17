package com.myfamilypal.feature.workouts.sessao

import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.domain.session.SaveOptions
import com.myfamilypal.feature.workouts.adapters.inbound.session.SessionEffect
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

/** RF-SAU-EXECUCAO-003: add or remove sets in the session only. */
class RfSauExecucao003Test {
    private val pullover = 3

    @Test
    fun `(RF-SAU-EXECUCAO-003) C01 Acrescentar série`() = runTest {
        val w = SessionWorld()
        var s = w.sessions.goTo(w.start(PULL1), pullover)
        s = w.sessions.edit(s, pullover, 2, 10, 15.0)
        s = w.sessions.addSet(s, pullover)
        val sets = s.exercises[pullover].sets
        assertEquals(4, sets.size)
        assertEquals(15.0 to 10, sets[3].loadKg to sets[3].reps, "the values of the last set")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-003) C02 Remover série`() = runTest {
        val w = SessionWorld()
        val vm = SessionVmHarness(w)
        val start = w.sessions.goTo(w.start(PULL1), pullover)
        vm.open(start)
        vm.vm.removeSet() // "Remover série": the last one still to do, no confirmation
        assertEquals(2, vm.session().exercises[pullover].sets.size)
        val removed = assertIs<SessionEffect.Removed>(vm.vm.effects.first())
        assertEquals(3, removed.setNumber)
        vm.vm.undo(removed) // "Desfazer" in the Snackbar
        assertEquals(3, vm.session().exercises[pullover].sets.size)
        // A logged set is not removed.
        var s = w.sessions.log(start, pullover, 0)
        s = w.sessions.removeSet(s, pullover, 0)
        assertEquals(3, s.exercises[pullover].sets.size)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-003) C03 O treino não muda sozinho`() = runTest {
        val w = SessionWorld()
        val before = w.store.workouts.getValue(PULL1).exercises[pullover].sets.size
        var s = w.sessions.addSet(w.sessions.goTo(w.start(PULL1), pullover), pullover)
        assertEquals(before, w.store.workouts.getValue(PULL1).exercises[pullover].sets.size, "only the session changed")
        s = w.logAll(s, pullover)
        w.sessions.save(s, SaveOptions()).ok()
        assertEquals(before, w.store.workouts.getValue(PULL1).exercises[pullover].sets.size, "saving without the option keeps the workout")
    }
}
