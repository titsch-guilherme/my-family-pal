package com.myfamilypal.feature.recipes

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.recipes.domain.Meal
import com.myfamilypal.feature.recipes.fake.FakeRecipesPersona
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** RF-ALI-RECEITA-003: create a recipe (prototype Receitas, states `criar` and `ingrediente`). */
class RfAliReceita003Test : RecipesScreenTest() {
    private fun addIngredient(search: String, name: String, quantity: String) {
        s.click("Adicionar ingrediente")
        s.type("Buscar alimento", search)
        s.click(name)
        s.type("Quanto?", quantity)
        s.clickLast("Adicionar")
    }

    @Test
    fun `(RF-ALI-RECEITA-003) C01 Receita válida - é criada com as refeições marcadas e os valores por porção calculados`() {
        s.form()
        s.type("Nome", "Mingau de aveia")
        s.click("Café da manhã")
        s.click("Lanches")
        s.type("Rende (porções)", "2")
        addIngredient("aveia", "Aveia em flocos", "80")
        s.exists("Aveia em flocos")
        s.exists("311 kcal")
        s.exists("156")
        s.click("Salvar receita")
        val saved = s.world.state.recipes.last()
        assertEquals("Mingau de aveia", saved.name)
        assertEquals(listOf(Meal.Breakfast, Meal.AfternoonSnack, Meal.LateSnack), saved.meals)
        assertEquals(155.6, saved.perServing.kcal)
        assertEquals(MfpRoute.RecipeDetail(saved.recipeId), s.world.navigator.routes.last())
    }

    @Test
    fun `(RF-ALI-RECEITA-003) C02 Sem ingredientes - o app recusa e pede ao menos um ingrediente`() {
        s.form()
        s.type("Nome", "Mingau")
        s.click("Café da manhã")
        s.type("Rende (porções)", "2")
        s.click("Salvar receita")
        s.exists("Adicione ao menos um ingrediente.")
        assertEquals(4, s.world.state.recipes.size)
    }

    @Test
    fun `(RF-ALI-RECEITA-003) C03 Sem refeição marcada - o app pede ao menos uma refeição`() {
        s.form()
        s.type("Nome", "Mingau")
        s.type("Rende (porções)", "2")
        addIngredient("aveia", "Aveia em flocos", "80")
        s.click("Salvar receita")
        s.exists("Marque ao menos uma refeição")
        assertEquals(4, s.world.state.recipes.size)
    }

    @Test
    fun `(RF-ALI-RECEITA-003) C05 Ingrediente inexistente - o app oferece Cadastrar alimento sem perder a receita em edição`() {
        s.form()
        s.type("Nome", "Bolo da vó")
        s.click("Adicionar ingrediente")
        s.type("Buscar alimento", "farinha de mandioca")
        s.exists("Nada encontrado para “farinha de mandioca”")
        s.click("Cadastrar alimento")
        assertEquals(MfpRoute.FoodCreate, s.world.navigator.routes.last())
        // Back from registering the food, the form has the recipe being written.
        s.form()
        s.exists("Bolo da vó")
    }

    @Test
    fun `(RF-ALI-RECEITA-003) C06 Sem permissão - Nova receita não é oferecido ao dependente`() {
        val s = RecipesScreens(compose, RecipesWorld(FakeRecipesPersona.Dependent))
        s.list()
        s.exists("Frango ao curry com arroz")
        assertTrue(!s.hasLabel("Adicionar"))
        s.form()
        s.exists("Só um adulto da família pode mudar o catálogo.")
    }
}
