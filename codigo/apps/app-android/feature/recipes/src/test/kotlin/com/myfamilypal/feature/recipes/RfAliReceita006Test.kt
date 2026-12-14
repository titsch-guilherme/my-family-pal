package com.myfamilypal.feature.recipes

import androidx.compose.ui.test.hasSetTextAction
import com.myfamilypal.feature.recipes.domain.FoodDetail
import com.myfamilypal.feature.recipes.domain.Macros
import com.myfamilypal.feature.recipes.domain.RecipeIngredient
import com.myfamilypal.feature.recipes.domain.RecipeRules
import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-ALI-RECEITA-006: values per serving come from the ingredients. */
class RfAliReceita006Test : RecipesScreenTest() {
    @Test
    fun `(RF-ALI-RECEITA-006) C01 Cálculo - 400 g de um alimento de 100 kcal por 100 g em 4 porções dá 100 kcal por porção`() {
        val food = FoodDetail("alimento-teste", false, "Alimento de teste", false, Macros(100.0, 10.0, 10.0, 2.0), emptyList(), true)
        val (base, values) = RecipeRules.ingredientValues(food, com.myfamilypal.feature.recipes.domain.Measure("gram", "custom", "gram", 1.0), 400.0)
        assertEquals(400.0, base)
        assertEquals(100.0, RecipeRules.perServing(listOf(RecipeIngredient(food.foodId, food.name, 400.0, values)), 4).kcal)

        s.world.state.foods = s.world.state.foods + food
        s.form()
        s.type("Rende (porções)", "4")
        s.click("Adicionar ingrediente")
        s.type("Buscar alimento", "teste")
        s.click("Alimento de teste")
        s.type("Quanto?", "400")
        s.clickLast("Adicionar")
        s.exists("400 kcal")
        s.exists("100")
        s.exists("calculado dos ingredientes")
    }

    @Test
    fun `(RF-ALI-RECEITA-006) C02 Sem digitação manual - o formulário não tem campo de calorias ou macros`() {
        s.form()
        // Name, servings, preparation time and the method: no field for calories or macros.
        assertEquals(4, compose.onAllNodes(hasSetTextAction()).fetchSemanticsNodes().size)
        s.absent("Calorias")
        s.absent("Proteína")
    }
}
