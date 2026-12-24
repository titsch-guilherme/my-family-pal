package com.myfamilypal.feature.workouts

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.workouts.adapters.inbound.HealthEffect
import com.myfamilypal.feature.workouts.adapters.inbound.Load
import com.myfamilypal.feature.workouts.adapters.inbound.PlanOverlay
import com.myfamilypal.feature.workouts.adapters.inbound.PlanUi
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutEditViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsPlanViewModel
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.LEGS1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.MARINA
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.THEO
import com.myfamilypal.feature.workouts.domain.PlanModel
import com.myfamilypal.feature.workouts.domain.PlanPlacement
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import java.time.DayOfWeek
import java.time.LocalDate
import java.time.LocalTime
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlin.test.assertTrue

/**
 * The TreinosPlano states of r09 (acoesTreino, editarTreino, excluirTreino, planoSemanal, criarPlano, copiarDe) as the
 * screen drives them, scenario by scenario.
 */
class RfSauTreinoPlanStatesTest {
    @get:Rule val main = MainDispatcherRule()

    private fun ui(vm: WorkoutsPlanViewModel) = assertIs<Load.Ready<PlanUi>>(vm.state.value).value

    @Test
    fun `(RF-SAU-TREINO-004) C01 Atualizar carga - Editar treino salva o nome e os exercicios`() = runTest(main.dispatcher) {
        val world = HealthWorld()
        val sessions = world.store.history.toMap()
        val plan = WorkoutsPlanViewModel(world.workouts, world.exercises)
        plan.load()
        advanceUntilIdle()
        plan.openDay(2)
        plan.openWorkoutActions()
        assertEquals(PlanOverlay.WorkoutActions(LEGS1), ui(plan).overlay, "\"Ações do treino\" of Pernas 1")
        plan.editWorkout()
        assertEquals(HealthEffect.Navigate(MfpRoute.WorkoutEdit(LEGS1)), plan.effect.first())

        val edit = WorkoutEditViewModel(world.workouts)
        edit.load(LEGS1)
        advanceUntilIdle()
        val last = world.workout(LEGS1).exercises.last()
        edit.setName("Pernas A")
        edit.remove(last.id)
        edit.save()
        advanceUntilIdle()
        assertEquals(HealthEffect.Back, edit.effect.first())
        assertEquals("Pernas A", world.workout(LEGS1).name)
        assertFalse(world.workout(LEGS1).exercises.any { it.id == last.id })
        assertEquals(sessions, world.store.history.toMap(), "logged sessions do not change (RN-SAU-TREINO-006)")
    }

    @Test
    fun `(RF-SAU-TREINO-005) C01 Exclusao - pelo dialogo Excluir treino`() = runTest(main.dispatcher) {
        val world = HealthWorld()
        val sessions = world.store.history.toMap()
        val vm = WorkoutsPlanViewModel(world.workouts, world.exercises)
        vm.load()
        advanceUntilIdle()
        vm.openDay(2)
        vm.openWorkoutActions()
        vm.askDeleteWorkout()
        assertEquals(PlanOverlay.DeleteWorkout(LEGS1), ui(vm).overlay, "\"Excluir “Pernas 1”?\"")
        vm.deleteWorkout()
        advanceUntilIdle()
        val o = ui(vm).overview
        assertNull(ui(vm).overlay)
        assertFalse(o.workouts.any { it.id == LEGS1 }, "out of the list")
        assertFalse(LEGS1 in o.plan!!.cycle, "out of the plan")
        assertEquals(sessions, world.store.history.toMap(), "the session history stays")
    }

    @Test
    fun `(RF-SAU-TREINO-005) C01 Exclusao - no editor`() = runTest(main.dispatcher) {
        val world = HealthWorld()
        val edit = WorkoutEditViewModel(world.workouts)
        edit.load(LEGS1)
        advanceUntilIdle()
        edit.askDelete()
        edit.delete()
        advanceUntilIdle()
        assertEquals(HealthEffect.Back, edit.effect.first())
        assertFalse(LEGS1 in world.store.workouts)
    }

    @Test
    fun `(RF-SAU-TREINO-006) C01 Montar o plano - faixa da semana de Marina`() = runTest {
        val o = HealthWorld().workouts.overview(MARINA).ok()
        assertEquals(PlanModel.Weekly, o.plan!!.model)
        assertEquals(DayOfWeek.entries, o.days.map { it.weekday })
        assertEquals(listOf("A", null, "B", null, "C", null, null), o.days.map { d -> d.workout?.let { "ABC"[listOf("w-marina-a", "w-marina-b", "w-marina-c").indexOf(it.id)].toString() } })
    }

