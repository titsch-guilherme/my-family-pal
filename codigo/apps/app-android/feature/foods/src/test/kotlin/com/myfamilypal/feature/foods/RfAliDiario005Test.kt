package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.Meal
import java.time.LocalDateTime
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class RfAliDiario005Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-005) C01 Registrar porções de uma receita`() {
        s.add(meal = "lunch")
        s.openFood("frango", "Frango ao curry com arroz")
        s.type("Quanto?", "1,5")
        s.exists("930")
        s.clickLast("Registrar")
        // Guilherme avoids lactose: the recipe asks for confirmation first (RF-ALI-RESTRICAO-005).
        s.clickLast("Registrar")
        val entry = s.logged().last()
        assertEquals(EntryKind.Recipe, entry.kind)
        assertEquals(Meal.Lunch, entry.meal)
        assertEquals(1.5, entry.quantity)
    }

    /** "Registrar no diário" of a recipe (RF-ALI-RECEITA-002, DEC-108): "Quanto?" opens with 1 serving of it. */
    @Test
    fun `(RF-ALI-DIARIO-005) C01 Registrar porções de uma receita a partir do detalhe da receita`() {
        s.add(member = "", date = "", recipe = "receita-frango-ao-curry-com-arroz")
        s.exists("620")
        s.type("Quanto?", "2")
        s.exists("1.240")
        s.clickLast("Registrar")
        s.clickLast("Registrar")
        val entry = s.logged().last()
        assertEquals(EntryKind.Recipe, entry.kind)
        assertEquals(2.0, entry.quantity)
        assertEquals(Meal.AfternoonSnack, entry.meal)
    }

    @Test
    fun `(RF-ALI-DIARIO-005) C02 Receita na lista de busca, com adição rápida`() {
        s.add(meal = "lunch")
        s.type("Buscar alimento ou receita", "frango")
        s.exists("1 porção · 620 kcal")
        s.exists("Receita")
        s.tap("Escolher Frango ao curry com arroz")
        s.click("Registrar 1 itens")
        // One item keeps the warning of one item (RN-ALI-DIARIO-012).
        s.exists("Frango ao curry com arroz está marcado com leite. O aviso não impede: registrar mesmo assim?")
        s.clickLast("Registrar")
        val entry = s.logged().last()
        assertEquals(EntryKind.Recipe, entry.kind)
        assertEquals(1.0, entry.quantity)
    }
}
