package com.myfamilypal.feature.menu

import com.myfamilypal.feature.menu.domain.MenuStatus
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** RF-ALI-CARDAPIO-011: today's menu (prototype Cardapio, state `hoje`). */
class RfAliCardapio011Test : MenuScreenTest() {
    @Test
    fun `(RF-ALI-CARDAPIO-011) C01 Hoje - as refeições de hoje e de amanhã, com as porções de cada um`() {
        val s = screens()
        s.today()
        s.exists("Hoje, sábado 12")
        s.exists("Amanhã, domingo 13")
        assertEquals(listOf("Pão com ovos mexidos", "Frango ao curry com arroz", "Iogurte com granola", "Omelete de legumes", "Arroz com frango grelhado"), s.mealNames())
        assertTrue(s.hasLabel("Guilherme, 1 porção"))
        s.absent("Rascunho")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-011) C02 Cardápio em rascunho - mostra o conteúdo com o selo Rascunho`() {
        val w = MenuWorld()
        w.state.menus = w.state.menus + (WEEK to w.menu(WEEK)!!.copy(status = MenuStatus.Draft))
        val s = screens(w)
        s.today()
        s.exists("Rascunho")
        assertEquals(5, s.mealNames().size)
    }
}
