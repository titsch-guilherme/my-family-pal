package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.workouts.adapters.inbound.Load
import com.myfamilypal.feature.workouts.adapters.inbound.PlanOverlay
import com.myfamilypal.feature.workouts.adapters.inbound.PlanUi
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsPlanViewModel
import com.myfamilypal.feature.workouts.application.WorkoutUseCases
import com.myfamilypal.feature.workouts.domain.Plans
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.WorkoutPlan
import com.myfamilypal.feature.workouts.domain.WorkoutRepository
import com.myfamilypal.feature.workouts.domain.Workouts
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.advanceTimeBy
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import kotlin.test.Test
import kotlin.test.assertEquals

/**
 * DIV-2160: two quick changes of the plan go one after the other. The first one may wait seconds (the gateway refused it
 * and it goes again, DIV-2125), and landing after the second it would take the second away.
 */
class PlanWritesInOrderTest {
    @get:Rule val main = MainDispatcherRule()

    private val world = HealthWorld()

    /** The first save waits for its answer, which is a refusal when it completes with false; the others are answered at once. */
    private val first = CompletableDeferred<Boolean>()
    private var sent = 0

    /** While set, the reads of the plan wait for it. */
    private var slowRead: CompletableDeferred<Unit>? = null
    private val service = object : WorkoutRepository by world.store.workoutRepository {
        private suspend fun <T> answer(save: suspend () -> MfpResult<T>): MfpResult<T> =
            if (++sent == 1 && !first.await()) MfpResult.Failure(MfpError.Network()) else save()
        override suspend fun save(workout: Workout) = answer { world.store.workoutRepository.save(workout) }
        override suspend fun savePlan(plan: WorkoutPlan) = answer { world.store.workoutRepository.savePlan(plan) }
        override suspend fun activePlan(memberId: String): MfpResult<WorkoutPlan?> {
            slowRead?.await()
            return world.store.workoutRepository.activePlan(memberId)
        }
    }
    private val vm = WorkoutsPlanViewModel(
        WorkoutUseCases(service, world.store.exercises, world.store.healthMembers, world.store.sessionProbe, world.store.clock) { "id" },
        world.exercises,
    )

    private fun TestScope.opened(): PlanUi {
        vm.load()
        advanceUntilIdle()
        vm.openWorkout(PULL1)
        return shown()
    }
    private fun shown() = (vm.state.value as Load.Ready).value
    private fun ids(w: Workout?) = w!!.exercises.map { it.id }
    private fun days() = shown().overview.days.map { it.workout?.id }

    @Test
    fun `(RF-SAU-TREINO-012) C01 Arrastar duas vezes seguidas, com a primeira demorando, guarda as duas`() = runTest(main.dispatcher) {
        val before = opened().day!!.exercises
        vm.moveExerciseTo(0, 1)
        vm.moveExerciseTo(2, 3)
        advanceUntilIdle()
        assertEquals(1, sent, "the second waits for the first")
        val both = Workouts.moveBlock(Workouts.moveBlock(before, 0, 1), 2, 3).map { it.id }
        assertEquals(both, ids(shown().day), "both are on screen meanwhile")

        first.complete(true)
        advanceUntilIdle()

        assertEquals(2, sent)
        assertEquals(both, ids(world.workout(PULL1)))
        assertEquals(both, ids(shown().day))
    }

    @Test
    fun `(RF-SAU-TREINO-012) C01 Arrastar depois de remover, move o exercicio arrastado`() = runTest(main.dispatcher) {
        val before = opened().day!!.exercises
        vm.remove(before[0].id)
        vm.moveExerciseTo(2, 3)
        first.complete(true)
        advanceUntilIdle()
        val expected = (listOf(before[1], before[3], before[2]) + before.drop(4)).map { it.id }
        assertEquals(expected, ids(world.workout(PULL1)))
        assertEquals(expected, ids(shown().day))
    }

    @Test
    fun `(RF-SAU-TREINO-012) C01 Arrastar, a primeira ordem recusada nao leva a segunda`() = runTest(main.dispatcher) {
        val before = opened().day!!.exercises
        vm.moveExerciseTo(0, 1)
        vm.moveExerciseTo(2, 3)
        first.complete(false)
        advanceUntilIdle()
        val second = Workouts.moveBlock(before, 2, 3).map { it.id }
        assertEquals(second to second, ids(world.workout(PULL1)) to ids(shown().day))
    }

