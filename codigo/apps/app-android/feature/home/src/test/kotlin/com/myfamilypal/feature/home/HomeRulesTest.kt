package com.myfamilypal.feature.home

import com.myfamilypal.feature.home.adapters.inbound.HomeUiState
import com.myfamilypal.feature.home.adapters.inbound.Load
import com.myfamilypal.feature.home.domain.FailedInvite
import com.myfamilypal.feature.home.domain.FirstStep
import com.myfamilypal.feature.home.domain.GreetingPeriod
import com.myfamilypal.feature.home.domain.HomeContext
import com.myfamilypal.feature.home.domain.MealSlot
import com.myfamilypal.feature.home.domain.MenuMeal
import com.myfamilypal.feature.home.domain.Notice
import com.myfamilypal.feature.home.domain.PlanDay
import com.myfamilypal.feature.home.domain.StepFacts
import com.myfamilypal.feature.home.domain.WeekMenu
import com.myfamilypal.feature.home.domain.WorkoutDay
import com.myfamilypal.feature.home.domain.WorkoutPlanView
import com.myfamilypal.feature.home.domain.firstName
import com.myfamilypal.feature.home.domain.firstSteps
import com.myfamilypal.feature.home.domain.greetingPeriod
import com.myfamilypal.feature.home.domain.nextMeal
import com.myfamilypal.feature.home.domain.nextWorkout
import com.myfamilypal.feature.home.domain.noticeStack
import java.time.DayOfWeek
import java.time.LocalDate
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

// Rules of the Home on Android, the same scenarios as the web-app's domain tests. "Today" is Tuesday 8 Dec 2026.
class HomeRulesTest {
    private val today = LocalDate.of(2026, 12, 8)
    private fun at(h: Int, m: Int = 0, day: LocalDate = today) = day.atTime(h, m)
    private val week = LocalDate.of(2026, 12, 7)
    private fun menu(draft: Boolean = false, vararg meals: Pair<LocalDate, MealSlot>) =
        WeekMenu("M-1", week, draft, meals.map { (d, s) -> MenuMeal(d, s, "R-${s.wire}", "Receita ${s.wire} ${d.dayOfMonth}") })

    @Test fun `RF-ONB-MODULOS-001 the Home answers when the family is known or the reading failed`() {
        val state = HomeUiState(at(8))
        assertEquals(false, state.answered)
        assertEquals(false, state.copy(context = Load.Ready(HomeContext("Guilherme", familyId = null, memberId = null, isAdmin = false))).answered)
        assertEquals(true, state.copy(context = Load.Ready(HomeContext("Guilherme", "FAM-1", "MBR-1", isAdmin = true))).answered)
        assertEquals(true, state.copy(context = Load.Failed).answered)
    }

    @Test fun `RF-INI-RESUMO-001 C01 saudação por período e primeiro nome`() {
        assertEquals(GreetingPeriod.Morning, greetingPeriod(at(5)))
        assertEquals(GreetingPeriod.Morning, greetingPeriod(at(11, 59)))
        assertEquals(GreetingPeriod.Afternoon, greetingPeriod(at(12)))
        assertEquals(GreetingPeriod.Evening, greetingPeriod(at(18)))
        assertEquals(GreetingPeriod.Evening, greetingPeriod(at(4, 59)))
        assertEquals("Guilherme", firstName("  Guilherme Titschkoski "))
    }

    @Test fun `RF-INI-RESUMO-003 C01 a próxima refeição é a da janela atual`() {
        val m = menu(false, today to MealSlot.Lunch, today to MealSlot.Dinner)
        assertEquals(MealSlot.Dinner, nextMeal(listOf(m), at(19, 30))?.meal?.slot)
        assertEquals(MealSlot.Lunch, nextMeal(listOf(m), at(9))?.meal?.slot)
    }

    @Test fun `RF-INI-RESUMO-003 C03 depois da última refeição do dia vem a de amanhã`() {
        val m = menu(true, today to MealSlot.Dinner, today.plusDays(1) to MealSlot.Breakfast)
        val next = nextMeal(listOf(m), at(22, 30))!!
        assertEquals(MealSlot.Breakfast, next.meal.slot)
        assertEquals(true, next.tomorrow)
        assertEquals(true, next.draft)
    }

