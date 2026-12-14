package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.Meal
import java.time.LocalDateTime
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class RfAliDiario011AddTest : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-011) C01 Responsável registra para o dependente`() {
        s.add(member = "lia", meal = "lunch")
        s.click("Calorias rápidas")
        s.type("Calorias", "300")
        s.clickLast("Registrar")
        val entry = s.logged("lia").last()
        assertEquals("Calorias rápidas", entry.name)
        assertEquals(Meal.Lunch, entry.meal)
        assertEquals("guilherme", entry.recordedBy)
    }
}
