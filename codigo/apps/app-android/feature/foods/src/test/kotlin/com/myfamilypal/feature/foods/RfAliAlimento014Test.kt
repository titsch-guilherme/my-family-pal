package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.domain.FoodRules
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.Split
import kotlin.test.Test
import kotlin.test.assertEquals

class RfAliAlimento014Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-ALIMENTO-014) C01 Distribuição no detalhe`() {
        assertEquals(Split(46, 10, 44), FoodRules.calorieSplit(Macros(300.0, 7.5, 35.0, 15.0)))
        s.detail("alimento-pao-de-queijo-da-vo")
        s.exists("46%")
        s.exists("10%")
        s.exists("44%")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-014) C02 Alimento sem calorias de macros`() {
        s.world.state.family = s.world.state.family + s.world.state.family[0].copy(foodId = "agua-com-gas", name = "Água com gás", liquid = true, per100 = Macros.Zero, allergens = emptyList(), notForDiets = emptyList())
        s.detail("agua-com-gas")
        s.exists("Água com gás")
        s.absent("0%")
        s.absent("Carboidrato 0%, proteína 0%, gordura 0% das calorias")
    }
}
