package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.feature.workouts.adapters.inbound.HistoryMetric
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.MARINA
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.PULLOVER
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.THEO
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.LoggedSet
import com.myfamilypal.feature.workouts.domain.Strength
import kotlinx.coroutines.test.runTest
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertTrue

/** RF-SAU-EXERCICIO-005: history of an exercise for a member (BibliotecaExercicios · historico). */
class RfSauExercicio005Test {
    @Test
    fun `(RF-SAU-EXERCICIO-005) C01 Historico`() = runTest {
        val p = HealthWorld().exercises.progress(PULLOVER, GUILHERME).ok()
        assertTrue(p.sessions.size >= 6)
        assertEquals(p.sessions.sortedByDescending { it.date }, p.sessions, "newest first, each with its date")
        assertTrue(p.sessions.all { s -> s.sets.all { it.loadKg != null && it.reps != null } }, "sets as load × reps")
        // The chart plots the estimated 1RM per session, and can switch to the heaviest load or the volume.
        assertEquals(listOf(HistoryMetric.OneRepMax, HistoryMetric.Heaviest, HistoryMetric.Volume), HistoryMetric.entries)
        assertTrue(p.sessions.all { Strength.sessionOneRepMax(it.sets) != null })
    }

    @Test
    fun `(RF-SAU-EXERCICIO-005) C02 Durante a execucao`() = runTest {
        // The "Histórico" action of the guided session belongs to the session screen; this module provides the read it uses.
        val p = HealthWorld().exercises.progress(PULLOVER, GUILHERME).ok()
        assertEquals(LocalDate.of(2026, 12, 7), p.sessions.first().date, "the last session of the exercise")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-005) C03 Historico de outro membro`() = runTest {
        val world = HealthWorld()
        world.store.history[MARINA to PULLOVER] = mutableListOf(ExerciseSession("s-m1", LocalDate.of(2026, 12, 1), "Treino A", listOf(LoggedSet(reps = 10, loadKg = 10.0))))
        assertEquals(1, world.exercises.progress(PULLOVER, MARINA).ok().sessions.size, "an adult sees another adult's history")
        world.signInAs(THEO)
        assertIs<MfpError.Forbidden>(world.exercises.progress(PULLOVER, GUILHERME).failed(), "a dependent sees only their own")
        world.exercises.progress(PULLOVER, THEO).ok()
    }
}
