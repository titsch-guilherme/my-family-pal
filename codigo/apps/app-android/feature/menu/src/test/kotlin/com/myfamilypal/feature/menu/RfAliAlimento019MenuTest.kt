package com.myfamilypal.feature.menu

import com.myfamilypal.feature.menu.domain.FoodServing
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.fake.FAKE_MENU_FOOD
import kotlin.test.Test

/** RF-ALI-ALIMENTO-019 C03: a food the family marked for a meal shows in the menu with its default measure as a serving. */
class RfAliAlimento019MenuTest : MenuScreenTest() {
    private val DAY = WEEK.plusDays(2)

    private fun withFoodBreakfast(): MenuWorld {
        val w = MenuWorld()
        val menu = w.state.menus.getValue(WEEK)
        val first = menu.meals.first { it.date == DAY && it.meal == Meal.Breakfast }
        val food = first.copy(
            recipeId = FAKE_MENU_FOOD.recipeId,
            recipeName = FAKE_MENU_FOOD.name,
            perServing = first.perServing.copy(kcal = 90.0),
            serving = FoodServing(1.0, "cup", "cup", 240.0, liquid = false),
        )
        w.state.menus = w.state.menus + (WEEK to menu.copy(meals = menu.meals.map { if (it === first) food else it }))
        return w
    }

    @Test
    fun `(RF-ALI-ALIMENTO-019) C03 O cardápio mostra o alimento com a medida padrão por porção`() {
        val s = screens(withFoodBreakfast())
        s.week()
        s.click("Qua 9")
        s.exists("Pão de queijo da vó")
        s.exists("1 xícara por porção · 90 kcal")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-019) C03 Ajustar refeição de um alimento mostra a porção dele`() {
        val s = screens(withFoodBreakfast())
        s.meal(DAY, Meal.Breakfast)
        s.exists("Pão de queijo da vó")
        s.exists("1 xícara por porção · 90 kcal")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-019) C05 O aviso de restrição de um alimento é o mesmo de uma receita`() {
        val s = screens(withFoodBreakfast())
        s.meal(DAY, Meal.Breakfast)
        s.exists("leite: atenção à intolerância à lactose de Guilherme", substring = true)
    }
}
