package com.myfamilypal.feature.menu

import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.hasContentDescription
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.fake.FAKE_MENU_TODAY
import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-ALI-CARDAPIO-017: the flexible ingredients change instead of the serving. The service calculates; the app shows it. */
class RfAliCardapio017Test : MenuScreenTest() {
    private fun serving() = compose.onNode(hasContentDescription("Porção") and SemanticsMatcher.keyIsDefined(SemanticsActions.SetProgress))
        .fetchSemanticsNode().config.getOrNull(SemanticsProperties.StateDescription)

    @Test
    fun `(RF-ALI-CARDAPIO-017) C01 Receita com flexível fica em 1 porção - o que muda entre as pessoas é o arroz`() {
        val s = screens(MenuWorld().withFlexible())
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        for (person in listOf("Você", "Marina", "Lia")) {
            s.click(person)
            assertEquals("1 porção, na receita: 1 porção", serving(), person)
        }
        s.exists("Preparar 186 g no total: Você 80 · Marina 60 · Lia 46")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-017) C04 Trocar por uma receita com flexível - entra com 1 porção, sem sugerir outra`() {
        val s = screens(MenuWorld().withFlexible())
        s.meal(FAKE_MENU_TODAY, Meal.Dinner)
        assertEquals("1,25 porção, na receita: 1 porção", serving())
        s.click("Trocar a receita")
        s.click("Frango ao curry com arroz")
        s.click("Usar mesmo assim")
        assertEquals("1 porção, na receita: 1 porção", serving())
        s.absent("Sugerida para manter as calorias da receita anterior.")
        s.exists("Os outros ingredientes seguem a porção.")
        s.click("Salvar")
        val saved = s.world.meal(FAKE_MENU_TODAY, Meal.Dinner)!!
        assertEquals("receita-frango-ao-curry-com-arroz", saved.recipeId)
        assertEquals(listOf(1.0, 1.0, 1.0), saved.servings.map { it.servings })
    }
}
