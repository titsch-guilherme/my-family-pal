package com.myfamilypal.feature.menu

import com.myfamilypal.feature.menu.domain.MenuStatus
import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-ALI-CARDAPIO-012: repeat a previous week (prototype Cardapio, `duplicarSemana`). */
class RfAliCardapio012Test : MenuScreenTest() {
    @Test
    fun `(RF-ALI-CARDAPIO-012) C01 Replicar a semana passada - a semana atual recebe as refeições copiadas, em Rascunho`() {
        val w = MenuWorld()
        w.state.menus = w.state.menus - WEEK
        val s = screens(w)
        s.week()
        s.click("Repetir uma semana")
        s.exists("Repetir qual semana?")
        s.exists("aprovado · 28 refeições")
        s.click("30 nov a 6 dez")
        s.exists("7 a 13 de dezembro · rascunho")
        val menu = s.world.menu(WEEK)!!
        assertEquals(MenuStatus.Draft, menu.status)
        assertEquals(28, menu.meals.size)
        s.exists("Semana repetida em 7 a 13 dez.")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-012) DIV-206 Na próxima semana, a semana atual também pode ser repetida`() {
        val s = screens()
        s.week(NEXT_WEEK)
        s.click("Repetir uma semana")
        s.exists("7 a 13 dez")
        s.exists("aprovado · 25 refeições")
        s.click("7 a 13 dez")
        s.exists("14 a 20 de dezembro · rascunho")
        assertEquals(MenuStatus.Draft, s.world.menu(NEXT_WEEK)!!.status)
    }
}
