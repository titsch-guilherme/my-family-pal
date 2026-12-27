package com.myfamilypal.feature.menu

import com.myfamilypal.feature.menu.domain.Meal
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** RF-ALI-CARDAPIO-010: repeat a meal on other days (prototype Cardapio, `duplicarRefeicao`). */
class RfAliCardapio010Test : MenuScreenTest() {
    private val mon = LocalDate.of(2026, 12, 14)
    private val tue = LocalDate.of(2026, 12, 15)

    /** Chooses the meal that receives the copy. */
    private fun MenuScreens.into(from: String, to: String) {
        tap("Refeição: $from")
        clickLast(to)
        assertTrue(hasLabel("Refeição: $to"))
    }

    private fun MenuScreens.repeatOnTuesday() {
        meal(mon, Meal.Dinner)
        click("Repetir em outros dias")
        exists("Repetir o jantar de segunda em")
        into("Jantar", "Almoço")
        click("Terça, 15")
        click("Repetir em 1 dia")
        exists("Refeição repetida em 1 dia.")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-010) C01 Replicar uma refeição - o destino passa a ter a mesma receita e as mesmas porções`() {
        val s = screens(MenuWorld().withDraft())
        s.repeatOnTuesday()
        val source = s.world.meal(mon, Meal.Dinner)!!
        val copy = s.world.meal(tue, Meal.Lunch)!!
        assertEquals(source.recipeId, copy.recipeId)
        assertEquals(source.servings, copy.servings)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-010) C01 o destino pode ser outra refeição do dia escolhido`() {
        val s = screens(MenuWorld().withDraft())
        s.meal(mon, Meal.Dinner)
        s.click("Repetir em outros dias")
        s.tap("Refeição: Jantar")
        s.click("Almoço")
        s.click("Terça, 15")
        val dinner = s.world.meal(tue, Meal.Dinner)
        s.click("Repetir em 1 dia")
        assertEquals(s.world.meal(mon, Meal.Dinner)!!.recipeId, s.world.meal(tue, Meal.Lunch)!!.recipeId)
        assertEquals(dinner, s.world.meal(tue, Meal.Dinner))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-010) C02 Cópia independente - mudar a origem não muda a cópia`() {
        val s = screens(MenuWorld().withDraft())
        s.repeatOnTuesday()
        val before = s.world.meal(tue, Meal.Lunch)
        s.click("Deixar a refeição vazia")
        assertNull(s.world.meal(mon, Meal.Dinner))
        assertEquals(before, s.world.meal(tue, Meal.Lunch))
    }

    @Test
    fun `(RN-ALI-CARDAPIO-012) o próprio dia só entra como destino em outra refeição`() {
        val s = screens(MenuWorld().withDraft())
        s.meal(mon, Meal.Dinner)
        s.click("Repetir em outros dias")
        s.absent("Segunda, 14")
        s.into("Jantar", "Almoço")
        s.click("Segunda, 14")
        // Back to the same meal, the day that was marked no longer counts.
        s.into("Almoço", "Jantar")
        s.absent("Segunda, 14")
        assertTrue(s.isTextDisabled("Repetir em 1 dia"))
        s.into("Jantar", "Almoço")
        s.click("Repetir em 1 dia")
        assertEquals(s.world.meal(mon, Meal.Dinner)!!.recipeId, s.world.meal(mon, Meal.Lunch)!!.recipeId)
    }
}