    @Test
    fun `(RF-SAU-TREINO-006) C02 Proximo treino - amanha 18h00 com B`() = runTest {
        val o = HealthWorld().workouts.overview(MARINA).ok()
        assertEquals(LocalDate.of(2026, 12, 9), o.nextDate, "today is Tuesday 8: \"amanhã\"")
        assertEquals("w-marina-b", o.nextDay?.workout?.id)
        assertEquals(LocalTime.of(18, 0), o.nextDay?.time)
    }

    @Test
    fun `(RF-SAU-TREINO-006) C03 Folga - domingo`() = runTest {
        val sunday = HealthWorld().workouts.overview(MARINA).ok().days.single { it.weekday == DayOfWeek.SUNDAY }
        assertNull(sunday.workout, "\"Folga\"")
    }

    @Test
    fun `(RF-SAU-TREINO-010) criarPlano - Salvar leva o nome e o modelo para o primeiro treino`() = runTest(main.dispatcher) {
        val world = HealthWorld()
        world.store.workouts.values.removeAll { it.memberId == GUILHERME }
        world.store.plans.remove(GUILHERME)
        val vm = WorkoutsPlanViewModel(world.workouts, world.exercises)
        vm.load()
        advanceUntilIdle()
        vm.openCreatePlan()
        vm.setPlanName("Empurrar, puxar e pernas")
        vm.setPlanWeekly(true)
        vm.savePlan("Treino")
        val sheet = assertIs<PlanOverlay.NewWorkout>(ui(vm).overlay)
        assertEquals("Treino A" to DayOfWeek.TUESDAY, sheet.name to sheet.weekday)
        vm.chooseExercises()
        assertEquals(
            HealthEffect.Navigate(MfpRoute.ExerciseLibrary(mode = "pick", memberId = GUILHERME, newName = "Treino A", placement = "tue", planName = "Empurrar, puxar e pernas")),
            vm.effect.first(),
        )
        world.workouts.create(GUILHERME, "Treino A", listOf("barbell-bench-press"), PlanPlacement.of("tue"), planName = "Empurrar, puxar e pernas").ok()
        val plan = world.store.plans.getValue(GUILHERME)
        assertEquals("Empurrar, puxar e pernas", plan.name)
        assertEquals(PlanModel.Weekly, plan.model)
        assertEquals(setOf(DayOfWeek.TUESDAY), plan.weekly.keys, "today's weekday")
    }

    @Test
    fun `(RF-SAU-TREINO-016) C01 Copiar para outro adulto - copiarDe lista os planos dos outros adultos`() = runTest(main.dispatcher) {
        val world = HealthWorld()
        world.store.workouts.values.removeAll { it.memberId == GUILHERME }
        world.store.plans.remove(GUILHERME)
        val vm = WorkoutsPlanViewModel(world.workouts, world.exercises)
        vm.load()
        advanceUntilIdle()
        vm.openCopyFrom()
        advanceUntilIdle()
        val sources = assertIs<PlanOverlay.CopyFrom>(ui(vm).overlay).sources
        assertEquals(listOf(MARINA), sources.map { it.member.id }, "Theo is a dependent: his plan is not offered")
        assertTrue(sources.none { it.member.id == THEO })
        vm.copyFrom(sources.single().plan.id)
        advanceUntilIdle()
        val copy = world.store.plans.getValue(GUILHERME)
        assertEquals("Semana ABC", copy.name)
        assertEquals(sources.single().plan.id, copy.copiedFrom)
        assertTrue(copy.weekly.values.filterNotNull().map(world::workout).all { it.memberId == GUILHERME && it.lastSessionOn == null }, "no session history")
    }

    @Test
    fun `(RF-SAU-TREINO-001) Treinos sem plano - a visao geral lista os treinos e abre o detalhe (DEC-192)`() = runTest(main.dispatcher) {
        val world = HealthWorld()
        world.store.plans.remove(GUILHERME)
        val vm = WorkoutsPlanViewModel(world.workouts, world.exercises)
        vm.load()
        advanceUntilIdle()
        val o = ui(vm).overview
        assertNull(o.plan)
        assertFalse(o.empty, "workouts without a plan are not the empty state")
        assertEquals(o.workouts.map { it.id }.toSet(), o.freeWorkouts.map { it.id }.toSet(), "every workout is under Treinos livres")
        assertEquals(o.freeWorkouts.map { it.lastSessionOn }.sortedByDescending { it }, o.freeWorkouts.map { it.lastSessionOn }, "the last done first")
        assertNull(ui(vm).day, "nothing opened yet")
        vm.openWorkout(LEGS1)
        assertEquals(LEGS1, ui(vm).day?.id)
        assertNull(ui(vm).dayNumber, "a workout outside the plan has no day number")
        assertTrue(ui(vm).dayTab)
    }
}
