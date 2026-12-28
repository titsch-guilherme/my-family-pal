package com.myfamilypal.feature.workouts

import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseLibraryViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.HealthEffect
import com.myfamilypal.feature.workouts.adapters.inbound.Load
import com.myfamilypal.feature.workouts.adapters.inbound.PlanNotice
import com.myfamilypal.feature.workouts.adapters.inbound.PlanOverlay
import com.myfamilypal.feature.workouts.adapters.inbound.PlanUi
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsPlanViewModel
import com.myfamilypal.feature.workouts.domain.ActiveSessionInfo
import com.myfamilypal.feature.workouts.domain.PlanModel
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.LEGS1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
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
import java.time.DayOfWeek
import java.time.LocalTime
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** DIV-2173: a change of the plan or of a workout that the service refused or did not answer is said. */
class PlanChangeNotDoneTest {
    @get:Rule val main = MainDispatcherRule()
    private val world = HealthWorld()
    private val before = world.workout(PULL1).exercises

    private fun TestScope.day() = WorkoutsPlanViewModel(world.workouts, world.exercises).also { it.load(); advanceUntilIdle(); it.openWorkout(PULL1) }
    private fun WorkoutsPlanViewModel.ui(): PlanUi = assertIs<Load.Ready<PlanUi>>(state.value).value
    private suspend fun WorkoutsPlanViewModel.nothingElseSaid() = assertNull(withTimeoutOrNull(1_000) { notice.first() })

    /** "Por estrutura" is only offered for a plan by weekday. */
    private fun byWeekday() {
        val plan = world.store.plans.getValue(GUILHERME)
        world.store.plans[GUILHERME] = plan.copy(model = PlanModel.Weekly, cycle = emptyList(), weekly = mapOf(DayOfWeek.MONDAY to PULL1, DayOfWeek.THURSDAY to LEGS1))
    }

    /** [act] closes what it was asked from, says that it was not done, and leaves the workout on screen as it was. */
    private suspend fun TestScope.fails(vm: WorkoutsPlanViewModel, act: () -> Unit) {
        world.saveUnavailable = true
        act()
        advanceUntilIdle()
        assertEquals(PlanNotice.NotSaved, vm.notice.first())
        vm.nothingElseSaid()
        assertNull(vm.ui().overlay)
        assertEquals(before, vm.ui().day?.exercises)
    }

    @Test
    fun `DIV-2173 mover, superset e trocar sem conexao avisam`() = runTest(main.dispatcher) {
        val vm = day()
        fails(vm) { vm.openActions(before[1].id); vm.move(before[1].id, up = true) }
        fails(vm) { vm.undoSuperset(before.first { it.supersetGroup != null }.id) }
        fails(vm) { vm.openActions(before[0].id); vm.superset(before[0].id) }
        vm.openSwap(before[0].id)
        advanceUntilIdle()
        val suggestion = assertIs<PlanOverlay.Swap>(vm.ui().overlay).suggestions.first().id
        fails(vm) { vm.swapTo(suggestion) }
    }

    @Test
    fun `DIV-2173 remover um exercicio sem conexao avisa e nao diz que removeu`() = runTest(main.dispatcher) {
        val vm = day()
        fails(vm) { vm.openActions(before[0].id); vm.remove(before[0].id) }
        world.saveUnavailable = false
        vm.remove(before[0].id)
        advanceUntilIdle()
        assertIs<PlanNotice.Removed>(vm.notice.first())
        assertEquals(before.drop(1).map { it.id }, vm.ui().day?.exercises?.map { it.id })
    }

    @Test
    fun `DIV-2173 desfazer a remocao sem conexao avisa`() = runTest(main.dispatcher) {
        val vm = day()
        vm.remove(before[0].id)
        advanceUntilIdle()
        assertIs<PlanNotice.Removed>(vm.notice.first())
        world.saveUnavailable = true
        vm.undoRemove()
        advanceUntilIdle()
        assertEquals(PlanNotice.NotSaved, vm.notice.first())
    }

    @Test
    fun `DIV-2173 com a resposta perdida, a tela mostra o que o servico fez`() = runTest(main.dispatcher) {
        val vm = day()
        world.answersLost = true
        vm.remove(before[0].id)
        advanceUntilIdle()
        assertEquals(PlanNotice.NotSaved, vm.notice.first())
        assertEquals(before.drop(1).map { it.id }, vm.ui().day?.exercises?.map { it.id })
    }

    @Test
    fun `DIV-2173 sem conexao nem para ler, o plano continua na tela`() = runTest(main.dispatcher) {
        val vm = day()
        world.readsFail = true
        fails(vm) { vm.remove(before[0].id) }
    }

