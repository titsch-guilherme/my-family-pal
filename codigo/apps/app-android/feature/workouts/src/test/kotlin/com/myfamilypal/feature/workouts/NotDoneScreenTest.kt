package com.myfamilypal.feature.workouts

import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseDetailViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.HealthEffect
import com.myfamilypal.feature.workouts.adapters.inbound.Load
import com.myfamilypal.feature.workouts.adapters.inbound.PlanNotice
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutEditViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsPlanViewModel
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.INVERTED_ROW
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.LEGS1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.MARINA
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.withTimeoutOrNull
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import kotlin.test.assertEquals
import kotlin.test.assertNull
import kotlin.test.assertTrue

internal const val NOT_DONE = "Não foi possível concluir. Verifique a conexão e tente de novo."

/** DIV-2180 and DIV-2172: what the service refused or did not answer is said, and nothing is left open and silent. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class NotDoneScreenTest {
    @get:Rule val compose = createComposeRule()
    private val world = HealthWorld()
    private val x by lazy { LibraryScreens(compose, world) }

    @Test
    fun `DIV-2180 excluir um exercicio que o servico recusa fecha a confirmacao e avisa`() {
        world.exerciseDeletion = MfpError.Network()
        x.detail(INVERTED_ROW, GUILHERME)
        x.tapLabel("Excluir")
        x.tap("Excluir")
        x.sees(NOT_DONE)
        x.doesNotSee("Excluir “")
        assertEquals(0, x.backs)
        world.exerciseDeletion = null
        x.tapLabel("Excluir")
        x.tap("Excluir")
        assertEquals(1, x.backs)
    }

    @Test
    fun `(RF-SAU-EXERCICIO-004) C04 Excluir o unico exercicio de um treino`() {
        world.exerciseDeletion = MfpError.Conflict("exercise-is-only-exercise-of-workout")
        val name = world.exercise(INVERTED_ROW).name
        x.detail(INVERTED_ROW, GUILHERME)
        x.tapLabel("Excluir")
        x.tap("Excluir")
        x.sees("“$name” é o único exercício de um treino. Edite ou exclua esse treino antes.")
        x.doesNotSee(NOT_DONE, "Excluir “")
        assertEquals(0, x.backs)
        assertEquals(name, world.exercise(INVERTED_ROW).name, "nothing was deleted")
    }

    @Test
    fun `DIV-2172 excluir um treino no editor sem conexao fecha a confirmacao e avisa`() {
        world.deleteUnavailable = true
        x.open(MfpRoute.WorkoutEdit(LEGS1))
        x.tap("Excluir treino")
        x.tap("Excluir")
        x.sees(NOT_DONE)
        x.doesNotSee("Excluir “")
        assertEquals(0, x.backs)
        assertTrue(LEGS1 in world.store.workouts)
    }

    @Test
    fun `DIV-2172 salvar um treino sem conexao avisa, e tentar de novo salva`() {
        world.answersLost = true
        x.open(MfpRoute.WorkoutEdit(LEGS1))
        x.tap("Salvar")
        x.sees(NOT_DONE)
        assertEquals(0, x.backs)
        world.answersLost = false
        x.tap("Salvar")
        assertEquals(1, x.backs)
    }
}

/** DIV-2172 in Treinos: deleting a workout, copying to someone and copying from someone. */
class PlanNotDoneTest {
    @get:Rule val main = MainDispatcherRule()
    private val world = HealthWorld()

    private suspend fun TestScope.fails(vm: WorkoutsPlanViewModel, ask: () -> Unit, confirm: () -> Unit) {
        ask()
        advanceUntilIdle()
        confirm()
        advanceUntilIdle()
        assertNull((vm.state.value as Load.Ready).value.overlay)
        assertEquals(PlanNotice.NotSaved, vm.notice.first())
    }

    private fun TestScope.plan() = WorkoutsPlanViewModel(world.workouts, world.exercises).also { it.load(); advanceUntilIdle() }

    @Test
    fun `DIV-2172 excluir um treino pelo plano sem conexao avisa`() = runTest(main.dispatcher) {
        world.deleteUnavailable = true
        val vm = plan()
        fails(vm, { vm.openDay(2); vm.openWorkoutActions(); vm.askDeleteWorkout() }, vm::deleteWorkout)
        assertTrue(LEGS1 in world.store.workouts)
    }

    @Test
    fun `DIV-2172 tocar duas vezes em Excluir exclui o treino e nao diz que falhou`() = runTest(main.dispatcher) {
        val vm = plan()
        vm.openDay(2)
        vm.openWorkoutActions()
        vm.askDeleteWorkout()
        advanceUntilIdle()
        vm.deleteWorkout()
        vm.deleteWorkout()
        advanceUntilIdle()
        assertTrue(LEGS1 !in world.store.workouts)
        assertNull(withTimeoutOrNull(1_000) { vm.notice.first() })
    }

    @Test
    fun `DIV-2172 excluir de novo o treino que ja saiu, com a resposta perdida, termina`() = runTest(main.dispatcher) {
        world.answersLost = true
        val vm = plan()
        fails(vm, { vm.openDay(2); vm.openWorkoutActions(); vm.askDeleteWorkout() }, vm::deleteWorkout)
        assertTrue(LEGS1 !in world.store.workouts)
        world.answersLost = false
        vm.askDeleteWorkout()
        vm.deleteWorkout()
        advanceUntilIdle()
        assertNull(withTimeoutOrNull(1_000) { vm.notice.first() })
        assertTrue((vm.state.value as Load.Ready).value.overview.workouts.none { it.id == LEGS1 })
    }

    @Test
    fun `DIV-2180 excluir de novo o exercicio que ja saiu volta uma vez so`() = runTest(main.dispatcher) {
        world.answersLost = true
        val vm = ExerciseDetailViewModel(world.exercises, world.workouts)
        vm.load(INVERTED_ROW, GUILHERME)
        advanceUntilIdle()
        vm.confirmDelete()
        advanceUntilIdle()
        assertEquals(HealthEffect.NotSaved, vm.effect.first())
        world.answersLost = false
        vm.confirmDelete()
        vm.confirmDelete()
        advanceUntilIdle()
        assertEquals(HealthEffect.Back, vm.effect.first())
        assertNull(withTimeoutOrNull(1_000) { vm.effect.first() })
    }

    @Test
    fun `DIV-2172 no editor, excluir de novo o treino que ja saiu volta uma vez so`() = runTest(main.dispatcher) {
        world.answersLost = true
        val vm = WorkoutEditViewModel(world.workouts)
        vm.load(LEGS1)
        advanceUntilIdle()
        vm.delete()
        advanceUntilIdle()
        assertEquals(HealthEffect.NotSaved, vm.effect.first())
        world.answersLost = false
        vm.delete()
        vm.delete()
        advanceUntilIdle()
        assertEquals(HealthEffect.Back, vm.effect.first())
        assertNull(withTimeoutOrNull(1_000) { vm.effect.first() })
    }

    @Test
    fun `DIV-2172 copiar um treino para alguem sem conexao avisa`() = runTest(main.dispatcher) {
        world.copyUnavailable = true
        val vm = plan()
        fails(vm, { vm.openDay(2); vm.openWorkoutActions(); vm.copyWorkout() }, vm::copy)
    }

    @Test
    fun `DIV-2172 copiar o plano de alguem sem conexao avisa`() = runTest(main.dispatcher) {
        world.copyUnavailable = true
        val vm = plan()
        fails(vm, vm::openCopyFrom, { vm.copyFrom(world.store.plans.getValue(MARINA).id) })
    }
}
