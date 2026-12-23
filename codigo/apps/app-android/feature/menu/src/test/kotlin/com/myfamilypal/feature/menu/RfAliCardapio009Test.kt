package com.myfamilypal.feature.menu

import com.myfamilypal.core.navigation.MfpRoute
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** RF-ALI-CARDAPIO-009: warnings when the targets cannot be met (prototype Cardapio, `avisos`). */
class RfAliCardapio009Test : MenuScreenTest() {
    @Test
    fun `(RF-ALI-CARDAPIO-009) C01 Cobertura baixa - Meta de proteína de Marina não atendida e sugere receitas ou a meta`() {
        val s = screens(MenuWorld().withDraft())
        s.week(NEXT_WEEK)
        s.exists("Meta de proteína de Marina não atendida")
        s.exists("A meta de proteína de Marina ficou em 82% em Terça, 15. Mais 2 dias com meta fora da faixa. Cadastre mais receitas ou ajuste a meta.")
        s.click("Ver meta da Marina")
        assertEquals(MfpRoute.MacroTargets("marina"), s.world.navigator.routes.last())
    }

    @Test
    fun `(RF-ALI-CARDAPIO-009) C02 Ninguém tem meta - avisa que não há cobertura e leva a Metas diárias de macros`() {
        val w = MenuWorld().withDraft()
        w.state.menus = w.state.menus + (NEXT_WEEK to w.menu(NEXT_WEEK)!!.copy(coverage = emptyList(), warnings = listOf("no-targets")))
        val s = screens(w)
        s.week(NEXT_WEEK)
        s.exists("Ninguém da família tem meta")
        s.exists("O cardápio usa 1 porção para cada um e não há cobertura a calcular.")
        s.click("Metas diárias de macros")
        assertEquals(MfpRoute.MacroTargets("guilherme"), s.world.navigator.routes.last())
    }

    @Test
    fun `(RF-ALI-CARDAPIO-009) C03 Poucas receitas - repete receitas acima do limite de variedade e avisa`() {
        val s = screens(MenuWorld().withDraft())
        s.week(NEXT_WEEK)
        s.click("Mais 2 avisos")
        s.exists("Há poucas receitas para variar: algumas se repetem mais de duas vezes na semana.")
        assertTrue(s.world.menu(NEXT_WEEK)!!.meals.count { it.recipeId == "receita-salada-de-grao-de-bico" } > 2)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-009) RN-ALI-CARDAPIO-015 - com dois ou mais avisos a tela mostra um só e "Mais N avisos" abre a lista`() {
        val s = screens(MenuWorld().withDraft())
        s.week(NEXT_WEEK)
        s.exists("Meta de proteína de Marina não atendida")
        s.absent("Há poucas receitas para variar: algumas se repetem mais de duas vezes na semana.")
        s.click("Mais 2 avisos")
        s.exists("Há poucas receitas para variar: algumas se repetem mais de duas vezes na semana.")
        s.click("Mostrar menos")
        s.absent("Há poucas receitas para variar: algumas se repetem mais de duas vezes na semana.")
        s.exists("Mais 2 avisos")
    }
}
