package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.domain.Meal
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull

class RfAliDiario008Test : FoodsScreenTest() {
    private fun entry(name: String) = s.world.state.diary.entries.firstOrNull { it.memberId == "guilherme" && it.date == s.world.state.diary.today && it.entry.name == name }?.entry

    @Test
    fun `(RF-ALI-DIARIO-008) C01 Editar a quantidade`() {
        s.diary()
        s.click("Pão italiano")
        s.click("Alterar quantidade, medida ou refeição")
        s.edit()
        s.fill(compose, "Quantidade", "1")
        s.exists("114")
        s.click("Salvar")
        assertEquals(1.0, entry("Pão italiano")?.quantity)
        assertEquals(1, s.world.navigator.backs)
        s.diary()
        s.exists("1 fatia · 50 g")
    }

    @Test
    fun `(RF-ALI-DIARIO-008) C02 Mover para outra refeição`() {
        s.diary()
        s.click("Banana")
        s.click("Alterar quantidade, medida ou refeição")
        s.edit()
        s.click("Refeição")
        s.clickLast("Lanche da tarde")
        s.click("Salvar")
        assertEquals(Meal.AfternoonSnack, entry("Banana")?.meal)
    }

    @Test
    fun `(RF-ALI-DIARIO-008) C03 Remover`() {
        s.diary()
        s.click("Requeijão")
        s.click("Remover")
        s.exists("Item removido.")
        s.absent("Requeijão")
        s.click("Desfazer")
        val again = assertNotNull(entry("Requeijão"))
        assertEquals(Meal.Breakfast, again.meal)
        assertEquals(1.0, again.quantity)
        s.exists("Requeijão")
    }
}
