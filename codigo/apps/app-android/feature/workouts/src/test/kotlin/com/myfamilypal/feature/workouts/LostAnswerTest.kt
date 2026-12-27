package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseDetailViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseLibraryViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.Load
import com.myfamilypal.feature.workouts.adapters.inbound.PlanNotice
import com.myfamilypal.feature.workouts.adapters.inbound.PlanUi
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsPlanViewModel
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.THEO
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNotEquals

/** DIV-2099: the service did it but the answer was lost, so the member touches again: nothing is added twice. */
class LostAnswerTest {
    @get:Rule val main = MainDispatcherRule()
    private val world = HealthWorld()
    private fun cycle() = world.store.plans.getValue(GUILHERME).cycle

    @Test
    fun `DIV-2099 Adicionar 2 ao treino outra vez nao repete os exercicios`() = runTest(main.dispatcher) {
        val before = world.workout(PULL1).exercises.map { it.exerciseId }
        val vm = ExerciseLibraryViewModel(world.exercises, world.workouts)
        vm.load(MfpRoute.ExerciseLibrary(mode = "pick", workoutId = PULL1, memberId = GUILHERME))
        advanceUntilIdle()
        listOf("face-pull", "plank").forEach(vm::toggle)
        world.answersLost = true
        vm.addSelected()
        advanceUntilIdle()
        world.answersLost = false
        vm.addSelected()
        advanceUntilIdle()
        assertEquals(before + listOf("face-pull", "plank"), world.workout(PULL1).exercises.map { it.exerciseId })
    }

    @Test
    fun `DIV-2099 Adicionar ao treino pelo detalhe outra vez nao repete o exercicio`() = runTest(main.dispatcher) {
        fun count() = world.store.workouts.values.sumOf { w -> w.exercises.count { it.exerciseId == "plank" } }
        val before = count()
        val vm = ExerciseDetailViewModel(world.exercises, world.workouts)
        vm.load("plank", GUILHERME)
        advanceUntilIdle()
        world.answersLost = true
        vm.addToWorkout()
        advanceUntilIdle()
        world.answersLost = false
        vm.addToWorkout()
        advanceUntilIdle()
        assertEquals(before + 1, count())
    }

    @Test
    fun `DIV-2099 Adicionar folga outra vez poe uma so, e duas folgas pedidas continuam duas`() = runTest(main.dispatcher) {
        val before = cycle()
        val vm = plan()
        world.answersLost = true
        vm.addRest()
        advanceUntilIdle()
        world.answersLost = false
        vm.addRest()
        advanceUntilIdle()
        assertEquals(before + null, cycle())
        vm.addRest()
        vm.addRest()
        advanceUntilIdle()
        assertEquals(before + listOf(null, null, null), cycle())
    }

    @Test
    fun `DIV-2174 Tirar do plano outra vez nao tira o dia seguinte`() = runTest(main.dispatcher) {
        val before = cycle()
        val vm = plan()
        fun removeSecondDay() { vm.openDay(1); vm.askRemoveFromPlan(); vm.removeFromPlan() }
        world.answersLost = true
        world.readsFail = true
        removeSecondDay()
        advanceUntilIdle()
        assertEquals(PlanNotice.NotSaved, vm.notice.first())
        world.answersLost = false
        world.readsFail = false
        removeSecondDay()
        advanceUntilIdle()
        assertIs<PlanNotice.RemovedFromPlan>(vm.notice.first())
        assertEquals(before.filterIndexed { i, _ -> i != 1 }, cycle())
    }

    @Test
    fun `DIV-2174 com o plano mudado em outro aparelho, Tirar do plano nao tira outro treino`() = runTest(main.dispatcher) {
        val vm = plan()
        vm.openDay(1)
        vm.askRemoveFromPlan()
        val changed = world.store.plans.getValue(GUILHERME).let { it.copy(cycle = it.cycle.reversed()) }
        world.store.plans[GUILHERME] = changed
        vm.removeFromPlan()
        advanceUntilIdle()
        assertEquals(PlanNotice.NotSaved, vm.notice.first())
        assertEquals(changed.cycle, cycle())
        assertEquals(changed.cycle, assertIs<Load.Ready<PlanUi>>(vm.state.value).value.overview.plan?.cycle, "the screen shows the plan as it is now")
    }

    @Test
    fun `DIV-2099 Usar um treino que ja existe outra vez poe um dia so`() = runTest(main.dispatcher) {
        val before = cycle()
        val vm = plan()
        world.answersLost = true
        vm.addToPlan(PULL1)
        advanceUntilIdle()
        world.answersLost = false
        vm.addToPlan(PULL1)
        advanceUntilIdle()
        assertEquals(before + PULL1, cycle())
    }

    @Test
    fun `DIV-2099 Adicionar 2 ao treino depois de abrir um exercicio e voltar nao repete os exercicios`() = runTest(main.dispatcher) {
        val before = world.workout(PULL1).exercises.map { it.exerciseId }
        val route = MfpRoute.ExerciseLibrary(mode = "pick", workoutId = PULL1, memberId = GUILHERME)
        val vm = ExerciseLibraryViewModel(world.exercises, world.workouts)
        vm.load(route)
        advanceUntilIdle()
        listOf("face-pull", "plank").forEach(vm::toggle)
        world.answersLost = true
        vm.addSelected()
        advanceUntilIdle()
        world.answersLost = false
        vm.load(route)
        advanceUntilIdle()
        vm.addSelected()
        advanceUntilIdle()
        assertEquals(before + listOf("face-pull", "plank"), world.workout(PULL1).exercises.map { it.exerciseId })
    }

