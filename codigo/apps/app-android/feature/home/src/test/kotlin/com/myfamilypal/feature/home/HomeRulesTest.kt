package com.myfamilypal.feature.home

import com.myfamilypal.feature.home.domain.FailedInvite
import com.myfamilypal.feature.home.domain.GreetingPeriod
import com.myfamilypal.feature.home.domain.MealSlot
import com.myfamilypal.feature.home.domain.MenuMeal
import com.myfamilypal.feature.home.domain.Notice
import com.myfamilypal.feature.home.domain.WeekMenu
import com.myfamilypal.feature.home.domain.firstName
import com.myfamilypal.feature.home.domain.greetingPeriod
import com.myfamilypal.feature.home.domain.nextMeal
import com.myfamilypal.feature.home.domain.noticeStack
import java.time.Instant
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.ZoneId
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

    @Test fun `RF-INI-RESUMO-001 C01, C02, C03 e C04 saudação por período e primeiro nome`() {
        assertEquals(GreetingPeriod.Morning, greetingPeriod(at(5)))
        assertEquals(GreetingPeriod.Morning, greetingPeriod(at(11, 59)))
        assertEquals(GreetingPeriod.Afternoon, greetingPeriod(at(12)))
        assertEquals(GreetingPeriod.Evening, greetingPeriod(at(18)))
        assertEquals(GreetingPeriod.Evening, greetingPeriod(at(4, 59)))
        assertEquals("Guilherme", firstName("  Guilherme Titschkoski "))
    }

    @Test fun `RF-INI-RESUMO-001 C05 vale o horário de onde o membro está`() {
        val instant = Instant.parse("2026-12-08T09:00:00Z")
        fun period(zone: String) = greetingPeriod(LocalDateTime.ofInstant(instant, ZoneId.of(zone)))
        assertEquals(GreetingPeriod.Morning, period("Europe/Lisbon"))
        assertEquals(GreetingPeriod.Evening, period("America/New_York"))
    }

    private fun slot(now: LocalDateTime, vararg meals: Pair<LocalDate, MealSlot>) = nextMeal(listOf(menu(false, *meals)), now)?.meal?.slot

    @Test fun `RF-INI-RESUMO-003 C01 a próxima refeição é a da janela atual`() {
        assertEquals(MealSlot.Lunch, slot(at(13), today to MealSlot.Lunch, today to MealSlot.Dinner))
        assertEquals(MealSlot.Lunch, slot(at(9), today to MealSlot.Lunch, today to MealSlot.Dinner))
    }

    @Test fun `RF-INI-RESUMO-003 C02 a janela troca às 14h01`() {
        val meals = arrayOf(today to MealSlot.Lunch, today to MealSlot.AfternoonSnack, today to MealSlot.Dinner)
        assertEquals(MealSlot.Lunch, slot(at(14), *meals))
        assertEquals(MealSlot.AfternoonSnack, slot(at(14, 1), *meals))
    }

    @Test fun `RF-INI-RESUMO-003 C03 jantar até as 22h e depois a refeição de amanhã`() {
        val m = menu(true, today to MealSlot.Dinner, today.plusDays(1) to MealSlot.Breakfast)
        assertEquals(MealSlot.Dinner, nextMeal(listOf(m), at(22))?.meal?.slot)
        val next = nextMeal(listOf(m), at(22, 30))!!
        assertEquals(MealSlot.Breakfast, next.meal.slot)
        assertEquals(true, next.tomorrow)
        assertEquals(true, next.draft)
    }

    @Test fun `RF-INI-RESUMO-003 C04 sem a refeição da janela vale a seguinte`() {
        assertEquals(MealSlot.Dinner, slot(at(15), today to MealSlot.Lunch, today to MealSlot.Dinner))
    }

    @Test fun `RF-INI-RESUMO-003 C05 às 23h sem lanche da noite vem o café de amanhã`() {
        assertEquals(MealSlot.Breakfast, slot(at(23), today to MealSlot.Dinner, today.plusDays(1) to MealSlot.Breakfast))
    }

    @Test fun `RF-INI-RESUMO-003 C06 o lanche da noite vale até as 4h`() {
        val meals = arrayOf(today to MealSlot.LateSnack, today.plusDays(1) to MealSlot.Breakfast)
        assertEquals(MealSlot.LateSnack, slot(at(23), *meals))
        assertEquals(MealSlot.LateSnack, slot(at(1, 0, today.plusDays(1)), *meals))
        assertEquals(MealSlot.Breakfast, slot(at(4, 1, today.plusDays(1)), *meals))
    }

    @Test fun `RF-INI-RESUMO-003 C08 sem cardápio não há cartão`() {
        assertNull(nextMeal(listOf(null), at(12)))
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
}
