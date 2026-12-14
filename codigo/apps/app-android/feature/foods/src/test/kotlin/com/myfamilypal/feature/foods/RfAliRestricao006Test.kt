package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import kotlin.test.Test
import kotlin.test.assertEquals

class RfAliRestricao006Test : FoodsScreenTest() {
    private val yogurt = "alimento-iogurte-de-morango-da-lia"

    @Test
    fun `(RF-ALI-RESTRICAO-006) C01 Marcar ao cadastrar`() {
        s.detail(yogurt)
        s.tap("Mais ações")
        s.click("Alérgenos e dietas")
        assertEquals(MfpRoute.FoodAllergens(yogurt), s.world.navigator.routes.last())
        s.allergens(yogurt)
        s.click("Ovo")
        s.exists("Não: contém leite e ovo")
        s.click("Salvar")
        val food = s.world.food(yogurt)!!
        assertEquals(listOf("milk", "egg"), food.allergens)
        assertEquals(listOf("vegan"), food.notForDiets)
        s.detail(yogurt)
        s.exists("Contém ovo", substring = true)
    }

    @Test
    fun `(RF-ALI-RESTRICAO-006) C02 Alimento do catálogo base`() {
        s.detail("alimento-arroz-branco-cozido")
        s.exists("Adicione à família para usar com as suas medidas e marcar alérgenos", substring = true)
        assertEquals(false, s.hasLabel("Mais ações"))
        s.allergens("alimento-arroz-branco-cozido")
        s.exists("Não foi possível carregar")
    }
}
