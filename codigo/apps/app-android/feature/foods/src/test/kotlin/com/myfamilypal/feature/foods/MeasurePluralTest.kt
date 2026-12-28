package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.adapters.inbound.MeasurePlural
import java.io.File
import kotlin.test.Test
import kotlin.test.assertEquals

/** DIV-2035: the plural of the measures with a free name, made up by the family or from the base catalog (in English). */
class MeasurePluralTest {
    private fun check(pt: Boolean, vararg cases: Pair<String, String>) =
        assertEquals(cases.toList(), cases.map { (name, _) -> name to if (MeasurePlural.applies(name, pt)) MeasurePlural.of(name, pt) else name })

    @Test
    fun `DIV-2035 em português só muda a palavra inteira terminada em vogal`() = check(
        true,
        "escumadeira" to "escumadeiras", "caixinha" to "caixinhas", "sachê" to "sachês", "bisnagão" to "bisnagões", "porção" to "porções",
        "grão" to "grãos", "mão" to "mãos", "pão" to "pães", "colher" to "colheres",
        "ovo" to "ovos", "uva" to "uvas", "pé" to "pés", "noz" to "nozes", "cda" to "cda", "lt" to "lt", "kg" to "kg", "jar" to "jar", "pie" to "pies",
        "un" to "un", "pct" to "pct", "pote da vó" to "pote da vó", "barril" to "barril",
        "roll" to "roll", "container" to "container", "cracker" to "cracker", "tbsp" to "tbsp", "cookie" to "cookies", "potato" to "potatoes", "jumbo" to "jumbo",
    )

    @Test
    fun `DIV-2035 em inglês usa es, ies, os irregulares e os que não mudam`() = check(
        false,
        "sandwich" to "sandwiches", "pouch" to "pouches", "dash" to "dashes", "patty" to "patties", "kidney" to "kidneys",
        "leaf" to "leaves", "loaf" to "loaves", "half" to "halves", "goose" to "geese", "tomato" to "tomatoes", "roll" to "rolls",
        "goldfish" to "goldfish", "shrimp" to "shrimp", "each" to "each", "chips" to "chips", "tbsp" to "tbsp", "un" to "un",
        "jar" to "jars", "bar" to "bars", "can" to "cans", "pie" to "pies", "box" to "boxes", "egg" to "eggs", "tsp" to "tsp", "oz" to "oz",
    )

    @Test
    fun `DIV-2035 a regra é a mesma em Alimentos, Receitas e Cardápio`() {
        val (foods, recipes, menu) = listOf("foods", "recipes", "menu").map { m ->
            File("../$m/src/main/kotlin/com/myfamilypal/feature/$m/adapters/inbound/MeasurePlural.kt").readLines().drop(1)
        }
        assertEquals(foods, recipes)
        assertEquals(foods, menu)
    }
}
