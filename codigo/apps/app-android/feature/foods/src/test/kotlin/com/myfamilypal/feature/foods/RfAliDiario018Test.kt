package com.myfamilypal.feature.foods

import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.hasContentDescription
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.domain.Dish
import com.myfamilypal.feature.foods.domain.DishIngredient
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.domain.IngredientAmount
import com.myfamilypal.feature.foods.domain.LogItem
import com.myfamilypal.feature.foods.domain.LogResult
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.fake.DIARY_TODAY
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue
import kotlinx.coroutines.runBlocking

/** What each dish of the diary is made of (RF-ALI-DIARIO-018). C05 (the recipe changed later) is of the service. */
class RfAliDiario018Test : FoodsScreenTest() {
    private val sent = SentDishes()

    /** The recipe lost an ingredient after the dish was logged: the service refuses the amounts of before. */
    private var recipeChanged = false

    override fun world() = FoodsWorld { real ->
        sent.over(object : FoodsGateway by real {
            override suspend fun logFood(familyId: String, memberId: String, date: LocalDate, meal: Meal, items: List<LogItem>): MfpResult<LogResult> =
                if (recipeChanged && items.any { it is LogItem.Recipe && it.ingredientAmounts.isNotEmpty() }) MfpResult.Failure(MfpError.Validation(code = "ingredient-not-in-dish")) else real.logFood(familyId, memberId, date, meal, items)
        })
    }

    private val more = "Frango ao curry com arroz: Mais 3 ingredientes"

    /** "Arroz branco cru 46 g 167 kcal", one text per line of the dish's list. */
    private fun lines(): List<String> = compose.onAllNodes(hasContentDescription("Ingredientes")).fetchSemanticsNodes().flatMap { list ->
        list.children.mapNotNull { row -> row.config.getOrNull(SemanticsProperties.Text)?.joinToString(" ") { it.text } }
    }

    private fun withoutCream() {
        val diary = s.world.state.diary
        diary.entries = diary.entries.map { fe -> if (fe.entry.entryId == "registro-005") fe.copy(entry = fe.entry.copy(ingredients = fe.entry.ingredients!!.map { if (it.foodId == CREAM) it.copy(amount = 0.0) else it })) else fe }
    }

    @Test
    fun `(RF-ALI-DIARIO-018) C01 Receita registrada - os ingredientes embaixo, com o total no prato`() {
        s.diary()
        s.exists("620 kcal")
        assertEquals(listOf("Peito de frango 125 g 206 kcal", "Arroz branco cru 46 g 167 kcal", "Creme de leite 50 g 100 kcal", "Leite de coco 50 mL 95 kcal"), lines())
    }

    @Test
    fun `(RF-ALI-DIARIO-018) C01 Receita registrada - o detalhe da refeição mostra a mesma lista`() {
        s.meal("lunch")
        assertEquals("Peito de frango 125 g 206 kcal", lines().first())
    }

    @Test
    fun `(RF-ALI-DIARIO-018) C02 Muitos ingredientes - Mais 3 ingredientes abre a lista e Mostrar menos fecha`() {
        s.diary()
        s.tap(more)
        assertEquals(listOf("Azeite 3 g 29 kcal", "Cebola 44 g 18 kcal", "Curry em pó 1,5 g 5 kcal"), lines().drop(4))
        s.tap("Frango ao curry com arroz: Mostrar menos")
        assertEquals(4, lines().size)
        assertTrue(s.hasLabel(more))
    }

    @Test
    fun `(RF-ALI-DIARIO-018) C02 Muitos ingredientes - os flexíveis ficam entre os mostrados e o que foi tirado não aparece`() {
        fun ingredient(name: String, kcal: Double, flexible: Boolean = false, amount: Double = 10.0) =
            DishIngredient(name, name, flexible = flexible, recipeAmount = 10.0, amount = amount, recipeValues = Macros(kcal, 0.0, 0.0, 0.0))

        fun names(all: List<DishIngredient>) = Dish.listed(all).let { (list, shown) -> list.take(shown).map { it.name } to list.drop(shown).map { it.name } }
        val dish = listOf(ingredient("a", 50.0), ingredient("b", 40.0), ingredient("c", 30.0), ingredient("d", 20.0), ingredient("flexível", 5.0, flexible = true), ingredient("tirado", 90.0, amount = 0.0))
        assertEquals(listOf("a", "b", "c", "flexível") to listOf("d"), names(dish))
        assertEquals(listOf("a", "b", "c", "d") to emptyList(), names(dish.take(4)))
        // With more flexible ones than places, they all show.
        val flexible = listOf("v", "w", "x", "y", "z").mapIndexed { i, name -> ingredient(name, 9.0 - i, flexible = true) }
        assertEquals(listOf("v", "w", "x", "y", "z") to listOf("a"), names(listOf(ingredient("a", 50.0)) + flexible))
    }

    @Test
    fun `(RF-ALI-DIARIO-018) C03 Alimento composto - os três ingredientes com a quantidade de cada um`() {
        val id = s.world.gateway.createLatte()
        runBlocking { s.world.gateway.logFood("f", "guilherme", DIARY_TODAY, Meal.AfternoonSnack, listOf(LogItem.Food(id, quantity = 1.0))) }
        s.diary()
        s.exists("Café com leite")
        assertEquals(listOf("Açúcar 10 g 39 kcal", "Leite integral 50 mL 31 kcal", "Café coado 150 mL 3 kcal"), lines().takeLast(3))
    }

    @Test
    fun `(RF-ALI-DIARIO-018) C04 Alimento simples - só o alimento, como antes`() {
        s.meal("breakfast")
        s.exists("Pão italiano")
        assertFalse(s.hasLabel("Ingredientes"))
    }

    @Test
    fun `(RF-ALI-DIARIO-018) C06 Registro de antes da mudança - só a porção, sem lista`() {
        val diary = s.world.state.diary
        diary.entries = diary.entries.map { it.copy(entry = it.entry.copy(ingredients = null)) }
        s.diary()
        s.exists("Frango ao curry com arroz")
        s.exists("1 porção · do cardápio")
        assertFalse(s.hasLabel("Ingredientes"))
    }

    @Test
    fun `(RF-ALI-DIARIO-018) C07 Desfazer a remoção traz o prato como estava, sem o que foi tirado`() {
        withoutCream()
        s.diary()
        s.click("Frango ao curry com arroz")
        s.click("Remover")
        s.click("Desfazer")
        assertEquals(listOf<LogItem>(LogItem.Recipe(CURRY, 1.0, listOf(IngredientAmount(CREAM, 0.0)))), sent.logged)
        s.exists("Frango ao curry com arroz")
        assertTrue(lines().none { it.startsWith("Creme de leite") }, lines().toString())
    }

    @Test
    fun `(RF-ALI-DIARIO-018) C07 Desfazer a remoção quando a receita não tem mais o ingrediente - volta como a receita é agora`() {
        withoutCream()
        recipeChanged = true
        s.diary()
        s.click("Frango ao curry com arroz")
        s.click("Remover")
        s.click("Desfazer")
        assertEquals(LogItem.Recipe(CURRY, 1.0), sent.logged.last())
        assertTrue(lines().any { it.startsWith("Creme de leite") }, lines().toString())
    }
}
