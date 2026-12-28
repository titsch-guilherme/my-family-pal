package com.myfamilypal.feature.foods

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.domain.CompositeFoodInput
import com.myfamilypal.feature.foods.domain.CompositeRules
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.Measure
import com.myfamilypal.feature.foods.fake.FakeFoodsGateway
import kotlinx.coroutines.runBlocking
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

private const val POT = "Carne moída refogada"
private const val INVALID = "Informe de 1 a 50 porções."

/** Carne moída refogada: five ingredients of 613.19 g and 865 kcal, without the number of servings. */
internal fun FoodsScreens.pot() {
    type("Nome", POT)
    click("Pelos ingredientes")
    addIngredient("Carne moída", "1")
    addIngredient("Cebola", "1")
    addIngredient("Sal", "2")
    addIngredient("Pimenta-do-reino", "1")
    addIngredient("Páprica", "1")
    type("Nome da porção", "1 porção")
}

/** A pot of 500 g of sugar, created in the service with the given servings. */
private fun FakeFoodsGateway.createPot(servings: Int): String = runBlocking {
    val sugar = assertIs<MfpResult.Success<FoodDetail>>(getFood("f", "alimento-acucar")).value
    val ingredient = CompositeRules.ingredient(sugar, Measure("gram", "custom", "gram", 1.0), 500.0)
    assertIs<MfpResult.Success<String>>(createCompositeFood("f", CompositeFoodInput(POT, "1 porção", listOf(ingredient), servings = servings))).value
}

class RfAliAlimento021Test : FoodsScreenTest() {
    private fun saved() = s.world.state.family.firstOrNull { it.name == POT }

    @Test
    fun `(RF-ALI-ALIMENTO-021) C01 Panela dividida em porções`() {
        s.form()
        s.pot()
        // As the prototype writes the salt (DIV-2032).
        s.exists("2 colheres de chá", substring = true)
        s.type("Rende (porções)", "5")
        s.exists("1 porção (122,64 g)")
        s.exists("173")
        s.exists("Cada porção é a soma dos ingredientes (613,19 g) dividida por 5: 122,64 g.")
        s.click("Salvar")
        val food = assertNotNull(saved())
        assertEquals(5, food.composition?.servings)
        // "1 porção" is the default measure of the food.
        assertEquals("porção" to 122.64, food.measures.first().let { it.name to it.baseAmount })
    }

    @Test
    fun `(RF-ALI-ALIMENTO-021) C02 Registrar uma porção no diário, a busca traz a porção e não a panela`() {
        s.world.gateway.createPot(servings = 5)
        s.add(meal = "breakfast")
        s.type("Buscar alimento ou receita", "Carne moída ref")
        s.exists(POT)
        // 1,935 kcal in the pot.
        s.exists("387", substring = true)
        s.exists("100 g", substring = true)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-021) C03 Uma porção quando nada é informado`() {
        s.form()
        s.pot()
        assertEquals("1", s.valueOf("Rende (porções)"))
        s.exists("A porção é a soma dos ingredientes: 613,19 g.")
        s.click("Salvar")
        val composition = assertNotNull(saved()).composition
        assertEquals(1 to 613.19, composition?.let { it.servings to it.servingAmount })
    }

    @Test
    fun `(RF-ALI-ALIMENTO-021) C04 Mudar as porções de um alimento que já existe`() {
        val id = s.world.gateway.createPot(servings = 1)
        val diary = s.world.state.diary.toString()
        s.form(id)
        assertEquals("1", s.valueOf("Rende (porções)"))
        s.type("Rende (porções)", "5")
        s.click("Salvar")
        val food = assertNotNull(saved())
        assertEquals(listOf(id, 5, 100.0), listOf(food.foodId, food.composition?.servings, food.measures.first().baseAmount))
        assertEquals(diary, s.world.state.diary.toString())
        s.form(id)
        assertEquals("5", s.valueOf("Rende (porções)"))
    }

    @Test
    fun `(RF-ALI-ALIMENTO-021) C05 Número de porções inválido`() {
        s.form()
        s.pot()
        for (wrong in listOf("0", "51", "")) {
            s.type("Rende (porções)", wrong)
            s.click("Salvar")
            s.exists(INVALID)
            s.absent("Carboidrato", substring = true)
            assertNull(saved())
            s.type("Rende (porções)", "50")
            s.absent(INVALID)
        }
        // A pasted "2,5" is refused too: the field asks for the numeric keyboard, but the rule does not depend on it.
        assertTrue(listOf("2,5", "2.5", "-1", " ", "x").all { CompositeRules.servings(it) == null })
        assertEquals(listOf(1, 50), listOf("1", " 50 ").map { CompositeRules.servings(it) })
    }
}
