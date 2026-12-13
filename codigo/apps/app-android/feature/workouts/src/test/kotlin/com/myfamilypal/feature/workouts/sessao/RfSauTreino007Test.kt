package com.myfamilypal.feature.workouts.sessao

import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.THEO
import kotlinx.coroutines.test.runTest
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** RF-SAU-TREINO-007: register the workout session done. */
class RfSauTreino007Test {
    @Test
    fun `(RF-SAU-TREINO-007) C01 Registrar sessão`() = runTest {
        val w = SessionWorld()
        var s = w.start(PULL1)
        w.clock.advance(58 * 60)
        s = w.logAll(s, 0)
        w.sessions.save(s).ok()
        val saved = w.archive.saved.values.single()
        assertEquals("Puxar 1", saved.workoutName)
        assertEquals(LocalDate.of(2026, 12, 8), saved.date)
        assertEquals(58, saved.durationMinutes)
        assertEquals(LocalDate.of(2026, 12, 8), w.store.workouts.getValue(PULL1).lastSessionOn, "\"feito hoje\" in the list")
    }

    @Test
    fun `(RF-SAU-TREINO-007) C02 Sessão com ajustes`() = runTest {
        val w = SessionWorld()
        var s = w.sessions.goTo(w.start(PULL1), 3)
        s = w.sessions.edit(s, 3, 0, 12, 16.0)
        s = w.logAll(s, 3)
        w.sessions.save(s).ok()
        assertEquals(16.0, w.archive.saved.values.single().exercises.first { it.item.exerciseId == "dumbbell-pullover" }.sets[0].loadKg, "the actual loads")
        assertTrue(w.store.workouts.getValue(PULL1).exercises[3].sets.none { it.loadKg == 16.0 }, "the workout does not change")
        assertEquals(16.0, w.store.history[GUILHERME to "dumbbell-pullover"]!!.last().sets[0].loadKg, "in the history")
    }

    @Test
    fun `(RF-SAU-TREINO-007) C03 Dependente com conta vinculada`() = runTest {
        val w = SessionWorld()
        w.store.viewerId = THEO
        val s = w.logAll(w.start("w-theo-a", THEO), 0)
        w.sessions.save(s).ok()
        assertEquals(THEO, w.archive.saved.values.single().memberId, "Theo registers his own session")
    }
}
