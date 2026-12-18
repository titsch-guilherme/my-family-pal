package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpError
import java.time.DayOfWeek
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.workouts.adapters.inbound.HealthEffect
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsPlanViewModel
import com.myfamilypal.feature.workouts.fake.FakeHealthStore
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.domain.PlanModel
import com.myfamilypal.feature.workouts.domain.Plans
import com.myfamilypal.feature.workouts.domain.WorkoutPlan
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import java.time.Clock
import java.time.Duration
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** RF-SAU-TREINO-010: structure plan with rest days (TreinosPlano · visaoGeral). */
class RfSauTreino010Test {
    @get:Rule val main = MainDispatcherRule()

    private val abc = listOf("A", "B", "C", null, "A2", "B2", "C2", null)

    @Test
    fun `(RF-SAU-TREINO-010) C01 Plano por estrutura com folgas`() = runTest {
        val o = HealthWorld().workouts.overview(GUILHERME).ok()
        val plan = o.plan!!
        assertEquals(PlanModel.Cycle, plan.model)
        assertEquals(8, plan.cycle.size, "\"Ciclo de 8 dias\"")
        assertEquals(6 to 2, plan.cycle.count { it != null } to plan.cycle.count { it == null }, "\"6 treinos, 2 folgas\"")
        o.days.mapNotNull { it.workout }.forEach { assertTrue(it.exercises.isNotEmpty() && it.lastSessionOn != null) }
    }

    @Test
    fun `(RF-SAU-TREINO-010) C02 Exemplos de estrutura`() {
        listOf(listOf("A", "B", "C", null), listOf("A", null, "B", null), listOf("A", "B", "C", "D", "E", null, null)).forEach {
            assertTrue(Plans.validate(WorkoutPlan("p", "m", "Exemplo", PlanModel.Cycle, cycle = it)), it.toString())
        }
        assertFalse(Plans.validate(WorkoutPlan("p", "m", "Só folga", PlanModel.Cycle, cycle = listOf(null, null))))
    }

    @Test
    fun `(RF-SAU-TREINO-010) C03 ciclo de tamanho dias`() {
        mapOf("A B C folga A B C folga" to 8, "A B C D folga A B C D folga" to 10, "A B C D E" to 5).forEach { (structure, size) ->
            val plan = WorkoutPlan("p", "m", "Exemplo", PlanModel.Cycle, cycle = structure.split(" ").map { it.takeIf { w -> w != "folga" } })
            assertTrue(Plans.validate(plan), structure)
            assertEquals(size, plan.cycle.size)
        }
    }

    @Test
    fun `(RF-SAU-TREINO-010) C04 Proximo treino pula a folga`() = runTest(main.dispatcher) {
        assertEquals(4, Plans.nextPosition(abc, lastDonePosition = 2), "position 4 is the suggested rest; position 5 is next")
        val world = HealthWorld()
        world.store.plans[GUILHERME] = world.store.plans.getValue(GUILHERME).copy(lastDonePosition = 2)
        val vm = WorkoutsPlanViewModel(world.workouts, world.exercises)
        vm.load()
        advanceUntilIdle()
        vm.start(world.workouts.overview(GUILHERME).ok().nextDay!!.workout!!.id)
        advanceUntilIdle()
        assertEquals(MfpRoute.WorkoutSession(workoutId = "w-push2", memberId = GUILHERME), assertIs<HealthEffect.Navigate>(vm.effect.first()).route, "\"Iniciar treino\" opens it")
    }

    @Test
    fun `(RF-SAU-TREINO-010) C05 Dias livres`() = runTest {
        val later = FakeHealthStore.prototype(Clock.offset(FakeHealthStore.prototypeClock(), Duration.ofDays(3)))
        assertEquals(HealthWorld().workouts.overview(GUILHERME).ok().nextPosition, HealthWorld(later).workouts.overview(GUILHERME).ok().nextPosition, "no position skipped for the time passed")
    }

    @Test
    fun `(RF-SAU-TREINO-010) C06 Volta ao inicio`() {
        assertEquals(0, Plans.nextPosition(abc, lastDonePosition = 6))
        assertEquals(0, Plans.nextPosition(abc, lastDonePosition = 7))
    }

    @Test
    fun `(RF-SAU-TREINO-010) C07 Reordenar o ciclo`() = runTest {
        val world = HealthWorld()
        val sessions = world.store.history.toMap()
        val moved = world.workouts.movePlanDay(GUILHERME, 3, 1).ok()
        assertNull(moved.cycle[1], "the rest is now position 2")
        assertEquals(listOf("w-push1", null, "w-pull1", "w-legs1"), moved.cycle.take(4))
        assertEquals(sessions, world.store.history.toMap())
    }

    @Test
    fun `(RF-SAU-TREINO-010) C08 Trocar o modelo do plano`() = runTest {
        val world = HealthWorld()
        val before = world.store.workouts.keys.toSet()
        val plan = world.store.plans.getValue(GUILHERME)
        assertEquals(listOf("w-push1", "w-pull1", "w-legs1", null, "w-push2", "w-pull2", "w-legs2"), Plans.weekOf(plan).values.toList(), "the sheet starts from the structure")
        assertIs<MfpError.Validation>(world.workouts.planByWeekday(GUILHERME, DayOfWeek.entries.associateWith { null }, emptyMap()).failed(), "each workout needs a weekday")
        assertEquals(plan, world.store.plans.getValue(GUILHERME))
        val weekly = world.workouts.planByWeekday(GUILHERME, mapOf(DayOfWeek.MONDAY to "w-push1"), emptyMap()).ok()
        assertEquals(PlanModel.Weekly, weekly.model)
        assertEquals(before, world.store.workouts.keys.toSet(), "the workouts stay")
        val back = world.workouts.planByStructure(GUILHERME).ok()
        assertEquals(listOf("w-push1") + List(6) { null }, back.cycle)
    }
}
