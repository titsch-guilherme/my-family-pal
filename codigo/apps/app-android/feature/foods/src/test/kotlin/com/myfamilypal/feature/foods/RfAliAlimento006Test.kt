package com.myfamilypal.feature.foods

import androidx.compose.ui.test.assertCountEquals

import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.performClick
import com.myfamilypal.core.navigation.MfpRoute
import kotlin.test.Test
import kotlin.test.assertEquals

class RfAliAlimento006Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-ALIMENTO-006) C01 Edição propaga para receitas`() {
        // The app sends the new values per 100 (the service updates the recipes); here, the form saves them.
        s.form("alimento-pao-de-queijo-da-vo")
        s.exists("Editar alimento")
        s.fill(compose, "Calorias, kcal", "320")
        s.click("Salvar")
        assertEquals(320.0, s.world.food("alimento-pao-de-queijo-da-vo")?.per100?.kcal)
        assertEquals(1, s.world.navigator.backs)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-006) C02 Item do catálogo base`() {
        s.detail("alimento-arroz-branco-cozido")
        compose.onAllNodes(hasContentDescription("Mais ações")).assertCountEquals(0)
        s.exists("Alimentos do catálogo base não podem ser alterados", substring = true)
        s.detail("alimento-pao-de-queijo-da-vo")
        compose.onNode(hasContentDescription("Mais ações")).performClickAndIdle(s)
        s.click("Editar")
        assertEquals(MfpRoute.FoodEdit("alimento-pao-de-queijo-da-vo"), s.world.navigator.routes.last())
    }
}

internal fun androidx.compose.ui.test.SemanticsNodeInteraction.performClickAndIdle(s: FoodsScreens) {
    performClick()
    s.idle()
}
