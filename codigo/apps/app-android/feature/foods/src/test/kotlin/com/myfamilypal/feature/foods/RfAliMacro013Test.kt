package com.myfamilypal.feature.foods

import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.hasText
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.domain.DailyFood
import com.myfamilypal.feature.foods.domain.Macros
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class RfAliMacro013Test : FoodsScreenTest() {
    private fun daily(member: String = "guilherme") = s.world.state.diary.dailyFoods[member].orEmpty()

    private fun total(kcal: String) =
        compose.onNode(hasText(kcal) and hasText("kcal por dia") and SemanticsMatcher.keyIsDefined(SemanticsProperties.LiveRegion)).assertExists()

    private fun add(food: String, quantity: String) {
        s.click("Adicionar alimento")
        s.type("Buscar alimento", food)
        s.clickLast(food)
        s.type("Quanto?", quantity)
        s.click("Adicionar")
        // The list is read again now and after a second (eventual consistency).
        s.idle(1_100)
    }

    @Test
    fun `(RF-ALI-MACRO-013) C01 Marcar um alimento do dia a dia`() {
        s.targets()
        s.exists("2 alimentos · 191 kcal por dia")
        s.click("Alimentos do dia a dia")
        assertEquals(MfpRoute.MacroTargetsDaily("guilherme"), s.world.navigator.routes.last())
        s.dailyFoods()
        s.exists("O que você come todo dia fora das refeições do cardápio.", substring = true)
        s.exists("1 xícara (210 g) · 73 kcal · alimento composto")
        s.exists("30 g · 118 kcal")
        total("191")
        add("Maçã", "1")
        val apple = daily().last()
        assertEquals("alimento-maca" to 1.0, apple.foodId to apple.quantity)
        s.exists("Maçã")
        s.targets()
        s.exists("3 alimentos · ", substring = true)
    }

    @Test
    fun `(RF-ALI-MACRO-013) C01 o mesmo alimento de novo troca a quantidade`() {
        s.dailyFoods("marina")
        s.exists("O que Marina come todo dia", substring = true)
        s.exists("Alimentação · Marina")
        total("0")
        add("Maçã", "1")
        add("Maçã", "2")
        assertEquals(listOf(2.0), daily("marina").map { it.quantity })
        s.targets("marina")
        s.exists("1 alimento · ", substring = true)
    }

    @Test
    fun `(RF-ALI-MACRO-013) C01 a recusa aparece onde foi pedida`() {
        s.world.state.diary.dailyFoods["guilherme"] =
            List(20) { DailyFood("f-$it", "Alimento $it", composite = false, "gram", "gram", 10.0, 10.0, liquid = false, Macros(10.0, 1.0, 1.0, 0.0)) }
        s.dailyFoods()
        add("Maçã", "1")
        s.exists("A lista aceita até 20 alimentos.")
        assertTrue(s.hasLabel("Quanto?", substring = true))
        assertEquals(20, daily().size)
        s.tap("Voltar")
        assertTrue(s.hasLabel("Buscar alimento", substring = true))
        s.tap("Voltar")
        s.exists("Alimento 0")
    }

    @Test
    fun `(RF-ALI-MACRO-013) C03 Membro sem meta`() {
        s.targets("lia")
        s.exists("Definir em gramas")
        s.absent("Alimentos do dia a dia")
        assertEquals(0, s.world.navigator.backs)
        // Opened without a target, the list gives way to the target.
        s.dailyFoods("lia")
        assertEquals(1, s.world.navigator.backs)
        assertFalse(s.hasLabel("Tirar", substring = true))
    }

    @Test
    fun `(RF-ALI-MACRO-013) C04 Tirar um alimento`() {
        s.dailyFoods()
        s.tap("Tirar Whey protein")
        s.idle(1_100)
        assertEquals(listOf("alimento-cafe-com-leite"), daily().map { it.foodId })
        s.absent("Whey protein")
        total("73")
        s.tap("Tirar Café com leite")
        s.idle(1_100)
        total("0")
        s.exists("Adicionar alimento")
        s.targets()
        s.absent("kcal por dia", substring = true)
    }
}
