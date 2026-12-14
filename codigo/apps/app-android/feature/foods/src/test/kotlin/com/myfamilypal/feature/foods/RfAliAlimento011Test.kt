package com.myfamilypal.feature.foods

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertTrue

class RfAliAlimento011Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-ALIMENTO-011) C01 Cadastrar em mL`() {
        s.form()
        s.fill(compose, "Nome", "Kefir caseiro")
        s.click("Líquido (mL)")
        s.fill(compose, "Carboidrato, g", "4")
        s.fill(compose, "Proteína, g", "3")
        s.fill(compose, "Gordura, g", "3")
        s.click("Salvar")
        val food = assertNotNull(s.world.state.family.firstOrNull { it.name == "Kefir caseiro" })
        assertTrue(food.liquid)
        s.detail(food.foodId)
        s.exists("Informação nutricional (por 100 mL)")
        assertEquals(55.0, food.per100.kcal)
    }
}
