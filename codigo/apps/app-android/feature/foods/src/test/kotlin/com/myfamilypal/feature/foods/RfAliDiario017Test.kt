package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.Meal
import java.time.LocalDateTime
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class RfAliDiario017Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-017) C01 Juntar e registrar`() {
        s.add(meal = "breakfast")
        val count = s.before
        s.tap("Escolher Pão italiano")
        s.tap("Escolher Banana")
        s.click("Escolhidos (2)")
        s.exists("Escolhidos: 2 itens", substring = true)
        s.click("Registrar 2 itens")
        val added = s.logged().takeLast(2)
        assertEquals(count + 2, s.before)
        assertEquals(listOf("Pão italiano", "Banana"), added.map { it.name })
        assertTrue(added.all { it.meal == Meal.Breakfast })
        // The person stays in "Adicionar alimento" (prototype `registrado`); "Ver diário" goes back.
        assertEquals(0, s.world.navigator.backs)
        s.exists("2 itens registrados no café da manhã.")
        s.absent("Escolhidos (2)")
        s.click("Ver diário")
        assertEquals(1, s.world.navigator.backs)
    }

    @Test
    fun `(RF-ALI-DIARIO-017) C02 Desistir`() {
        s.add()
        val count = s.before
        s.tap("Escolher Pão italiano")
        s.tap("Escolher Banana")
        s.tap("Voltar")
        s.exists("Descartar 2 itens escolhidos?")
        s.click("Descartar")
        assertEquals(1, s.world.navigator.backs)
        assertEquals(count, s.before)
    }
}
