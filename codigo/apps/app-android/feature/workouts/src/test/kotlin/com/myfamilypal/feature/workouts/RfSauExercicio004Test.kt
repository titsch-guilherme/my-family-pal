package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.INVERTED_ROW
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.LEGS1
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.PULLOVER
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.application.ExerciseUseCases
import com.myfamilypal.feature.workouts.domain.ExerciseDraft
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertTrue

/** RF-SAU-EXERCICIO-004: edit and delete a family exercise (BibliotecaExercicios · detalhe of a family exercise). */
class RfSauExercicio004Test {
    private fun draftOf(world: HealthWorld, id: String, name: String) = world.exercise(id).let { ExerciseDraft(name, it.primaryMuscles, it.secondaryMuscles, it.equipment, it.logType) }

    @Test
    fun `(RF-SAU-EXERCICIO-004) C01 Editar`() = runTest {
        val world = HealthWorld()
        world.workouts.addExercises(PULL1, listOf(INVERTED_ROW)).ok()
        val sessions = world.store.history.toMap()
        world.exercises.update(INVERTED_ROW, draftOf(world, INVERTED_ROW, "Remada invertida")).ok()
        assertTrue(world.workout(PULL1).exercises.any { it.exerciseId == INVERTED_ROW && it.name == "Remada invertida" }, "workouts show the new name")
        assertEquals(sessions, world.store.history.toMap(), "logged sessions do not change")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-004) C02 Excluir em uso`() = runTest {
        val world = HealthWorld()
        world.workouts.addExercises(PULL1, listOf(INVERTED_ROW)).ok()
        world.workouts.addExercises(LEGS1, listOf(INVERTED_ROW)).ok()
        assertEquals(2, world.exercises.workoutsUsing(INVERTED_ROW).ok(), "\"Ele sai de 2 treinos.\"")
        val sessions = world.store.history.toMap()
        assertEquals(2, world.exercises.delete(INVERTED_ROW).ok())
        assertFalse(world.store.workouts.values.any { w -> w.exercises.any { it.exerciseId == INVERTED_ROW } })
        assertEquals(sessions, world.store.history.toMap(), "\"As sessões já registradas ficam.\"")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-004) C03 Exercicio base nao e editavel`() = runTest {
        val world = HealthWorld()
        val o = world.exercises.overview(PULLOVER, GUILHERME).ok()
        assertFalse(o.canEdit, "no edit or delete")
        assertEquals(ExerciseUseCases.BASE_READ_ONLY, assertIs<MfpError.Forbidden>(world.exercises.delete(PULLOVER).failed()).code)
        assertEquals(ExerciseUseCases.BASE_READ_ONLY, assertIs<MfpError.Forbidden>(world.exercises.update(PULLOVER, draftOf(world, PULLOVER, "x")).failed()).code)
        val copy = world.exercises.create(world.exercises.duplicateDraft(o.exercise)).ok()
        assertEquals(PULLOVER, copy.duplicatedFrom, "\"Duplicar como exercício da família\"")
        assertTrue(world.exercises.overview(copy.id, GUILHERME).ok().canEdit)
    }
}
