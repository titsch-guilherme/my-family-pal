package com.myfamilypal.feature.menu

import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MenuStatus
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-ALI-CARDAPIO-005: approve the menu (prototype Cardapio, states `aprovar` and `aprovado`). */
class RfAliCardapio005Test : MenuScreenTest() {
    @Test
    fun `(RF-ALI-CARDAPIO-005) C01 Aprovação - Aprovar e confirmar muda o estado para Aprovado`() {
        val s = screens(MenuWorld().withDraft())
        s.week(NEXT_WEEK)
        s.click("Aprovar")
        s.exists("Aprovar o cardápio de 14 a 20 dez?")
        s.clickLast("Aprovar")
        s.exists("14 a 20 de dezembro · aprovado")
        assertEquals(MenuStatus.Approved, s.world.menu(NEXT_WEEK)!!.status)
        s.exists("Cardápio de 14 a 20 dez aprovado.")
        s.absent("Rascunho.", substring = true)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-005) C02 Edição de cardápio aprovado - ajustar uma refeição mantém o cardápio Aprovado`() {
        val s = screens()
        s.meal(LocalDate.of(2026, 12, 13), Meal.Lunch)
        s.type("Porção, em porções", "2")
        s.click("Salvar")
        assertEquals(1, s.world.navigator.backs)
        assertEquals(2.0, s.world.meal(LocalDate.of(2026, 12, 13), Meal.Lunch)!!.servings.first { it.memberId == "guilherme" }.servings)
        assertEquals(MenuStatus.Approved, s.world.menu(WEEK)!!.status)
        s.week()
        s.exists("7 a 13 de dezembro · aprovado")
    }
}
