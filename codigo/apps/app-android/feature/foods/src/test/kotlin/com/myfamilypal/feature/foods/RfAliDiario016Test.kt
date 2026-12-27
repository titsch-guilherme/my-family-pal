package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class RfAliDiario016Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-016) C01 Refeição abaixo da faixa`() {
        s.diary()
        s.click("Lanche da tarde")
        assertEquals(MfpRoute.DiaryMeal("guilherme", "2026-12-12", "afternoon_snack"), s.world.navigator.routes.last())
        s.meal("afternoon_snack")
        s.exists("Lanche da tarde · hoje")
        s.exists("Abaixo da faixa")
        s.exists("Recomendado 110 a 330 kcal")
        s.exists("Distribuição das calorias")
        s.exists("Nutrientes da refeição")
        s.exists("Maçã", substring = true)
    }

    @Test
    fun `(RF-ALI-DIARIO-016) C02 Ajustar a refeição`() {
        s.meal("breakfast")
        s.click("Adicionar à refeição")
        assertEquals(MfpRoute.DiaryAdd("guilherme", "2026-12-12", "breakfast"), s.world.navigator.routes.last())
    }

    @Test
    fun `(RF-ALI-DIARIO-016) C03 Sem meta de calorias`() {
        s.meal("breakfast", member = "lia")
        s.exists("Café da manhã · hoje")
        s.absent("Recomendado", substring = true)
        s.absent("da faixa", substring = true)
        s.exists("Nutrientes da refeição")
        assertTrue(s.count("kcal", substring = true) > 0)
    }
}
