package com.myfamilypal.feature.foods

import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.hasText
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.adapters.inbound.FoodsNotice
import com.myfamilypal.feature.foods.domain.CompositeFoodInput
import com.myfamilypal.feature.foods.domain.CompositeRules
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.Measure
import com.myfamilypal.feature.foods.fake.FakeFoodsGateway
import kotlinx.coroutines.runBlocking
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** "Adicionar ingrediente" up to the ingredient on the form. */
internal fun FoodsScreens.addIngredient(food: String, quantity: String) {
    click("Adicionar ingrediente")
    type("Buscar alimento", food)
    clickLast(food)
    type("Quanto?", quantity)
    click("Adicionar")
}

/** Café com leite, 1 xícara: 150 mL of coffee, 50 mL of milk and 10 g of sugar. */
internal fun FoodsScreens.latte() {
    type("Nome", "Café com leite")
    click("Pelos ingredientes")
    addIngredient("Café coado", "150")
    addIngredient("Leite integral", "50")
    addIngredient("Açúcar", "10")
    type("Nome da porção", "1 xícara")
}

/** The same food created in the service, for the screens that only show it. */
internal fun FakeFoodsGateway.createLatte(): String = runBlocking {
    suspend fun ingredient(id: String, measure: String, quantity: Double) =
        CompositeRules.ingredient(assertIs<MfpResult.Success<com.myfamilypal.feature.foods.domain.FoodDetail>>(getFood("f", id)).value, Measure(measure, "custom", measure, 1.0), quantity)
    val input = CompositeFoodInput(
        "Café com leite", "1 xícara",
        listOf(ingredient("alimento-cafe-coado", "milliliter", 150.0), ingredient("alimento-leite-integral", "milliliter", 50.0), ingredient("alimento-acucar", "gram", 10.0)),
    )
    assertIs<MfpResult.Success<String>>(createCompositeFood("f", input)).value
}

class RfAliAlimento018Test : FoodsScreenTest() {
    private val state get() = s.world.state
    private fun latteFood() = state.family.firstOrNull { it.name == "Café com leite" }

    @Test
    fun `(RF-ALI-ALIMENTO-018) C01 Valores pelos ingredientes`() {
        s.form()
        s.latte()
        assertEquals("Café com leite", s.valueOf("Nome"))
        s.exists("1 xícara (210 g)")
        s.exists("73")
        s.exists("Carboidrato 13 g · Proteína 2 g · Gordura 2 g")
        s.exists("A porção é a soma dos ingredientes: 210 g.")
        // A screen reader hears the sum itself when it changes, not only a label.
        compose.onNode(hasText("73") and hasText("Carboidrato 13 g", substring = true) and SemanticsMatcher.keyIsDefined(SemanticsProperties.LiveRegion)).assertExists()
        listOf("150 mL · 3 kcal", "50 mL · 31 kcal", "10 g · 39 kcal").forEach { s.exists(it) }
        s.click("Salvar")
        val food = assertNotNull(latteFood())
        assertEquals("1 xícara", food.composition?.servingName)
        assertEquals(listOf(Triple("alimento-cafe-coado", "milliliter", 150.0), Triple("alimento-leite-integral", "milliliter", 50.0), Triple("alimento-acucar", "gram", 10.0)), food.composition?.ingredients?.map { Triple(it.foodId, it.measureId, it.quantity) })
        assertEquals(1, s.world.navigator.backs)
        assertEquals(FoodsNotice.Saved, s.world.changes.notice.value)
        // "1 xícara" is the default measure of the food on the list.
        s.list()
        s.exists("Café com leite")
        s.exists("210 g", substring = true)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-018) C02 Aparece na busca do diário`() {
        s.world.gateway.createLatte()
        s.add(meal = "breakfast")
        s.type("Buscar alimento ou receita", "café com")
        s.exists("Café com leite")
        s.exists("210 g", substring = true)
        s.exists("73", substring = true)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-018) C03 Entra no cardápio no café da manhã e nos lanches`() {
        s.form()
        s.latte()
        s.click("Lanches")
        s.click("Café da manhã")
        s.click("Salvar")
        assertEquals(listOf(Meal.Breakfast, Meal.AfternoonSnack, Meal.LateSnack), state.menuMeals[assertNotNull(latteFood()).foodId])
    }

