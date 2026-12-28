package com.myfamilypal.feature.menu

import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.feature.menu.adapters.inbound.MenuFormat
import com.myfamilypal.feature.menu.domain.FoodServing
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.fake.FAKE_MENU_FOOD
import java.util.Locale
import kotlin.test.Test
import kotlin.test.assertEquals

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
        s.exists("1 xícara por porção · 90 kcal", substring = true)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-019) C05 O aviso de restrição de um alimento é o mesmo de uma receita`() {
        val s = screens(withFoodBreakfast())
        s.meal(DAY, Meal.Breakfast)
        s.exists("leite: atenção à intolerância à lactose de Guilherme", substring = true)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-019) DIV-2034 a medida da porção vai para o plural do idioma`() {
        val res = ApplicationProvider.getApplicationContext<android.content.Context>().resources
        fun portion(measure: String, quantity: Double = 2.0) = MenuFormat.foodPortion(res, FoodServing(quantity, measure, measure, 100.0, liquid = false))
        val saved = Locale.getDefault()
        try {
            Locale.setDefault(Locale.forLanguageTag("pt-BR"))
            assertEquals(
                listOf("2 fatias", "2 colheres de sopa", "2 onças fluidas", "2 porções", "2 colheres de chá", "2 pote da vó"),
                listOf("slice", "tablespoon", "fluid-ounce", "serving", "colher de chá", "pote da vó").map { portion(it) },
            )
            assertEquals("1,5 fatia", portion("slice", 1.5))
            assertEquals(listOf("3 escumadeiras", "2 un"), listOf(portion("escumadeira", 3.0), portion("un")))
            Locale.setDefault(Locale.US)
            assertEquals(listOf("2 slices", "2 fluid ounces", "2 large"), listOf("slice", "fluid-ounce", "large").map { portion(it) })
        } finally {
            Locale.setDefault(saved)
        }
    }
}
