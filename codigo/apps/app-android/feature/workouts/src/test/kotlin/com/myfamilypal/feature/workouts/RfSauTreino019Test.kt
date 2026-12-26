package com.myfamilypal.feature.workouts

import com.myfamilypal.feature.workouts.adapters.outbound.ExerciseCatalogSource
import com.myfamilypal.feature.workouts.domain.ExerciseOrigin
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.SetTarget
import com.myfamilypal.feature.workouts.domain.TrainingDefaults
import com.myfamilypal.feature.workouts.domain.Workouts
import com.myfamilypal.feature.workouts.domain.TimerMode
import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-SAU-TREINO-019, unit layer: what an exercise that enters a workout takes from the member's training defaults. */
class RfSauTreino019Test {
    private val mine = TrainingDefaults(sets = 4, reps = 10, durationSeconds = 45, restSeconds = 120)
    private val catalog = ExerciseCatalogSource.load("pt-BR").exercises.associateBy { it.id }
    private fun new(id: String) = Workouts.newExercise("x", catalog.getValue(id), mine)

    @Test
    fun `(RF-SAU-TREINO-019) C01 Mudar os padroes - series, repeticoes e descanso do membro no exercicio novo`() {
        val e = new("back-squat")
        assertEquals(List(4) { SetTarget(reps = 10) }, e.sets)
        assertEquals(120, e.restSeconds)
    }

    @Test
    fun `(RF-SAU-TREINO-019) C02 Exercicio por tempo usa o tempo por serie`() {
        val e = new("plank")
        assertEquals(List(4) { SetTarget(durationSeconds = 45) }, e.sets)
        assertEquals(TimerMode.Countdown, e.timer)
    }

    @Test
    fun `(RF-SAU-TREINO-019) C08 Exercicio com cronometro entra com 1 x 20 min e so o descanso dos padroes`() {
        // Distance and duration, and by duration with the stopwatch mode of the catalog.
        for (id in listOf("running", "elliptical-trainer")) {
            val e = new(id)
            assertEquals(listOf(SetTarget(durationSeconds = 1200)), e.sets, id)
            assertEquals(120, e.restSeconds, id)
            assertEquals(TimerMode.Stopwatch, e.timer, id)
        }
        // A family exercise by duration without the mode, saved before it existed, counts as a countdown.
        val family = catalog.getValue("plank").copy(id = "fam-1", origin = ExerciseOrigin.Family, logType = LogType.Duration)
        assertEquals(4, Workouts.newExercise("x", family, mine).sets.size)
    }

    @Test
    fun `(RF-SAU-TREINO-019) C01 um exercicio adicionado durante a execucao continua com os valores de sempre`() {
        val e = Workouts.newSessionExercise("x", catalog.getValue("back-squat"))
        assertEquals(List(3) { SetTarget(reps = 12) }, e.sets)
        assertEquals(90, e.restSeconds)
    }
}
