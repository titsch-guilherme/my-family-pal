package com.myfamilypal.feature.workouts

import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.domain.Muscles
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** RF-SAU-TREINO-014: swap an exercise (TreinosPlano · trocar; BibliotecaExercicios · trocar). */
class RfSauTreino014Test {
    @Test
    fun `(RF-SAU-TREINO-014) C01 Sugestoes de troca`() = runTest {
        val world = HealthWorld()
        val row = world.workout(PULL1).exercises.first { it.exerciseId == "barbell-bent-over-row" }
        val list = world.workouts.swapSuggestions(PULL1, row.id).ok()
        assertTrue(list.isNotEmpty())
        assertTrue(list.all { Muscles.BACK in it.primaryMuscles }, "same primary group first")
        // "Buscar outro" opens the library in swap mode with every exercise (ExerciseLibrary(mode = "swap")).
    }

    @Test
    fun `(RF-SAU-TREINO-014) C02 Troca mantem as series`() = runTest {
        val world = HealthWorld()
        world.store.workouts[PULL1] = world.workout(PULL1).let { w -> w.copy(exercises = w.exercises.filterNot { it.exerciseId == "one-arm-dumbbell-row" }) }
        val row = world.workout(PULL1).exercises.first { it.exerciseId == "barbell-bent-over-row" }
        val swapped = world.workouts.swap(PULL1, row.id, "one-arm-dumbbell-row").ok().exercises.first { it.id == row.id }
        assertEquals("one-arm-dumbbell-row", swapped.exerciseId)
        assertEquals(row.sets.map { it.reps }, swapped.sets.map { it.reps }, "same sets and target reps")
        assertTrue(swapped.sets.all { it.loadKg == null }, "blank load: the equipment changed")
    }

    @Test
    fun `(RF-SAU-TREINO-014) C02 Troca mantem as series - com outra medida, o alvo recomeca`() = runTest {
        val world = HealthWorld()
        val row = world.workout(PULL1).exercises.first { it.exerciseId == "barbell-bent-over-row" }
        val plank = world.workouts.swap(PULL1, row.id, "plank").ok().exercises.first { it.id == row.id }
        assertEquals(row.sets.size, plank.sets.size, "the number of sets stays")
        assertTrue(plank.sets.all { it.durationSeconds == 60 && it.reps == null && it.loadKg == null }, "seconds, not repetitions")
        val back = world.workouts.swap(PULL1, row.id, "barbell-bent-over-row").ok().exercises.first { it.id == row.id }
        assertTrue(back.sets.all { it.reps == 12 && it.durationSeconds == null }, "and back to repetitions")
    }
}
