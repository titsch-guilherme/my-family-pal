package com.myfamilypal.feature.foods

import androidx.compose.ui.test.assertCountEquals

import com.myfamilypal.feature.foods.adapters.inbound.FoodsFormat
import com.myfamilypal.feature.foods.fake.FakePersona
import kotlin.test.Test
import kotlin.test.assertEquals

class RfAliAlimento003Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-ALIMENTO-003) C01 Detalhes`() {
        s.detail("alimento-pao-de-queijo-da-vo")
        s.exists("Pão de queijo da vó")
        s.exists("Pães e panificados · cadastrado por Marina em 3 de nov", substring = true)
        s.exists("120")
        s.exists("1 unidade · 40 g")
        s.exists("Contém leite")
        s.exists("Contém ovo")
        s.exists("Vegetariano")
        s.exists("Informação nutricional (por 100 g)")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-003) C01 Detalhes - os 100 g de um item do catálogo base aparecem uma vez só (DIV-1161)`() {
        s.detail("alimento-arroz-branco-cozido")
        s.click("100 g")
        s.absent("1 100 g", substring = true)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-003) C02 Dependente com conta vinculada`() {
        val screens = FoodsScreens(compose, FoodsWorld(FakePersona.Dependent))
        screens.detail("alimento-pao-de-queijo-da-vo")
        screens.exists("Pão de queijo da vó")
        // Lia reads the food but has no actions (edit, measures, allergens, delete).
        compose.onAllNodes(androidx.compose.ui.test.hasContentDescription("Mais ações")).assertCountEquals(0)
        screens.detail("alimento-arroz-branco-cozido")
        screens.absent("Adicionar ao catálogo da família")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-003) C01 Detalhes - o meio arredonda para cima, como na web (DIV-1166)`() {
        assertEquals(listOf("103", "0,7"), listOf(FoodsFormat.num(102.5, 0), FoodsFormat.num(0.65)))
    }
}
