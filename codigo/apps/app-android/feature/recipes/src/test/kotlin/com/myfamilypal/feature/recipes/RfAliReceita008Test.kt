package com.myfamilypal.feature.recipes

import com.myfamilypal.feature.recipes.adapters.inbound.RecipesFormat
import com.myfamilypal.feature.recipes.domain.Measure
import java.util.Locale
import org.robolectric.RuntimeEnvironment
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse

/** RF-ALI-RECEITA-008: an ingredient in a measure of the food (prototype Receitas, state `ingrediente`). */
class RfAliReceita008Test : RecipesScreenTest() {
    private fun quantityOf(search: String, name: String) {
        s.form()
        s.click("Adicionar ingrediente")
        s.type("Buscar alimento", search)
        s.click(name)
    }

    @Test
    fun `(RF-ALI-RECEITA-008) C01 Ingrediente em colher de sopa - 0,5 colher de sopa de molho inglês usa 7,5 mL`() {
        quantityOf("molho", "Molho inglês")
        // The choice field says its name and value to the screen reader (DIV-1160).
        s.tap("Medida: ", substring = true)
        s.clickLast("colher de sopa (15 mL)")
        s.type("Quanto?", "0,5")
        s.exists("7,5 mL = 6 kcal", substring = true)
    }

    @Test
    fun `(RF-ALI-RECEITA-008) C02 Medida que o alimento não tem - sólido sem densidade não oferece colher de sopa`() {
        val aveia = s.world.state.foods.first { it.foodId == "alimento-aveia" }
        assertFalse(RecipesFormat.ingredientMeasures(aveia).any { it.measureId == "tablespoon" })
        quantityOf("aveia", "Aveia em flocos")
        s.click("Medida")
        s.exists("onça (28,35 g)")
        s.absent("colher de sopa", substring = true)
    }

    @Test
    fun `(RF-ALI-RECEITA-008) DIV-2034 a medida do ingrediente vai para o plural do idioma`() {
        val res = RuntimeEnvironment.getApplication().resources
        val saved = Locale.getDefault()
        try {
            Locale.setDefault(Locale.forLanguageTag("pt-BR"))
            assertEquals(
                listOf("xícaras", "colheres de sopa", "onças fluidas"),
                listOf("cup", "tablespoon", "fluid-ounce").map { RecipesFormat.measureLabel(res, it, 2.0) },
            )
            assertEquals("colher de sopa", RecipesFormat.measureLabel(res, "tablespoon", 1.5))
            assertEquals(listOf("escumadeiras", "un", "pote da vó", "colheres de chá"), listOf("escumadeira", "un", "pote da vó", "colher de chá").map { RecipesFormat.measureLabel(res, it, 2.0) })
            Locale.setDefault(Locale.US)
            assertEquals(listOf("tablespoons", "fluid ounces", "medium"), listOf("tablespoon", "fluid-ounce", "medium").map { RecipesFormat.measureLabel(res, it, 2.0) })
            assertEquals("tablespoons", RecipesFormat.measureLabel(res, "tablespoon", 1.5))
        } finally {
            Locale.setDefault(saved)
        }
    }

    @Test
    fun `(RF-ALI-RECEITA-008) a medida sem nome é porção, como em Alimentos (DIV-2224)`() {
        val res = RuntimeEnvironment.getApplication().resources
        assertEquals("porção (50 g)", RecipesFormat.measureOption(res, Measure("medida-1", "serving", null, 50.0), liquid = false))
        assertEquals("pote (50 g)", RecipesFormat.measureOption(res, Measure("medida-2", "serving", "pote", 50.0), liquid = false))
        assertEquals(listOf("porção", "porção", "porções"), listOf(1.0, 1.5, 2.0).map { RecipesFormat.measureLabel(res, "serving", it) })
    }
}
