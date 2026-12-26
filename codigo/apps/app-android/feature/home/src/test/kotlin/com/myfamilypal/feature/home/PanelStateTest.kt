package com.myfamilypal.feature.home

import com.myfamilypal.feature.home.adapters.inbound.Load
import com.myfamilypal.feature.home.adapters.inbound.PanelUiState
import com.myfamilypal.feature.home.domain.HealthDay
import com.myfamilypal.feature.home.domain.HealthSetup
import com.myfamilypal.feature.home.domain.HealthToday
import com.myfamilypal.feature.home.domain.HomeHealthSummary
import com.myfamilypal.feature.home.domain.HomeNutritionSummary
import com.myfamilypal.feature.home.domain.MacroToday
import com.myfamilypal.feature.home.domain.MealSlot
import com.myfamilypal.feature.home.domain.MemberHealth
import com.myfamilypal.feature.home.domain.MemberNutrition
import com.myfamilypal.feature.home.domain.NutritionDay
import com.myfamilypal.feature.home.domain.NutritionSetup
import com.myfamilypal.feature.home.domain.NutritionToday
import com.myfamilypal.feature.home.domain.PanelSlot
import com.myfamilypal.feature.home.domain.WorkoutState
import com.myfamilypal.feature.home.domain.panelOrder
import java.time.LocalDate
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

// Each widget of the panel loads or fails on its own (RN-INI-PAINEL-011) and none shows a partial number (INI-P-24).
class PanelStateTest {
    private val today = LocalDate.of(2026, 12, 8)
    private val meals = listOf(MealSlot.Breakfast, MealSlot.Lunch, MealSlot.Dinner)

    /** [complete]: days ago with every planned meal logged, out of three days read. */
    private fun nutrition(vararg complete: Int): Load<HomeNutritionSummary> {
        val none = MacroToday(0.0, null)
        val days = (2 downTo 0).map { ago -> (ago in complete).let { NutritionDay(today.minusDays(ago.toLong()), meals, if (it) meals else emptyList(), it) } }
        return Load.Ready(
            HomeNutritionSummary(today, today.minusDays(2), listOf(MemberNutrition("me", NutritionToday(0.0, null, none, none, none), days)), NutritionSetup(0, 1, 0, 7, everHadMenu = true, loggedAnyMeal = true)),
        )
    }

    private val health = Load.Ready(
        HomeHealthSummary(
            date = today,
            from = today.minusDays(2),
            members = listOf(MemberHealth("me", HealthToday(WorkoutState.NoPlan, null, null, null, null), (2 downTo 0).map { HealthDay(today.minusDays(it.toLong()), 0, false, true) }, null, 0)),
            setup = HealthSetup(0, hasPlan = false, everHadGoal = false, hasProgress = false),
        ),
    )
    private val ready = PanelUiState(
        me = "me",
        now = today.atTime(19, 30),
        order = panelOrder(diary = true, menu = true, workouts = true, goals = true),
        members = Load.Ready(emptyList()),
        menus = Load.Ready(emptyList()),
        nutrition = nutrition(0, 1),
        health = health,
    )

    private fun PanelUiState.slots(load: Load<Unit>) = order.filter { load(it) == load }

    @Test fun `tudo carregando no começo e tudo pronto no fim`() {
        val start = PanelUiState("me", ready.now, ready.order)
        assertEquals(PanelSlot.entries, start.slots(Load.Loading))
        assertEquals(PanelSlot.entries, ready.slots(Load.Ready(Unit)))
    }

    @Test fun `RF-INI-PAINEL-008 C08 a falha de Saúde fica nos widgets que dependem dela, sem sequência zerada`() {
        val failed = ready.copy(health = Load.Failed)
        assertEquals(listOf(PanelSlot.Diary, PanelSlot.MenuToday, PanelSlot.MenuWeek), failed.slots(Load.Ready(Unit)))
        assertNull(failed.today)
        assertNull(failed.streak)
    }

    @Test fun `a falha do cardápio não derruba o diário nem os treinos`() {
        assertEquals(listOf(PanelSlot.MenuToday, PanelSlot.MenuWeek), ready.copy(menus = Load.Failed).slots(Load.Failed))
    }

    @Test fun `o dia não mostra número parcial enquanto Saúde carrega`() {
        val waiting = ready.copy(health = Load.Loading)
        assertNull(waiting.today)
        assertEquals(Load.Loading, waiting.load(PanelSlot.FullDay))
        assertEquals(Load.Ready(Unit), waiting.load(PanelSlot.Diary))
    }

    @Test fun `com Saúde escondida o dia conta só o diário`() {
        val alone = ready.copy(health = null, order = panelOrder(diary = true, menu = true, workouts = false, goals = false))
        assertEquals(alone.order, alone.slots(Load.Ready(Unit)))
        assertEquals(true, alone.today?.complete)
        assertEquals(2, alone.streak?.days)
    }

    @Test fun `a sequência que enche o período espera os dias anteriores`() {
        val full = ready.copy(nutrition = nutrition(0, 1, 2))
        assertNull(full.streak)
        assertEquals(Load.Loading, full.load(PanelSlot.Streak))
        assertEquals(Load.Failed, full.copy(earlierDays = Load.Failed).load(PanelSlot.Streak))
        assertEquals(13, full.copy(earlierDays = Load.Ready(10)).streak?.days)
        assertEquals(20, full.copy(earlierDays = Load.Ready(10), keptBest = 20).best)
    }

    @Test fun `os dias anteriores não atrapalham a sequência que cabe no período`() {
        assertEquals(Load.Ready(Unit), ready.copy(earlierDays = Load.Failed).load(PanelSlot.Streak))
        assertEquals(2, ready.streak?.days)
    }

    @Test fun `RF-INI-PAINEL-011 o resumo do dia some com o diário escondido ou com erro`() {
        assertEquals(ready.nutrition, ready.energy)
        assertNull(ready.copy(nutrition = Load.Failed).energy)
        assertNull(ready.copy(order = listOf(PanelSlot.Goals)).energy)
    }
}