    @Test
    fun `(RF-SAU-TREINO-012) C02 Mover para cima, a leitura que comecou antes nao traz a ordem antiga (DIV-2292)`() = runTest(main.dispatcher) {
        val before = opened().day!!.exercises
        first.complete(true)
        // The read takes the workouts, then waits for the plan while the exercise moves.
        val read = CompletableDeferred<Unit>().also { slowRead = it }
        vm.load()
        runCurrent()
        vm.move(before[1].id, up = true)
        runCurrent()
        val moved = Workouts.move(before, before[1].id, up = true).map { it.id }
        assertEquals(moved, ids(shown().day), "the move shows at once")

        val seen = mutableListOf<List<String>>()
        val watch = launch { vm.state.collect { seen += ids((it as Load.Ready).value.day) } }
        slowRead = null
        read.complete(Unit)
        advanceUntilIdle()
        watch.cancel()
        assertEquals(setOf(moved), seen.toSet(), "the old order never comes back")
    }

    @Test
    fun `(RF-SAU-TREINO-012) C02 Mover duas vezes, a espera pela primeira ordem nao a traz de volta (DIV-2292)`() = runTest(main.dispatcher) {
        val before = opened().day!!.exercises
        first.complete(true)
        vm.move(before[1].id, up = true)
        runCurrent()
        // The read that waits for the first order has it, and is answered after the second is saved.
        val read = CompletableDeferred<Unit>().also { slowRead = it }
        advanceTimeBy(301)
        slowRead = null
        vm.move(before[1].id, up = false)
        runCurrent()
        val seen = mutableListOf<List<String>>()
        val watch = launch { vm.state.collect { seen += ids((it as Load.Ready).value.day) } }
        read.complete(Unit)
        advanceUntilIdle()
        watch.cancel()
        assertEquals(setOf(before.map { it.id }), seen.toSet())
    }

    @Test
    fun `(RF-SAU-TREINO-010) C07 Arrastar dois dias seguidos, com o primeiro demorando, guarda os dois`() = runTest(main.dispatcher) {
        opened()
        val plan = world.store.plans.getValue(GUILHERME)
        vm.moveDay(0, 1)
        vm.moveDay(1, 2)
        first.complete(true)
        advanceUntilIdle()
        val both = Plans.moveDay(Plans.moveDay(plan, 0, 1), 1, 2).cycle
        assertEquals(both, world.store.plans.getValue(GUILHERME).cycle)
        assertEquals(both, days())
    }

    @Test
    fun `(RF-SAU-TREINO-010) C07 Um dia arrastado sobre uma ordem recusada nao move outro dia`() = runTest(main.dispatcher) {
        opened()
        val cycle = world.store.plans.getValue(GUILHERME).cycle
        vm.moveDay(0, 1)
        vm.moveDay(1, 2)
        first.complete(false)
        advanceUntilIdle()
        assertEquals(1, sent, "the second is not sent")
        assertEquals(cycle to cycle, world.store.plans.getValue(GUILHERME).cycle to days())
    }

    @Test
    fun `(RF-SAU-TREINO-010) C07 Um dia arrastado depois da recusa, com a tela ainda na ordem recusada, nao move outro dia`() = runTest(main.dispatcher) {
        opened()
        val cycle = world.store.plans.getValue(GUILHERME).cycle
        vm.moveDay(0, 1)
        advanceUntilIdle()
        val read = CompletableDeferred<Unit>().also { slowRead = it }
        first.complete(false)
        advanceUntilIdle()
        // The refused order is still on screen: the read that takes it back has not arrived.
        vm.moveDay(1, 2)
        read.complete(Unit)
        advanceUntilIdle()
        assertEquals(cycle to cycle, world.store.plans.getValue(GUILHERME).cycle to days())
        // With the days read again, dragging works.
        vm.moveDay(0, 1)
        advanceUntilIdle()
        assertEquals(Plans.moveDay(world.store.plans.getValue(GUILHERME).copy(cycle = cycle), 0, 1).cycle, world.store.plans.getValue(GUILHERME).cycle)
    }

    @Test
    fun `(RF-SAU-TREINO-012) C02 O que foi aberto enquanto a mudanca esperava continua aberto`() = runTest(main.dispatcher) {
        val before = opened().day!!.exercises
        vm.openActions(before[1].id)
        vm.move(before[1].id, up = true)
        advanceUntilIdle()
        vm.close()
        vm.editSets(before[2].id)
        first.complete(true)
        advanceUntilIdle()
        assertEquals(before[2].id, (shown().overlay as? PlanOverlay.Sets)?.exerciseId)
        assertEquals(before[1].id, world.workout(PULL1).exercises.first().id)
    }
}
