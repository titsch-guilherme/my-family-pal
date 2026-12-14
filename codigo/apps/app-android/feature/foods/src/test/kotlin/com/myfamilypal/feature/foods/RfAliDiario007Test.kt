package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.Meal
import java.time.LocalDateTime
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class RfAliDiario007Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-007) C01 Calorias rápidas`() {
        s.add(meal = "afternoon_snack")
        s.click("Calorias rápidas")
        s.type("Descrição", "Café na padaria")
        s.type("Calorias", "250")
        s.clickLast("Registrar")
        val entry = s.logged().last()
        assertEquals("Café na padaria", entry.name)
        assertEquals(EntryKind.Quick, entry.kind)
        assertEquals(Meal.AfternoonSnack, entry.meal)
        assertEquals(250.0, entry.values.kcal)
        assertEquals(0.0, entry.values.proteinG)
    }

    @Test
    fun `(RF-ALI-DIARIO-007) C02 Com macros`() {
        s.add(meal = "afternoon_snack")
        s.click("Calorias rápidas")
        s.type("Calorias", "250")
        s.type("Proteína", "8")
        s.clickLast("Registrar")
        val values = s.logged().last().values
        assertEquals(250.0, values.kcal)
        assertEquals(8.0, values.proteinG)
        assertEquals(0.0, values.carbsG)
    }

    @Test
    fun `(RF-ALI-DIARIO-007) C03 Valor fora do limite`() {
        s.add()
        s.click("Calorias rápidas")
        val count = s.before
        for (value in listOf("0", "5001")) {
            s.type("Calorias", value)
            s.clickLast("Registrar")
            s.exists("Informe de 1 a 5.000 kcal.")
        }
        assertEquals(count, s.before)
    }
}
