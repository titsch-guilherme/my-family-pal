package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.THEO
import com.myfamilypal.feature.workouts.application.WorkoutUseCases
import com.myfamilypal.feature.workouts.domain.SetTarget
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.WorkoutRepository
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

    /** The read side lags: the first reads after the save do not list the new workout yet. */
    private class LaggingList(private val real: WorkoutRepository, private var hiddenReads: Int) : WorkoutRepository by real {
        var reads = 0
        override suspend fun list(memberId: String) = run {
            reads++
            val r = real.list(memberId)
            if (hiddenReads-- > 0 && r is com.myfamilypal.core.common.MfpResult.Success) com.myfamilypal.core.common.MfpResult.Success(r.value.dropLast(1)) else r
        }
    }

    @Test
    fun `(RF-SAU-TREINO-003) C01 Novo treino so volta com o treino ja listado`() = runTest {
        val world = HealthWorld()
        val lagging = LaggingList(world.store.workoutRepository, hiddenReads = 2)
        var n = 0
        val workouts = WorkoutUseCases(lagging, world.store.exercises, world.store.healthMembers, world.store.sessionProbe, world.store.clock) { "new-${n++}" }
        val w = workouts.create(GUILHERME, "Treino novo", listOf("barbell-bench-press", "push-up")).ok()
        assertEquals(3, lagging.reads, "read again until the new workout is listed")
        assertTrue(world.workouts.overview(GUILHERME).ok().workouts.any { it.id == w.id })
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
