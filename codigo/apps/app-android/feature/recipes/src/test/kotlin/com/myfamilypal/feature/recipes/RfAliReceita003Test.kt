package com.myfamilypal.feature.recipes

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.assertIsNotDisplayed
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performScrollTo
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.IngredientFor
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.recipes.domain.Meal
import com.myfamilypal.feature.recipes.domain.RecipeInput
import com.myfamilypal.feature.recipes.domain.RecipesGateway
import com.myfamilypal.feature.recipes.fake.FakeRecipesPersona
import org.robolectric.annotation.Config
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** RF-ALI-RECEITA-003: create a recipe (prototype Receitas, states `criar` and `ingrediente`). */
class RfAliReceita003Test : RecipesScreenTest() {
    private var refused = false
    override fun world() = RecipesWorld { real ->
        object : RecipesGateway by real {
            override suspend fun createRecipe(familyId: String, input: RecipeInput): MfpResult<String> =
                if (refused) MfpResult.Failure(MfpError.Network()) else real.createRecipe(familyId, input)
        }
    }

    @Test
    fun `(RF-ALI-RECEITA-003) com a tela rolada até o fim, a recusa ao salvar vem para a vista, a cada tentativa (DIV-1163)`() {
        s.form()
        s.type("Nome", "Mingau de aveia")
        s.click("Café da manhã")
        s.type("Rende (porções)", "2")
        addIngredient("aveia", "Aveia em flocos", "80")
        refused = true
        repeat(2) {
            compose.onNodeWithContentDescription("Modo de preparo", substring = true).performScrollTo()
            compose.onNodeWithText("Mingau de aveia").assertIsNotDisplayed()
            s.click("Salvar receita")
            s.idle(1_000)
            compose.onNodeWithText("conexão", substring = true).assertIsDisplayed()
        }
    }

    @Test
    fun `(RF-ALI-RECEITA-003) com a tela rolada até o fim, o primeiro campo a corrigir vem para a vista (DIV-1163)`() {
        s.form()
        compose.onNodeWithContentDescription("Modo de preparo", substring = true).performScrollTo()
        s.click("Salvar receita")
        s.idle(1_000)
        compose.onNodeWithContentDescription("Nome", substring = true).assertIsDisplayed().assertIsFocused()
        s.type("Nome", "Mingau de aveia")
        compose.onNodeWithContentDescription("Modo de preparo", substring = true).performScrollTo()
        s.click("Salvar receita")
        s.idle(1_000)
        compose.onNodeWithText("Café da manhã").assertIsDisplayed()
        // The message of the ingredients only exists after the attempt.
        s.click("Café da manhã")
        s.type("Rende (porções)", "2")
        compose.onNodeWithText("Mingau de aveia").performScrollTo()
        s.click("Salvar receita")
        s.idle(1_000)
        compose.onNodeWithText("ao menos um ingrediente", substring = true).assertIsDisplayed()
    }

    /** The second time, the name already has the focus. On a short phone, where the whole form rolls. */
    @Test
    @Config(qualifiers = "pt-rBR-w390dp-h400dp-port-notnight-xhdpi")
    fun `(RF-ALI-RECEITA-003) o primeiro campo a corrigir vem para a vista a cada tentativa (DIV-1163)`() {
        s.form()
        repeat(2) {
            compose.onNodeWithContentDescription("Modo de preparo", substring = true).performScrollTo()
            s.idle()
            compose.onNodeWithContentDescription("Nome", substring = true).assertIsNotDisplayed()
            s.click("Salvar receita")
            s.idle(1_000)
            compose.onNodeWithContentDescription("Nome", substring = true).assertIsDisplayed().assertIsFocused()
        }
    }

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
    fun `(RF-ALI-RECEITA-003) C01 Receita válida - o detalhe aberto ao salvar espera a leitura ter a receita (DIV-1165)`() {
        s.form()
        s.type("Nome", "Mingau de aveia")
        s.click("Café da manhã")
        s.type("Rende (porções)", "2")
        addIngredient("aveia", "Aveia em flocos", "80")
        s.click("Salvar receita")
        val id = s.world.state.recipes.last().recipeId
        s.world.state.recipeReadsBehind = 2
        s.detail(id)
        s.absent("Esta receita não está mais na família.")
        s.idle(2_000)
        s.exists("Mingau de aveia")
    }

    @Test
    fun `(RF-ALI-RECEITA-003) C01 Receita válida - uma receita que não foi criada agora diz logo que não está mais na família`() {
        s.detail("receita-que-saiu")
        s.exists("Esta receita não está mais na família.")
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
        assertEquals(MfpRoute.FoodCreateForRecipe, s.world.navigator.routes.last())
        // Back from registering the food, the form has the recipe being written.
        s.form()
        s.exists("Bolo da vó")
    }

    @Test
    fun `(RF-ALI-RECEITA-003) C05 Ingrediente inexistente - o alimento cadastrado volta como o ingrediente a medir, mesmo com a leitura atrasada (DIV-1167)`() {
        s.form()
        s.type("Nome", "Bolo da vó")
        s.click("Adicionar ingrediente")
        s.type("Buscar alimento", "fubá da vó")
        s.click("Cadastrar alimento")
        val oats = s.world.state.foods.first { it.name == "Aveia em flocos" }
        s.world.createdFood.give("fuba-da-vo", IngredientFor.Recipe)
        s.idle(1_500)
        s.absent("Nada encontrado", substring = true)
        s.world.state.foods += oats.copy(foodId = "fuba-da-vo", name = "Fubá da vó")
        s.idle(4_000)
        s.exists("Fubá da vó")
        s.type("Quanto?", "50")
        s.clickLast("Adicionar")
        s.exists("Fubá da vó")
        s.exists("Bolo da vó")
        assertEquals(null, s.world.createdFood.foodId(IngredientFor.Recipe).value)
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
