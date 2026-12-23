package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.workouts.adapters.inbound.Load
import com.myfamilypal.feature.workouts.adapters.inbound.PlanUi
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsPlanViewModel
import com.myfamilypal.feature.workouts.application.WorkoutUseCases
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.WorkoutRepository
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

/**
 * (RNF-CQRS-CONS-001) ADR-0078: a read of the plan can wait seconds for the projection after a command. A workout the
 * person opened while it was on its way stays open when it arrives (E2E journey Android 03/06 against dev).
 */
class Adr0078PlanoAbertoTest {
    @get:Rule val portuguese = PortugueseRule()
    @get:Rule val main = MainDispatcherRule()

    /** The next list read waits for [answer]. */
    private class SlowList(private val real: WorkoutRepository) : WorkoutRepository by real {
        var answer: CompletableDeferred<Unit>? = null
        override suspend fun list(memberId: String): MfpResult<List<Workout>> = run { answer?.await(); real.list(memberId) }
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 a workout opened while the plan is read again stays open`() = runTest(main.dispatcher) {
        val world = HealthWorld()
        val slow = SlowList(world.store.workoutRepository)
        val workouts = WorkoutUseCases(slow, world.store.exercises, world.store.healthMembers, world.store.sessionProbe, world.store.clock) { "id" }
        val vm = WorkoutsPlanViewModel(workouts, world.exercises).also { it.load() }
        advanceUntilIdle()

        val answer = CompletableDeferred<Unit>().also { slow.answer = it }
        vm.load()
        advanceUntilIdle()
        vm.openWorkout(PULL1)
        answer.complete(Unit)
        advanceUntilIdle()

        val ui = assertIs<Load.Ready<PlanUi>>(vm.state.value).value
        assertEquals(PULL1, ui.workoutId)
        assertEquals(true, ui.dayTab)
    }
}