    @Test
    fun `DIV-2099 com a folga da tentativa perdida ja na tela, Adicionar folga poe outra`() = runTest(main.dispatcher) {
        val before = cycle()
        val vm = plan()
        world.answersLost = true
        vm.addRest()
        advanceUntilIdle()
        world.answersLost = false
        vm.load()
        advanceUntilIdle()
        vm.addRest()
        advanceUntilIdle()
        assertEquals(before + listOf(null, null), cycle())
    }

    @Test
    fun `DIV-2099 uma falha no plano de outra pessoa nao atrapalha, a folga repetida continua uma so`() = runTest(main.dispatcher) {
        val theo = THEO
        world.store.plans[theo] = world.store.plans.getValue(GUILHERME).copy(id = "plan-theo", memberId = theo)
        val before = world.store.plans.getValue(theo).cycle
        val vm = plan()
        world.answersLost = true
        vm.addRest()
        advanceUntilIdle()
        vm.selectMember(theo)
        advanceUntilIdle()
        vm.addRest()
        advanceUntilIdle()
        world.answersLost = false
        vm.addRest()
        advanceUntilIdle()
        assertEquals(before + null, world.store.plans.getValue(theo).cycle)
    }

    private suspend fun firstOfPlan() = world.workouts.create(GUILHERME, "Treino A", listOf("plank", "push-up"), planName = "Meu plano")
    private fun made() = world.store.workouts.values.filter { it.name == "Treino A" }

    /** The plan was not saved, and the workout could not be taken away. */
    private suspend fun leaveOneBehind() {
        world.store.archive(GUILHERME)
        world.planFailure = MfpError.Server(429)
        world.deleteUnavailable = true
        assertIs<MfpResult.Failure>(firstOfPlan())
        world.planFailure = null
        world.deleteUnavailable = false
        assertEquals(1, made().size)
    }

    @Test
    fun `DIV-2170 o primeiro treino de um plano novo que ficou sem o plano e usado na tentativa seguinte`() = runTest(main.dispatcher) {
        leaveOneBehind()
        assertIs<MfpResult.Success<*>>(firstOfPlan())
        assertEquals(listOf(made().single().id), cycle())
        assertEquals("Meu plano", world.store.plans.getValue(GUILHERME).name)
    }

    @Test
    fun `DIV-2170 se o treino que ficou foi excluido, a tentativa seguinte cria outro`() = runTest(main.dispatcher) {
        leaveOneBehind()
        val left = made().single().id
        world.workouts.delete(left)
        assertIs<MfpResult.Success<*>>(firstOfPlan())
        assertNotEquals(left, made().single().id)
        assertEquals(listOf(made().single().id), cycle())
    }

    @Test
    fun `DIV-2171 o plano novo que entrou sem a resposta chegar vale, com o seu treino`() = runTest(main.dispatcher) {
        world.store.archive(GUILHERME)
        world.answersLost = true
        assertIs<MfpResult.Success<*>>(firstOfPlan())
        assertEquals(listOf(made().single().id), cycle())
    }

    @Test
    fun `DIV-2171 sem saber se o plano entrou, o treino fica, e a tentativa seguinte usa o mesmo`() = runTest(main.dispatcher) {
        world.store.archive(GUILHERME)
        world.answersLost = true
        world.planUnread = true
        assertIs<MfpResult.Failure>(firstOfPlan())
        assertEquals(listOf(made().single().id), cycle(), "the plan that was made keeps its workout")
        val left = made().single().id
        world.answersLost = false
        world.planUnread = false
        assertIs<MfpResult.Success<*>>(firstOfPlan())
        assertEquals(left, made().single().id)
        assertEquals(listOf(left), cycle())
    }

    @Test
    fun `DIV-2171 uma recusa depois da resposta perdida nao tira o treino do plano que entrou`() = runTest(main.dispatcher) {
        world.store.archive(GUILHERME)
        world.answersLost = true
        world.planUnread = true
        assertIs<MfpResult.Failure>(firstOfPlan())
        world.answersLost = false
        world.planFailure = MfpError.Server(429)
        assertIs<MfpResult.Failure>(firstOfPlan())
        assertEquals(listOf(made().single().id), cycle(), "the plan that was made keeps its workout")
        world.planFailure = null
        world.planUnread = false
        assertIs<MfpResult.Success<*>>(firstOfPlan())
        assertEquals(listOf(made().single().id), cycle())
    }

    @Test
    fun `DIV-2171 o plano recusado leva o treino junto`() = runTest(main.dispatcher) {
        world.store.archive(GUILHERME)
        world.planFailure = MfpError.Validation(code = "invalid-plan-name")
        assertIs<MfpResult.Failure>(firstOfPlan())
        assertEquals(0, made().size)
    }

    private fun kotlinx.coroutines.test.TestScope.plan() = WorkoutsPlanViewModel(world.workouts, world.exercises).also {
        it.load()
        advanceUntilIdle()
    }
}