    /** The menu takes off what is on this list (the service's C04): the composite goes there as any food. */
    @Test
    fun `(RF-ALI-ALIMENTO-018) C04 Entra no cardápio como alimento do dia a dia`() {
        val id = s.world.gateway.createLatte()
        state.diary.dailyFoods["marina"] = emptyList()
        s.dailyFoods("marina")
        s.click("Adicionar alimento")
        s.type("Buscar alimento", "Café com leite")
        s.clickLast("Café com leite")
        s.type("Quanto?", "1")
        s.click("Adicionar")
        s.idle(1_100)
        s.exists("1 xícara (210 g) · 73 kcal · alimento composto")
        assertEquals(listOf(id to 1.0), state.diary.dailyFoods["marina"]?.map { it.foodId to it.quantity })
    }

    @Test
    fun `(RF-ALI-ALIMENTO-018) C06 Sem ingredientes`() {
        s.form()
        s.click("Pelos ingredientes")
        assertFalse(s.enabled("Salvar"))
        s.addIngredient("Açúcar", "10")
        assertTrue(s.enabled("Salvar"))
        s.click("Salvar")
        s.exists("Informe o nome da porção.")
        assertNull(latteFood())
        s.tap("Tirar Açúcar")
        assertFalse(s.enabled("Salvar"))
    }

    @Test
    fun `(RF-ALI-ALIMENTO-018) RN-ALI-ALIMENTO-020 O mesmo alimento não entra duas vezes e o que foi digitado fica ao trocar a forma`() {
        s.form()
        s.type("Nome", "Café")
        s.click("Pelos ingredientes")
        s.addIngredient("Açúcar", "10")
        s.addIngredient("Açúcar", "5")
        s.exists("Este alimento já está nos ingredientes.")
        s.tap("Voltar")
        s.exists("Escolha o ingrediente")
        s.tap("Voltar")
        assertEquals(1, s.count("10 g · 39 kcal"))
        assertEquals(0, s.world.navigator.backs)
        s.click("Por porção do rótulo")
        assertEquals("Café", s.valueOf("Nome"))
        assertTrue(s.hasLabel("Porção do rótulo", substring = true))
    }

    @Test
    fun `(RF-ALI-ALIMENTO-018) RN-ALI-ALIMENTO-020 A quantidade precisa ser maior que zero`() {
        s.form()
        s.click("Pelos ingredientes")
        s.addIngredient("Açúcar", "0")
        s.exists("Informe uma quantidade maior que 0.")
        s.type("Quanto?", "2,5")
        s.exists("2,5 g = 10 kcal", substring = true)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-018) RN-ALI-ALIMENTO-020 Editar pelos ingredientes, com os alérgenos deles`() {
        val id = s.world.gateway.createLatte()
        s.detail(id)
        s.exists("leite", substring = true)
        s.tap("Mais ações")
        s.absent("Alérgenos e dietas")
        s.exists("Editar")
        s.form(id)
        assertEquals("1 xícara", s.valueOf("Nome da porção"))
        s.absent("Por 100 g")
        s.absent("Usar ao gerar o cardápio")
        // The food being edited is not offered as its own ingredient.
        s.click("Adicionar ingrediente")
        s.type("Buscar alimento", "Café com leite")
        s.exists("Nada encontrado para “Café com leite”")
        s.tap("Voltar")
        s.tap("Tirar Açúcar")
        s.click("Salvar")
        val food = assertNotNull(latteFood())
        assertEquals(id, food.foodId)
        assertEquals(200.0, food.composition?.servingAmount)
        assertEquals(200.0, food.measures.first().baseAmount)
        assertEquals(listOf("milk"), food.allergens)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-018) RN-ALI-ALIMENTO-020 Um ingrediente em uso não é excluído`() {
        val bread = "alimento-pao-de-queijo-da-vo"
        state.recipesUsing = emptyMap()
        runBlocking {
            val food = assertIs<MfpResult.Success<com.myfamilypal.feature.foods.domain.FoodDetail>>(s.world.gateway.getFood("f", bread)).value
            s.world.gateway.createCompositeFood("f", CompositeFoodInput("Lanche da vó", "1 porção", listOf(CompositeRules.ingredient(food, food.measures.first(), 1.0))))
        }
        s.detail(bread)
        s.tap("Mais ações")
        s.click("Excluir")
        s.clickLast("Excluir")
        s.exists("Este alimento é ingrediente de “Lanche da vó”. Tire-o de lá antes de excluir.")
        assertNotNull(s.world.food(bread))
    }
}
