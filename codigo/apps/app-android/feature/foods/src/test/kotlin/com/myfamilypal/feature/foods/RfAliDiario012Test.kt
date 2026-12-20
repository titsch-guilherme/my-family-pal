package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class RfAliDiario012Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-012) C01 Nutrientes somados`() {
        s.diary()
        s.tap("Mais ações")
        s.click("Nutrientes de hoje")
        assertEquals(MfpRoute.DiaryNutrients("guilherme", "2026-12-12"), s.world.navigator.routes.last())
        s.nutrients()
        s.exists("Calorias")
        s.exists("Carboidrato")
        s.exists("Fibra", substring = true)
        s.exists("Valores de cada registro guardados na hora de registrar.")
    }

    @Test
    fun `(RF-ALI-DIARIO-012) C02 Nutriente com dado parcial`() {
        s.nutrients()
        s.exists("* Parcial:", substring = true)
        // DIV-199, as the web: the day's items lack different nutrients in different counts, so each count names them
        // ("1 item sem fibras, gordura saturada e sódio"); one count alone gives "1 item sem este dado".
        s.exists("* Parcial: 1 item sem", substring = true)
    }
}
