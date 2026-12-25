package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.adapters.inbound.NutrientSum
import com.myfamilypal.feature.foods.adapters.inbound.partialNotes
import kotlin.test.Test
import kotlin.test.assertEquals
import org.robolectric.RuntimeEnvironment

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

    @Test
    fun `(RF-ALI-DIARIO-012) C02 A nota conta os itens de cada nutriente, no singular ou no plural (DIV-1302)`() {
        fun notes(vararg sums: Pair<String, Int>) =
            partialNotes(RuntimeEnvironment.getApplication().resources, sums.map { (id, missing) -> NutrientSum(id, 0.0, missing) })
        assertEquals(listOf("* Parcial: 1 item sem este dado"), notes("sodium" to 1, "fiber" to 0))
        assertEquals(listOf("* Parcial: 2 itens sem este dado"), notes("sodium" to 2, "fiber" to 2))
        assertEquals(listOf("* Parcial: 1 item sem sódio", "* Parcial: 2 itens sem fibras e açúcares"), notes("sodium" to 1, "fiber" to 2, "sugars" to 2))
        assertEquals(emptyList(), notes("sodium" to 0))
    }
}
