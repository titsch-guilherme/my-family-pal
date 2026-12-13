package com.myfamilypal.feature.workouts

import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.PULLOVER
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.LoggedSet
import com.myfamilypal.feature.workouts.domain.RecordKind
import com.myfamilypal.feature.workouts.domain.Strength
import kotlinx.coroutines.test.runTest
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** RF-SAU-EXERCICIO-006: personal records (BibliotecaExercicios · historico, records grid). */
class RfSauExercicio006Test {
    private fun session(day: Int, vararg sets: Pair<Int, Double>) =
        ExerciseSession("s$day", LocalDate.of(2026, 12, day), "Pernas", sets.map { LoggedSet(reps = it.first, loadKg = it.second) })

    @Test
    fun `(RF-SAU-EXERCICIO-006) C01 Recorde na sessao`() {
        val previous = listOf(session(1, 8 to 60.0, 8 to 60.0))
        val beaten = Strength.beatenRecords(previous, session(5, 8 to 62.5), LogType.WeightReps)
        assertTrue(RecordKind.Heaviest in beaten, "the set gets the \"Recorde\" badge")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-006) C02 Lista de recordes`() = runTest {
        val p = HealthWorld().exercises.progress(PULLOVER, GUILHERME).ok()
        assertEquals(setOf(RecordKind.Heaviest, RecordKind.OneRepMax, RecordKind.MostReps, RecordKind.Volume), p.records.map { it.kind }.toSet())
        assertTrue(p.records.all { r -> p.sessions.any { it.date == r.date } }, "each with its date")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-006) C03 Primeira vez nao e recorde`() {
        assertTrue(Strength.beatenRecords(emptyList(), session(1, 8 to 60.0), LogType.WeightReps).isEmpty())
        assertTrue(Strength.records(listOf(session(1, 8 to 60.0)), LogType.WeightReps).isEmpty())
    }
}
