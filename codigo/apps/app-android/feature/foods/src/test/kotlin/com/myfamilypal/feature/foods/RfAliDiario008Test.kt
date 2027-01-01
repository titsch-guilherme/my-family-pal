package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.domain.DiaryEntry
import com.myfamilypal.feature.foods.domain.Meal
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotEquals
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

    /** "Alterar registro" of 100 g of bread, which becomes 3 slices at dinner on another device while the screen is open. */
    private fun openAndChangeElsewhere() {
        val diary = s.world.state.diary
        val bread = assertNotNull(entry("Pão italiano"))
        fun put(next: DiaryEntry) { diary.entries = diary.entries.map { if (it.entry.entryId == bread.entryId) it.copy(entry = next) else it } }
        val grams = bread.copy(measureId = "gram", measureName = "gram", quantity = 100.0)
        put(grams)
        s.editEntry(bread.entryId)
        put(grams.copy(name = "Pão da padaria", meal = Meal.Dinner, measureId = bread.measureId, measureName = bread.measureName, quantity = 3.0))
        s.world.changes.changed()
        s.idle()
        s.exists("Pão da padaria")
    }

    private fun saved() = s.click("Salvar").let { s.world.state.diary.entries.single { it.memberId == "guilherme" && it.entry.name.startsWith("Pão") && it.date == s.world.state.diary.today }.entry }

    @Test
    fun `(RF-ALI-DIARIO-008) C01 o registro muda em outro aparelho com a tela aberta - a quantidade mudada aqui leva a medida que a pessoa viu, e a refeição de lá fica`() {
        openAndChangeElsewhere()
        s.type("Quantidade", "120")
        val now = saved()
        assertEquals(listOf<Any?>(120.0, "gram", Meal.Dinner), listOf(now.quantity, now.measureId, now.meal))
    }

    @Test
    fun `(RF-ALI-DIARIO-008) C01 o registro muda em outro aparelho com a tela aberta - a medida mudada aqui leva a quantidade que a pessoa viu`() {
        openAndChangeElsewhere()
        s.click("Medida")
        s.clickLast("fatia", substring = true)
        val now = saved()
        assertEquals(listOf<Any?>(100.0, Meal.Dinner), listOf(now.quantity, now.meal))
        assertNotEquals("gram", now.measureId)
    }

    @Test
    fun `(RF-ALI-DIARIO-008) C02 o registro muda em outro aparelho com a tela aberta - mover para outra refeição não traz a quantidade de antes`() {
        openAndChangeElsewhere()
        s.click("Refeição")
        s.clickLast("Lanche da tarde")
        val now = saved()
        assertEquals(listOf<Any?>(3.0, Meal.AfternoonSnack), listOf(now.quantity, now.meal))
        assertNotEquals("gram", now.measureId)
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
