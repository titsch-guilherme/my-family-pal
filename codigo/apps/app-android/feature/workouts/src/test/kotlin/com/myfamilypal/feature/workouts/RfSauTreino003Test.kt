package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.THEO
import com.myfamilypal.feature.workouts.application.WorkoutUseCases
import com.myfamilypal.feature.workouts.domain.SetTarget
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.Workouts
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlin.test.assertTrue

/**
 * RF-SAU-TREINO-003: create a workout. On Android a workout is made from the library ("Novo treino" → choose the
 * exercises → the plan's day editor), so the scenarios run on the same use cases.
 */
class RfSauTreino003Test {
    @Test
    fun `(RF-SAU-TREINO-003) C01 Treino valido`() = runTest {
        val world = HealthWorld()
        val w = world.workouts.create(GUILHERME, "Treino A — Peito e tríceps", listOf("barbell-bench-press")).ok()
        val e = w.exercises.single()
        world.workouts.updateSets(w.id, e.id, List(4) { SetTarget(reps = 10, loadKg = 60.0) }, e.restSeconds).ok()
        val saved = world.workout(w.id)
        assertEquals(GUILHERME, saved.memberId)
        assertEquals(List(4) { SetTarget(reps = 10, loadKg = 60.0) }, saved.exercises.single().sets)
    }

    @Test
    fun `(RF-SAU-TREINO-003) C02 Exercicio por duracao`() = runTest {
        val world = HealthWorld()
        val w = world.workouts.create(GUILHERME, "Core", listOf("plank")).ok()
        val e = w.exercises.single()
        world.workouts.updateSets(w.id, e.id, List(3) { SetTarget(durationSeconds = 45) }, e.restSeconds).ok()
        assertTrue(world.workout(w.id).exercises.single().sets.all { it.reps == null && it.durationSeconds == 45 }, "accepted without reps")
    }

    @Test
    fun `(RF-SAU-TREINO-003) C03 Treino sem exercicios`() = runTest {
        val world = HealthWorld()
        val error = world.workouts.save(Workout("w-new", GUILHERME, "Vazio", emptyList())).failed()
        assertEquals(WorkoutUseCases.INVALID, assertIs<MfpError.Validation>(error).code)
        assertTrue(Workouts.Problem.NoExercises in Workouts.validate(Workout("w-new", GUILHERME, "Vazio", emptyList())))
        assertNull(world.store.workouts["w-new"])
    }

    @Test
    fun `(RF-SAU-TREINO-003) C04 Dependente com conta vinculada`() = runTest {
        val world = HealthWorld().signInAs(THEO)
        assertIs<MfpError.Forbidden>(world.workouts.create(GUILHERME, "Para o pai", listOf("push-up")).failed())
        assertEquals(THEO, world.workouts.create(THEO, "Meu treino", listOf("push-up")).ok().memberId, "only for their own profile")
        assertEquals(listOf(THEO), world.workouts.overview(null).ok().members.map { it.id })
    }
}
