package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.Meal
import java.time.LocalDateTime
import com.myfamilypal.core.navigation.MfpRoute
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
        // The person stays in "Adicionar alimento" (prototype `registrado`); "Ver diário" opens the day's diary.
        assertEquals(0, s.world.navigator.backs)
        s.exists("2 itens registrados no café da manhã.")
        s.absent("Escolhidos (2)")
        s.click("Ver diário")
        assertEquals(1, s.world.navigator.backs)
        assertEquals(MfpRoute.Diary(), s.world.navigator.routes.last())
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

    @Test
    fun `(RF-ALI-DIARIO-017) com um item só, os textos ficam no singular (DIV-2475)`() {
        s.add()
        s.tap("Escolher Pão italiano")
        s.exists("Registrar 1 item")
        s.click("Escolhidos (1)")
        s.exists("Escolhido: 1 item · ", substring = true)
        s.exists("A quantidade e a medida podem ser ajustadas antes de registrar.", substring = true)
        s.tap("Voltar")
        s.exists("Descartar 1 item escolhido?")
        s.exists("Pão italiano ainda não foi registrado.")
    }

    @Test
    fun `(RF-ALI-DIARIO-003) Ver diário abre o diário do dia também para quem veio da receita`() {
        s.add(recipe = "receita-omelete-de-legumes")
        s.click("Registrar", substring = true)
        s.click("Ver diário")
        assertEquals(MfpRoute.Diary(), s.world.navigator.routes.last())
    }

    @Test
    fun `(RF-ALI-DIARIO-011) Ver diário abre o diário do membro e do dia em que se registrou`() {
        s.add(member = "marina", date = "2026-12-11", meal = "breakfast")
        s.click("Favoritos")
        s.tap("Escolher Pão italiano")
        s.click("Escolhidos (1)")
        s.click("Registrar 1 item")
        s.click("Ver diário")
        assertEquals(MfpRoute.Diary("marina", "2026-12-11"), s.world.navigator.routes.last())
    }
}
