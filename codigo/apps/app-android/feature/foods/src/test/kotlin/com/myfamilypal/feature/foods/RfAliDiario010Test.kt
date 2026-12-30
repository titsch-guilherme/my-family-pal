package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.domain.Meal
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class RfAliDiario010Test : FoodsScreenTest() {
    private fun snack() = s.world.state.diary.entries.filter { it.memberId == "guilherme" && it.date == s.world.state.diary.today && it.entry.meal == Meal.AfternoonSnack }

    @Test
    fun `(RF-ALI-DIARIO-010) C01 Copiar o café da manhã de ontem`() {
        s.diary(date = "2026-12-12")
        s.copyFrom("Ontem · Lanche da tarde", meal = 2)
        s.exists("2 itens copiados para o lanche da tarde.")
        assertTrue(snack().any { it.entry.name == "Granola" })
    }

    @Test
    fun `(RF-ALI-DIARIO-010) C01 copiar uma refeição de um item fala no singular (DIV-2475)`() {
        val d = s.world.state.diary
        val source = d.entries.filter { it.memberId == "guilherme" && it.date == d.today.minusDays(1) && it.entry.meal == Meal.AfternoonSnack }
        d.entries = d.entries - source.drop(1).toSet()
        s.diary()
        s.copyFrom("Ontem · Lanche da tarde", meal = 2)
        s.exists("1 item copiado para o lanche da tarde.")
    }

    @Test
    fun `(RF-ALI-DIARIO-010) C02 Refeição de destino já tem itens`() {
        s.diary()
        val before = snack().size
        s.copyFrom("Ontem · Lanche da tarde", meal = 2)
        assertEquals(before + 2, snack().size)
        s.exists("Maçã")
        s.exists("Iogurte natural integral")
    }

    @Test
    fun `(RF-ALI-DIARIO-010) C01 Copiar a partir do detalhe da refeição`() {
        s.meal("afternoon_snack")
        val before = snack().size
        s.copyFrom("Ontem · Lanche da tarde", meal = 0)
        assertEquals(before + 2, snack().size)
        s.exists("Iogurte natural integral")
    }
}

/** Opens "Copiar de outro dia" of the [meal]-th meal of the day and picks [source]. */
internal fun FoodsScreens.copyFrom(source: String, meal: Int) {
    clickAt("Copiar de outro dia", meal)
    exists("Copiar para o lanche da tarde de hoje")
    click(source, substring = true)
}
