package com.myfamilypal.feature.menu

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.menu.adapters.inbound.MenuRoute
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.fake.FakeMenuPersona
import com.myfamilypal.feature.menu.fake.FakeMenuState
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** RF-ALI-CARDAPIO-013: the menu's first-use guide (prototype Cardapio, state `guia`; RN-ALI-CARDAPIO-014). */
class RfAliCardapio013Test : MenuScreenTest() {
    private fun guide() = screens(MenuWorld(FakeMenuPersona.FirstMenu)).also { it.week() }

    @Test
    fun `(RF-ALI-CARDAPIO-013) C01 Família sem cardápio vê o guia - passos a fazer na ordem e o feito no fim`() {
        val s = guide()
        s.exists("Prepare o primeiro cardápio")
        assertTrue(s.hasLabel("1 de 4 passos feitos", substring = true))
        s.exists("1 de 2 adultos")
        s.exists("1 de 2 receitas")
        s.exists("0 de 2 receitas")
        assertTrue(s.hasLabel("Feito. 3 de 3 receitas", substring = true))
        // The done step has no action: three "Calcular"/"Adicionar" for the three steps to do.
        assertEquals(1, s.count("Calcular"))
        assertEquals(2, s.count("Adicionar"))
        s.absent("Ainda não há cardápio para esta semana")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-013) C02 Cada passo leva à tela certa - meta do adulto sem meta e receitas da refeição`() {
        val s = guide()
        s.tap("Calcular a meta de Marina")
        assertEquals(MfpRoute.MacroTargets("marina"), s.world.navigator.routes.last())
        s.tap("Adicionar receitas de lanche")
        assertEquals(MfpRoute.Recipes("snacks"), s.world.navigator.routes.last())
        s.tap("Adicionar receitas de café da manhã")
        assertEquals(MfpRoute.Recipes("breakfast"), s.world.navigator.routes.last())
    }

    @Test
    fun `(RF-ALI-CARDAPIO-013) C03 Passo concluído em outra tela - ao voltar o guia mostra a meta definida, também com a leitura atrasada (DIV-1312)`() {
        val s = screens(MenuWorld(FakeMenuPersona.FirstMenu))
        val vm = s.week()
        s.show { }
        s.show { MenuRoute(vm) }
        assertTrue(s.hasLabel("1 de 4 passos feitos", substring = true))
        s.world.state.withTargets = setOf("guilherme", "marina")
        s.idle(5_000)
        assertTrue(s.hasLabel("2 de 4 passos feitos", substring = true))
        assertTrue(s.hasLabel("Feito. 2 de 2 adultos", substring = true))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-013) C03 Passo feito fica marcado - ao voltar ao Cardápio, o guia conta de novo`() {
        val s = screens(MenuWorld(FakeMenuPersona.FirstMenu))
        val vm = s.week()
        s.show {}
        val snack = FakeMenuState().recipes.first { Meal.AfternoonSnack in it.meals }
        s.world.state.recipes = s.world.state.recipes + snack.copy(recipeId = "lanche-1") + snack.copy(recipeId = "lanche-2")
        s.show { MenuRoute(vm) }
        assertTrue(s.hasLabel("2 de 4 passos feitos", substring = true))
        assertTrue(s.hasLabel("Feito. 2 de 2 receitas", substring = true))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-013) C04 Gerar sem terminar o guia - Gerar cardápio abre a folha`() {
        val s = guide()
        s.click("Gerar cardápio")
        s.exists("Incluir o lanche da noite")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-013) C05 O guia some com o primeiro cardápio - outra semana sem cardápio fica sem o guia`() {
        val s = screens(MenuWorld(FakeMenuPersona.FirstMenu).withDraft())
        s.week()
        s.exists("Ainda não há cardápio para esta semana")
        s.absent("Prepare o primeiro cardápio")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-013) C06 Dispensar o guia - volta a semana vazia e não aparece mais para o membro`() {
        val s = guide()
        s.click("Dispensar")
        s.exists("Ainda não há cardápio para esta semana")
        s.absent("Prepare o primeiro cardápio")
        assertEquals(setOf("guilherme"), s.world.state.guideDismissed)
    }
}
