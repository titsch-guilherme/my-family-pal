package com.myfamilypal.feature.foods

import kotlin.test.Test

class RfAliRestricao005FoodTest : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-RESTRICAO-005) C01 Detalhe do alimento`() {
        // Guilherme is lactose intolerant (example data) and the yogurt is marked with milk.
        s.detail("alimento-iogurte-natural-integral")
        s.exists("Contém leite: atenção à intolerância à lactose de Guilherme")
    }

    @Test
    fun `(RF-ALI-RESTRICAO-005) C03 Alimento sem informação`() {
        val state = s.world.state
        state.family = state.family + state.family[0].copy(foodId = "alimento-bolo-de-fuba", name = "Bolo de fubá", allergens = emptyList(), notForDiets = emptyList())
        s.detail("alimento-bolo-de-fuba")
        s.exists("Alérgenos não informados")
        s.absent("atenção à", substring = true)
    }
}
