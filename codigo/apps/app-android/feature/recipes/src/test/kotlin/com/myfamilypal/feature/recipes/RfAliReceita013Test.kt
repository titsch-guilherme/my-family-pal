package com.myfamilypal.feature.recipes

import com.myfamilypal.core.navigation.IngredientFor
import com.myfamilypal.core.navigation.MfpRoute
import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-ALI-RECEITA-013, the recipe's side: the reader is a screen of the foods, and the food comes back as the ingredient. */
class RfAliReceita013Test : RecipesScreenTest() {
    private val coconutMilk get() = s.world.state.foods.first { it.name == "Leite de coco" }

    private fun openReader() {
        s.click("Adicionar ingrediente")
        s.exists("Escolha o ingrediente")
        s.click("Código de barras")
        assertEquals(MfpRoute.IngredientBarcode(IngredientFor.Recipe), s.world.navigator.routes.last())
    }

    /** The reader found or registered the food and closed. */
    private fun read(foodId: String) {
        s.world.createdFood.give(foodId, IngredientFor.Recipe)
        s.idle()
    }

    @Test
    fun `(RF-ALI-RECEITA-013) C01 Produto encontrado pela câmera - abre na quantidade e entra nos ingredientes`() {
        s.form()
        s.type("Nome", "Curry de grão-de-bico")
        openReader()
        read(coconutMilk.foodId)
        s.exists("Leite de coco")
        s.type("Quanto?", "200")
        s.clickLast("Adicionar")
        s.exists("Curry de grão-de-bico")
        s.exists("Leite de coco")
        s.exists("380 kcal")
        assertEquals(null, s.world.createdFood.foodId(IngredientFor.Recipe).value)
    }

    @Test
    fun `(RF-ALI-RECEITA-013) C03 Código não encontrado - o produto cadastrado abre na quantidade, mesmo com a leitura atrasada`() {
        s.form()
        s.type("Nome", "Curry de grão-de-bico")
        openReader()
        read("granola-de-pote")
        s.idle(1_500)
        s.world.state.foods += coconutMilk.copy(foodId = "granola-de-pote", name = "Granola de pote")
        s.idle(4_000)
        s.exists("Granola de pote")
        s.type("Quanto?", "80")
        s.clickLast("Adicionar")
        s.exists("Granola de pote")
        s.exists("Curry de grão-de-bico")
    }

    @Test
    fun `(RF-ALI-RECEITA-013) C04 Produto que já está na receita - avisa e não entra duas vezes`() {
        s.form()
        openReader()
        read(coconutMilk.foodId)
        s.type("Quanto?", "200")
        s.clickLast("Adicionar")
        openReader()
        read(coconutMilk.foodId)
        s.exists("Este alimento já está na receita.")
        s.type("Quanto?", "100")
        s.clickLast("Adicionar")
        s.exists("Quanto?")
        s.tap("Voltar")
        s.tap("Voltar")
        assertEquals(1, s.count("Leite de coco"))
    }

    @Test
    fun `(RF-ALI-RECEITA-013) C05 Desistir do código - Escolha o ingrediente continua aberta e a receita como estava`() {
        s.form()
        s.type("Nome", "Curry de grão-de-bico")
        openReader()
        s.idle()
        s.exists("Escolha o ingrediente")
        s.tap("Voltar")
        s.exists("Curry de grão-de-bico")
        s.exists("Adicionar ingrediente")
    }
}
