package com.myfamilypal.feature.recipes

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.recipes.application.RecipesUseCases
import com.myfamilypal.feature.recipes.domain.RecipesGateway
import com.myfamilypal.feature.recipes.fake.FakeRecipesPersona
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNotNull

class RfAliReceita010Test : RecipesScreenTest() {
    private fun copies() = s.world.state.recipes.filter { it.name == "Feijão caseiro" }

    private fun openedByTheFamily() = s.world.navigator.routes.last()

    @Test
    fun `(RF-ALI-RECEITA-010) C01 Ver as receitas do app`() {
        s.list()
        s.click("Do app")
        s.exists("Receitas prontas do app. Adicione à família para usar no cardápio e editar.")
        s.exists("7 porções · 195 kcal por porção")
        s.exists("Para Almoço e jantar · P 11 g · C 32 g · G 3 g")
        // Only the rice is in the family already (RN-ALI-RECEITA-012).
        assertEquals(1, s.count("Na família"))
        s.absent("Feijoada")
        // Nothing to create here: that is for the family's own recipes.
        assertFalse(s.hasLabel("Adicionar"))
        s.absent("Adicionar")
        s.click("Café da manhã")
        s.exists("Cuscuz de milho com manteiga")
        s.absent("Feijão caseiro")
        s.click("Cuscuz de milho com manteiga")
        assertEquals(MfpRoute.AppRecipeDetail("receita-cuscuz-de-milho-com-manteiga"), openedByTheFamily())
    }

    @Test
    fun `(RF-ALI-RECEITA-010) C01 Todas e Favoritas voltam às receitas da família, e a busca vale nas do app`() {
        s.list()
        s.click("Do app")
        s.type("Buscar receita", "FEIJAO")
        s.exists("Feijão caseiro")
        s.absent("Arroz branco soltinho")
        s.type("Buscar receita", "")
        s.click("Todas")
        s.exists("Feijoada")
        s.absent("Feijão caseiro")
        s.click("Do app")
        s.exists("Feijão caseiro")
        s.click("Favoritas")
        s.absent("Feijão caseiro")
        s.absent("Receitas prontas do app.", substring = true)
        s.click("Do app")
        s.exists("Feijão caseiro")
        s.click("Do app")
        s.exists("Feijoada")
    }

    @Test
    fun `(RF-ALI-RECEITA-010) C01 a família sem receitas chega às do app pela tela vazia`() {
        val s = RecipesScreens(compose, RecipesWorld(FakeRecipesPersona.EmptyFamily))
        s.list()
        s.click("Ver receitas do app")
        s.exists("Feijão caseiro")
        s.absent("Na família")
    }

    @Test
    fun `(RF-ALI-RECEITA-010) C02 Ver uma receita do app`() {
        s.appRecipe()
        s.exists("Receita do app. Adicione à família para usar no cardápio e mudar os ingredientes.")
        s.exists("195")
        s.exists("rende 7")
        s.exists("7 porções · Para Almoço e jantar")
        s.exists("Feijão-carioca cru")
        s.exists("360 g")
        s.exists("1.180 kcal")
        s.exists("0,4 g")
        s.absent("Modo de preparo")
        s.absent("http", substring = true)
        assertFalse(s.hasLabel("Mais ações"))
    }

    @Test
    fun `(RF-ALI-RECEITA-010) C03 Adicionar à família`() {
        s.appRecipe()
        s.click("Adicionar à família")
        s.exists("Adicionada à família")
        val copy = copies().single()
        s.idle(1_100)
        s.click("Ver na família")
        assertEquals(MfpRoute.RecipeDetail(copy.recipeId), openedByTheFamily())
        s.detail(copy.recipeId)
        assertNotNull(s.world.recipe(copy.recipeId))
        s.exists("Feijão-carioca cru")
    }

    @Test
    fun `(RF-ALI-RECEITA-010) C03 outro adulto adicionou antes, e a tela mostra que a família já tem`() {
        val world = s.world
        val late = object : RecipesGateway by world.gateway {
            override suspend fun addAppRecipeToFamily(familyId: String, baseRecipeId: String): MfpResult<String> {
                world.gateway.addAppRecipeToFamily(familyId, baseRecipeId)
                return MfpResult.Failure(MfpError.Validation(code = "already-in-family"))
            }
        }
        s.appRecipe(useCases = RecipesUseCases(late))
        s.click("Adicionar à família")
        s.exists("Ver na família")
        assertEquals(1, copies().size)
    }

    @Test
    fun `(RF-ALI-RECEITA-010) C03 sem a cópia na família, a receita volta a poder ser adicionada`() {
        val vm = s.appRecipe()
        s.click("Adicionar à família")
        s.idle(1_100)
        val copy = copies().single().recipeId
        s.world.state.recipes = s.world.state.recipes.filter { it.recipeId != copy }
        s.world.state.appRecipes = s.world.state.appRecipes.map { if (it.familyRecipeId == copy) it.copy(familyRecipeId = null) else it }
        s.world.changes.read(copy)
        vm.retry()
        s.idle()
        s.exists("Adicionar à família")
    }

    @Test
    fun `(RF-ALI-RECEITA-010) C03 a dependente vê a receita do app, mas não a adiciona`() {
        val s = RecipesScreens(compose, RecipesWorld(FakeRecipesPersona.Dependent))
        s.appRecipe()
        s.exists("Folha de louro")
        s.absent("Adicionar à família")
    }

    @Test
    fun `(RF-ALI-RECEITA-010) a receita que o app retirou diz que não foi encontrada`() {
        s.appRecipe("nao-existe")
        s.exists("Esta receita não está mais na família.")
        s.absent("Adicionar à família")
    }
}
