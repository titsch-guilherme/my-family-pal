package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.MARINA
import com.myfamilypal.feature.workouts.application.ExerciseUseCases
import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.ExerciseDraft
import com.myfamilypal.feature.workouts.domain.ExerciseOrigin
import com.myfamilypal.feature.workouts.domain.ExerciseQuery
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.Muscles
import com.myfamilypal.feature.workouts.domain.TimerMode
import com.myfamilypal.feature.workouts.domain.Workouts
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertTrue

/** RF-SAU-EXERCICIO-003: family exercise (BibliotecaExercicios · criar). */
class RfSauExercicio003Test {
    @Test
    fun `(RF-SAU-EXERCICIO-003) C01 Criar`() = runTest {
        val world = HealthWorld()
        val created = world.exercises.create(ExerciseDraft("Subida no degrau com mochila", listOf(Muscles.QUADRICEPS), equipment = Equipment.OTHER, logType = LogType.WeightReps)).ok()
        assertEquals(ExerciseOrigin.Family, created.origin, "marked \"Da família\"")
        val marina = world.signInAs(MARINA).exercises.library(MARINA).ok()
        assertTrue(created.id in marina.search(ExerciseQuery("degrau")).map { it.id }, "available to every member")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-003) C02 Campos minimos`() = runTest {
        val world = HealthWorld()
        val before = world.store.family.size
        val error = world.exercises.create(ExerciseDraft("  ", listOf(Muscles.BACK))).failed()
        assertEquals(ExerciseUseCases.INVALID, assertIs<MfpError.Validation>(error).code)
        assertEquals(before, world.store.family.size, "nothing is saved")
        // The log type always has a value on Android (segmented control, "Carga e repetições" first), so it cannot be missing.
    }

    @Test
    fun `(RF-SAU-EXERCICIO-003) C05 Exercicio por tempo`() = runTest {
        val world = HealthWorld()
        val hold = world.exercises.create(ExerciseDraft("Cadeirinha na parede", logType = LogType.Duration, primaryMuscles = listOf(Muscles.QUADRICEPS), timerMode = TimerMode.Countdown)).ok()
        val row = world.exercises.create(ExerciseDraft("Remo na garagem", logType = LogType.Duration, primaryMuscles = emptyList(), timerMode = TimerMode.Stopwatch)).ok()
        assertEquals(TimerMode.Countdown to TimerMode.Stopwatch, hold.timer to row.timer)
        // In a workout it starts with the usual time of its clock.
        assertEquals(listOf(60, 60, 60), Workouts.newSessionExercise("e-1", hold).sets.map { it.durationSeconds })
        assertEquals(listOf(1200), Workouts.newSessionExercise("e-2", row).sets.map { it.durationSeconds })
    }

    @Test
    fun `(RF-SAU-EXERCICIO-003) C03 Sem grupo muscular`() = runTest {
        val created = HealthWorld().exercises.create(ExerciseDraft("Alongamento livre", emptyList())).ok()
        assertTrue(created.primaryMuscles.isEmpty() && created.secondaryMuscles.isEmpty(), "saved with no muscle, so it never lights the muscle map")
    }
}
