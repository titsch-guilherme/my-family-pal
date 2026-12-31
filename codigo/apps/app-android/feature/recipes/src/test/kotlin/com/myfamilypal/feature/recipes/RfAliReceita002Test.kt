package com.myfamilypal.feature.recipes

import com.myfamilypal.feature.recipes.adapters.inbound.RecipesFormat
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.recipes.fake.FakeRecipesPersona
import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-ALI-RECEITA-002: one recipe (prototype Receitas, states `detalhe` and `acoes`). */
class RfAliReceita002Test : RecipesScreenTest() {
    @Test
    fun `(RF-ALI-RECEITA-002) C01 Detalhe - refeições, tempo, porções, ingredientes com quantidades, preparo e valores por porção`() {
        s.detail()
        s.exists("620")
        s.exists("rende 4")
        s.exists("4 porções · 40 min · Para Almoço e jantar")
        s.exists("Peito de frango")
        s.exists("500 g")
        s.exists("1 xícara · 185 g")
        s.exists("Modo de preparo")
        s.exists("Doure a cebola no azeite", substring = true)
        s.click("Registrar no diário")
        assertEquals(MfpRoute.DiaryAdd("", "", "", RecipesScreens.CURRY), s.world.navigator.routes.last())
    }

    @Test
    fun `(RF-ALI-RECEITA-002) C01 Detalhe - a receita que rende uma só fica no singular, também na lista (DIV-2473)`() {
        val world = RecipesWorld()
        world.state.recipes = world.state.recipes.map { if (it.recipeId == RecipesScreens.CURRY) it.copy(servings = 1) else it }
        val s = RecipesScreens(compose, world)
        s.detail()
        s.exists("1 porção · 40 min · Para Almoço e jantar")
        s.list()
        s.exists("1 porção · 40 min · ", substring = true)
        s.absent("1 porções", substring = true)
    }

    @Test
    fun `(RF-ALI-RECEITA-002) C02 Dependente com conta vinculada - vê a receita sem editar e excluir`() {
        val s = RecipesScreens(compose, RecipesWorld(FakeRecipesPersona.Dependent))
        s.detail()
        s.exists("Peito de frango")
        s.tap("Mais ações")
        s.absent("Editar")
        s.absent("Excluir")
        s.exists("Marcar como favorita")
    }

    @Test
    fun `(RF-ALI-RECEITA-002) C01 Detalhe - o meio arredonda para cima, como na web (DIV-1166)`() {
        assertEquals(listOf("103", "101"), listOf(102.5, 100.5).map(RecipesFormat::kcal))
        assertEquals("0,7", RecipesFormat.num(0.65))
    }
}
