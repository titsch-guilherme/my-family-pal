package com.myfamilypal.feature.menu

import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MenuServing
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-ALI-CARDAPIO-004: adjust a meal (prototype Cardapio, state `refeicao`). */
class RfAliCardapio004Test : MenuScreenTest() {
    private val wed = LocalDate.of(2026, 12, 16)

    @Test
    fun `(RF-ALI-CARDAPIO-004) C01 Trocar a receita - o jantar de quarta passa a usar a receita escolhida`() {
        val s = screens(MenuWorld().withDraft())
        s.meal(wed, Meal.Dinner)
        s.click("Trocar a receita")
        s.exists("Escolher a receita")
        s.clickLast("Salada de grão-de-bico")
        assertEquals(listOf("Salada de grão-de-bico"), s.mealNames())
        s.click("Salvar")
        assertEquals(1, s.world.navigator.backs)
        assertEquals("Salada de grão-de-bico", s.world.meal(wed, Meal.Dinner)!!.recipeName)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-004) C01 Trocar a receita - a semana lida com atraso depois de salvar entra sozinha na tela (DIV-1310)`() {
        val s = screens(MenuWorld().withDraft())
        s.week(NEXT_WEEK)
        s.world.changes.changed()
        s.idle(ms = 1_100) // the view still has the week as it was
        s.exists("14 a 20 de dezembro · rascunho")
        s.world.state.menus = s.world.state.menus - NEXT_WEEK
        s.idle(ms = 4_000)
        s.exists("Ainda não há cardápio para esta semana")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-004) C02 Ajustar porção manualmente - a porção fica marcada como manual`() {
        val s = screens(MenuWorld().withDraft())
        s.meal(wed, Meal.Dinner)
        s.click("Marina")
        s.type("Porção, em porções", "1,5")
        s.click("Salvar")
        assertEquals(MenuServing("marina", 1.5, manual = true), s.world.meal(wed, Meal.Dinner)!!.servings.first { it.memberId == "marina" })
        assertEquals(MenuServing("guilherme", 1.0, manual = false), s.world.meal(wed, Meal.Dinner)!!.servings.first { it.memberId == "guilherme" })
    }

    @Test
    fun `(RF-ALI-CARDAPIO-004) C03 Receita de categoria incompatível - avisa e pede confirmação (permitido)`() {
        val s = screens(MenuWorld().withDraft())
        s.meal(wed, Meal.Dinner)
        s.click("Trocar a receita")
        s.clickLast("Mamão com aveia")
        s.exists("Usar “Mamão com aveia” no jantar?")
        s.exists("a categoria não combina com o jantar", substring = true)
        s.click("Usar mesmo assim")
        assertEquals(listOf("Mamão com aveia"), s.mealNames())
    }

    @Test
    fun `(RF-ALI-CARDAPIO-004) C03 mais de um motivo - cada um é uma frase (DIV-2622)`() {
        val s = screens(MenuWorld().withDraft())
        s.meal(wed, Meal.Dinner)
        s.click("Trocar a receita")
        s.clickLast("Frango ao curry com arroz")
        s.exists("lactose de Guilherme. Não combina com a dieta vegetariana de Marina.", substring = true)
    }
}