    @Test
    fun `DIV-2173 adicionar folga e voltar para a estrutura sem conexao avisam`() = runTest(main.dispatcher) {
        val vm = day()
        world.planFailure = MfpError.Network()
        fails(vm, vm::addRest)
        byWeekday()
        fails(vm) { vm.openPlanMenu(); vm.useStructure() }
    }

    @Test
    fun `DIV-2173 tocar duas vezes em voltar para a estrutura muda o plano e nao diz que falhou`() = runTest(main.dispatcher) {
        byWeekday()
        val vm = day()
        vm.openPlanMenu()
        vm.useStructure()
        vm.useStructure()
        advanceUntilIdle()
        assertEquals(listOf(PULL1, null, null, LEGS1, null, null, null), world.store.plans.getValue(GUILHERME).cycle)
        vm.nothingElseSaid()
    }

    @Test
    fun `DIV-2173 descartar para comecar outro avisa quando falha, e tocar duas vezes comeca uma so`() = runTest(main.dispatcher) {
        world.store.activeSessions[GUILHERME] = ActiveSessionInfo("s-1", GUILHERME, "Pernas 1", 1, 5, LocalTime.of(7, 0))
        val vm = day()
        world.discardUnavailable = true
        vm.start(LEGS1)
        advanceUntilIdle()
        fails(vm, vm::discardAndStart)
        assertTrue(GUILHERME in world.store.activeSessions)
        world.discardUnavailable = false
        vm.start(LEGS1)
        advanceUntilIdle()
        vm.discardAndStart()
        vm.discardAndStart()
        advanceUntilIdle()
        assertIs<HealthEffect.Navigate>(vm.effect.first())
        assertNull(withTimeoutOrNull(1_000) { vm.effect.first() })
        vm.nothingElseSaid()
    }

    @Test
    fun `DIV-2173 trocar pela biblioteca sem conexao avisa, e tocar duas vezes volta uma vez so`() = runTest(main.dispatcher) {
        val vm = ExerciseLibraryViewModel(world.exercises, world.workouts)
        vm.load(MfpRoute.ExerciseLibrary(mode = "swap", workoutId = PULL1, workoutExerciseId = before[0].id, memberId = GUILHERME))
        advanceUntilIdle()
        world.saveUnavailable = true
        vm.swap()
        advanceUntilIdle()
        assertEquals(HealthEffect.NotSaved, vm.effect.first())
        world.saveUnavailable = false
        vm.swap()
        vm.swap()
        advanceUntilIdle()
        assertEquals(HealthEffect.Back, vm.effect.first())
        assertNull(withTimeoutOrNull(1_000) { vm.effect.first() })
    }

    @Test
    fun `DIV-2173 excluir de novo o plano guardado que ja saiu termina`() = runTest(main.dispatcher) {
        val saved = world.store.plans.getValue(GUILHERME).id
        world.workouts.archivePlan(saved).ok()
        world.answersLost = true
        world.workouts.deletePlan(saved).failed()
        world.answersLost = false
        world.workouts.deletePlan(saved).ok()
    }

    @Test
    fun `DIV-2173 a semana que nao foi salva continua na folha`() = runTest(main.dispatcher) {
        val vm = day()
        vm.openWeekly()
        vm.setWeekday(DayOfWeek.SUNDAY, LEGS1)
        world.planFailure = MfpError.Network()
        vm.saveWeekly()
        advanceUntilIdle()
        val sheet = assertIs<PlanOverlay.Weekly>(vm.ui().overlay)
        assertEquals(LEGS1, sheet.workouts[DayOfWeek.SUNDAY])
        assertTrue(sheet.failed && !sheet.saving)
        world.planFailure = null
        vm.saveWeekly()
        advanceUntilIdle()
        assertNull(vm.ui().overlay)
        assertEquals(LEGS1, world.store.plans.getValue(GUILHERME).weekly[DayOfWeek.SUNDAY])
    }
}

/** DIV-2173 on screen: the sheets that keep what was typed say it themselves, over the button. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class PlanSheetNotSavedTest {
    @get:Rule val compose = createComposeRule()
    private val world = HealthWorld()
    private val x by lazy { LibraryScreens(compose, world) }

    @Test
    fun `DIV-2173 series que nao foram salvas continuam na folha, com o aviso`() {
        x.plan()
        x.tap("Puxar 1")
        x.tapLabel("Ações de Rosca direta")
        x.tap("Editar séries e descanso")
        x.type("Repetições da série 1", "7")
        world.saveUnavailable = true
        x.tap("Pronto")
        x.sees(NOT_DONE)
        world.saveUnavailable = false
        x.tap("Pronto")
        x.settle()
        x.doesNotSee(NOT_DONE)
        assertEquals(7, world.workout(PULL1).exercises.first { it.name == "Rosca direta" }.sets.first().reps)
    }
}
