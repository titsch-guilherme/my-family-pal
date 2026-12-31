package com.myfamilypal.feature.menu

import com.myfamilypal.feature.menu.adapters.inbound.MenuRoute
import com.myfamilypal.feature.menu.adapters.inbound.MenuWeekViewModel
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** RF-ALI-CARDAPIO-001: the week's menu (prototype Cardapio, states `semana` and `vazio`). */
class RfAliCardapio001Test : MenuScreenTest() {
    @Test
    fun `(RF-ALI-CARDAPIO-001) C01 Ver um dia - refeições do dia com receita, kcal por porção, porções de cada membro e o selo`() {
        val s = screens()
        s.week()
        s.exists("Esta semana")
        s.exists("7 a 13 de dezembro · aprovado")
        s.click("Qua 9")
        s.exists("Quarta, 9")
        assertEquals(listOf("Pão com ovos mexidos", "Frango ao curry com arroz", "Iogurte com granola", "Omelete de legumes"), s.mealNames())
        s.exists("CAFÉ DA MANHÃ")
        s.exists("234 kcal por porção")
        assertTrue(s.hasLabel("Marina, 1,75 porção"))
        assertTrue(s.hasLabel("Guilherme, 1,5 porção"))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-001) C02 Semana sem cardápio - Ainda não há cardápio para esta semana e Gerar cardápio para adultos`() {
        val s = screens()
        s.week(NEXT_WEEK)
        s.exists("Ainda não há cardápio para esta semana")
        s.exists("Gerar cardápio")
        s.exists("Repetir uma semana")
    }

    /** "Revisar" of the assistant opens the week of its card; the member goes on from there. */
    @Test
    fun `(RF-ALI-CARDAPIO-001, RF-IA-CONVERSA-006) aberto na semana que o assistente montou, e só ao abrir`() {
        val s = screens()
        s.world.withDraft()
        val vm = MenuWeekViewModel(s.world.useCases, s.world.changes)
        s.show { MenuRoute(vm, week = NEXT_WEEK.plusDays(2).toString()) }
        s.exists("14 a 20 de dezembro · rascunho")
        s.tap("Semana anterior")
        s.exists("Esta semana")
        // Turning the device draws the screen again.
        s.show { MenuRoute(vm, week = NEXT_WEEK.plusDays(2).toString()) }
        s.exists("Esta semana")
    }
}
