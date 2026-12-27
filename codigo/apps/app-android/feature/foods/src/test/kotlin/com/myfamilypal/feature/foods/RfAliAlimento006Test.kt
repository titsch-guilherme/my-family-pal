package com.myfamilypal.feature.foods

import androidx.compose.ui.test.assertCountEquals

import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.performClick
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.EN_US
import com.myfamilypal.core.testing.PT_BR
import com.myfamilypal.core.testing.withLocale
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodForm
import com.myfamilypal.feature.foods.domain.FoodRules
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlinx.coroutines.runBlocking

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
    fun `(RF-ALI-ALIMENTO-006) C01 Edição propaga para receitas - um valor com três casas não volta do campo como milhar`() {
        val food = runBlocking { assertIs<MfpResult.Success<FoodDetail>>(s.world.gateway.getFood("f", "alimento-pao-de-queijo-da-vo")).value }
        val form = FoodForm.from(food.copy(per100 = food.per100.copy(kcal = 1250.0), nutrientsPer100 = mapOf("fiber" to 1.125)))
        assertEquals(1250.0, FoodRules.parseDecimal(form.kcal))
        // In both languages: the form always writes the comma, the thousands mark of English (DEC-2011).
        for (locale in listOf(PT_BR, EN_US)) {
            withLocale(locale) { assertEquals(1.13, FoodRules.parseDecimal(form.nutrients.getValue("fiber"))) }
        }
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
