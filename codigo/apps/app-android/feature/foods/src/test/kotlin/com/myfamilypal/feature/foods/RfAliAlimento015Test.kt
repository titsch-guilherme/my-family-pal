package com.myfamilypal.feature.foods

import kotlin.test.Test

class RfAliAlimento015Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-ALIMENTO-015) C01 Item curado do catálogo base`() {
        s.detail("alimento-iogurte-natural-integral")
        s.exists("Leite e derivados · catálogo base", substring = true)
        s.exists("Verificado")
        s.exists("Fonte: catálogo base (USDA FoodData Central, domínio público), conferido pela equipe.")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-015) C02 Alimento da família`() {
        s.detail("alimento-pao-de-queijo-da-vo")
        s.exists("cadastrado por Marina", substring = true)
        s.absent("Verificado")
        s.absent("Fonte:", substring = true)
    }
}
