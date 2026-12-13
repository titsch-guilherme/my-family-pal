package com.myfamilypal.feature.menu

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
        assertTrue(s.hasLabel("Marina, 1,75 porções"))
        assertTrue(s.hasLabel("Guilherme, 1,5 porções"))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-001) C02 Semana sem cardápio - Ainda não há cardápio para esta semana e Gerar cardápio para adultos`() {
        val s = screens()
        s.week(NEXT_WEEK)
        s.exists("Ainda não há cardápio para esta semana")
        s.exists("Gerar cardápio")
        s.exists("Repetir uma semana")
    }
}