    @Test fun `RF-INI-RESUMO-003 C04 até as 4h vale o lanche da noite de ontem`() {
        val m = menu(false, today to MealSlot.LateSnack)
        val next = nextMeal(listOf(m), at(1, 0, today.plusDays(1)))!!
        assertEquals(MealSlot.LateSnack, next.meal.slot)
        assertEquals(false, next.tomorrow)
    }

    @Test fun `RF-INI-RESUMO-003 C08 sem cardápio não há cartão`() {
        assertNull(nextMeal(listOf(null), at(12)))
    }

    @Test fun `RF-INI-RESUMO-004 C01 próximo treino hoje, amanhã ou na data`() {
        val days = listOf(PlanDay(DayOfWeek.TUESDAY, "W-A", "19:00"), PlanDay(DayOfWeek.THURSDAY, "W-B", null))
        fun plan(d: DayOfWeek) = WorkoutPlanView(days, WorkoutPlanView.PlanNext(d, "W", "Treino"))
        assertEquals(WorkoutDay.Today, nextWorkout(plan(DayOfWeek.TUESDAY), at(8))!!.day)
        assertEquals("19:00", nextWorkout(plan(DayOfWeek.TUESDAY), at(8))!!.time)
        assertEquals(WorkoutDay.Tomorrow, nextWorkout(plan(DayOfWeek.WEDNESDAY), at(8))!!.day)
        assertEquals(WorkoutDay.OnDate(LocalDate.of(2026, 12, 10)), nextWorkout(plan(DayOfWeek.THURSDAY), at(8))!!.day)
        assertNull(nextWorkout(WorkoutPlanView(days, null), at(8)))
        assertNull(nextWorkout(null, at(8)))
    }

    @Test fun `RF-INI-RESUMO-002 C01 ordem dos avisos e dispensa por item`() {
        val invite = FailedInvite("I-1", "Ana", "MBR-ANA")
        val draft = menu(true, today to MealSlot.Lunch)
        val stack = noticeStack(listOf(invite), draft, true, week) { false }
        assertEquals(listOf("failed-invite:I-1", "draft-menu:M-1"), stack.map { it.key })
        assertEquals(listOf("no-menu:2026-12-07"), noticeStack(emptyList(), null, true, week) { false }.map { it.key })
        assertEquals(emptyList<Notice>(), noticeStack(listOf(invite), null, true, week) { it == "failed-invite:I-1" || it.startsWith("no-menu") })
    }

    @Test fun `RF-INI-RESUMO-006 C01 cardápio escondido no ambiente não gera aviso`() {
        assertEquals(emptyList<Notice>(), noticeStack(emptyList(), null, false, week) { false })
    }

    @Test fun `RF-INI-PASSOS-001 C01 família recém-criada vê os quatro passos em ordem`() {
        val steps = firstSteps(StepFacts(true, 0, 0, 0, 0, assistantLaunched = true), false)!!
        assertEquals(listOf(FirstStep.AddMembers, FirstStep.FirstRecipe, FirstStep.FirstWorkout, FirstStep.TalkToAssistant), steps.map { it.first })
    }

    @Test fun `RF-INI-PASSOS-001 C03 quem não é administrador não vê adicionar membros`() {
        val steps = firstSteps(StepFacts(false, null, 0, 0, 0, assistantLaunched = true), false)!!
        assertEquals(FirstStep.FirstRecipe, steps.first().first)
    }

    @Test fun `RF-INI-PASSOS-001 C04 sem assistente lançado o passo não aparece`() {
        val steps = firstSteps(StepFacts(true, 0, 0, 0, null, assistantLaunched = false), false)!!
        assertEquals(3, steps.size)
    }

    @Test fun `RF-INI-PASSOS-001 C05 tudo feito ou dispensado esconde a área`() {
        assertNull(firstSteps(StepFacts(true, 1, 1, 1, 1, assistantLaunched = true), false))
        assertNull(firstSteps(StepFacts(true, 0, 0, 0, 0, assistantLaunched = true), true))
        assertNull(firstSteps(StepFacts(true, null, 0, 0, 0, assistantLaunched = true), false))
    }

    @Test fun `RF-INI-RESUMO-006 C01 receitas escondidas no ambiente tiram o passo`() {
        val steps = firstSteps(StepFacts(true, 0, null, 0, 0, assistantLaunched = true, recipesLaunched = false), false)!!
        assertEquals(listOf(FirstStep.AddMembers, FirstStep.FirstWorkout, FirstStep.TalkToAssistant), steps.map { it.first })
    }

}
