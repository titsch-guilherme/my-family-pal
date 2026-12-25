package com.myfamilypal.feature.recipes

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.recipes.domain.IngredientInput
import com.myfamilypal.feature.recipes.domain.Meal
import com.myfamilypal.feature.recipes.domain.RecipeInput
import kotlinx.coroutines.runBlocking
import kotlin.test.Test
import kotlin.test.assertIs
import kotlin.test.assertNotNull

/**
 * RF-APP-DADOS-006 C05 on Receitas (RN-APP-DADOS-001): what was created outside this screen shows when the list opens.
 * Mocked layer: the Compose screen over the in-memory service.
 */
class RfAppDados006Test : RecipesScreenTest() {
    @Test
    fun `(RF-APP-DADOS-006) C05 Criação feita por outro caminho - a receita criada pelo assistente aparece quando a lista abre`() {
        s.list()
        s.exists("Frango ao curry com arroz")
        s.absent("Sopa de abóbora")
        // The assistant (not this screen) creates the recipe through the same service: no change is announced to the list.
        val food = assertNotNull(s.world.recipe(RecipesScreens.CURRY)).ingredients.first { it.measureId != null }
        val soup = RecipeInput("Sopa de abóbora", 4, listOf(Meal.Dinner), listOf(IngredientInput(food.foodId, food.measureId!!, food.quantity)))
        assertIs<MfpResult.Success<String>>(runBlocking { s.world.gateway.createRecipe("f-1", soup) })
        s.list()
        s.exists("Sopa de abóbora")
    }
}
