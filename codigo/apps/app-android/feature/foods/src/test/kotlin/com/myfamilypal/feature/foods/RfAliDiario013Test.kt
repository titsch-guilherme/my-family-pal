package com.myfamilypal.feature.foods

import kotlin.test.Test

class RfAliDiario013Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-013) C01 Faixa no jantar`() {
        s.diary(member = "marina")
        s.exists("Recomendado 450 a 630 kcal")
    }

    @Test
    fun `(RF-ALI-DIARIO-013) C02 Lanche da noite desligado`() {
        s.diary(member = "marina")
        // Without the late snack, breakfast takes 25% and lunch 35% of 1.800 kcal (RN-ALI-DIARIO-004); 5 meals, 4 ranges.
        s.exists("Recomendado 540 a 720 kcal")
        kotlin.test.assertEquals(4, s.count("Recomendado ", substring = true))
    }

    @Test
    fun `(RF-ALI-DIARIO-013) C03 Sem meta de calorias`() {
        s.diary(member = "lia")
        s.exists("Café da manhã")
        s.absent("Recomendado ", substring = true)
    }
}
