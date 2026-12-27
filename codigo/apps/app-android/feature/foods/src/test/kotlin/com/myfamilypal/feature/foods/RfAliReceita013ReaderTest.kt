package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.IngredientFor
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.adapters.inbound.CameraAccess
import kotlin.test.Test
import kotlin.test.assertEquals

private val RECIPE = IngredientFor.Recipe

/** RF-ALI-RECEITA-013, the reader's side: what it finds or registers is left for the recipe (the recipe's side is in :feature:recipes). */
class RfAliReceita013ReaderTest : FoodsScreenTest() {
    private val given get() = s.world.createdFood.foodId(RECIPE).value

    @Test
    fun `(RF-ALI-RECEITA-013) C01 Produto encontrado pela câmera - volta para a receita`() {
        s.barcode(RECIPE)
        s.world.reader.read(YOGURT_CODE)
        s.idle()
        assertEquals("alimento-iogurte-natural-integral", given)
        assertEquals(1, s.world.navigator.backs)
        assertEquals(emptyList<MfpRoute>(), s.world.navigator.routes)
        assertEquals(null, s.world.createdFood.foodId(IngredientFor.CompositeFood).value)
    }

    @Test
    fun `(RF-ALI-RECEITA-013) C02 Código digitado, sem acesso à câmera`() {
        s.world.reader.access = CameraAccess.Denied
        s.barcode(RECIPE)
        s.exists("Buscar pelo nome")
        s.click("Digitar o código")
        s.type("Código de barras", YOGURT_CODE)
        s.click("Buscar")
        assertEquals("alimento-iogurte-natural-integral", given)
        assertEquals(1, s.world.navigator.backs)
    }

    @Test
    fun `(RF-ALI-RECEITA-013) C03 Código não encontrado - o cadastro abre pelo rótulo com o código e volta para a receita`() {
        s.barcode(RECIPE)
        s.world.reader.read(UNKNOWN_CODE)
        s.idle()
        s.click("Cadastrar com este código")
        assertEquals(MfpRoute.FoodCreateWithCode(UNKNOWN_CODE, RECIPE), s.world.navigator.routes.last())
        s.form(barcode = UNKNOWN_CODE, ingredientFor = RECIPE)
        assertEquals(UNKNOWN_CODE, s.valueOf("Código de barras"))
        s.fill(compose, "Nome", "Granola de pote")
        s.fill(compose, "Porção do rótulo, g", "40")
        s.fill(compose, "Carboidrato, g", "26")
        s.fill(compose, "Proteína, g", "4")
        s.fill(compose, "Gordura, g", "6")
        s.click("Salvar")
        assertEquals(s.world.state.family.first { it.name == "Granola de pote" }.foodId, given)
    }

    @Test
    fun `(RF-ALI-RECEITA-013) C05 Desistir do código - Buscar pelo nome volta sem ingrediente`() {
        s.barcode(RECIPE)
        s.world.reader.read(UNKNOWN_CODE)
        s.idle()
        s.click("Buscar pelo nome")
        assertEquals(1, s.world.navigator.backs)
        assertEquals(null, given)
    }
}
