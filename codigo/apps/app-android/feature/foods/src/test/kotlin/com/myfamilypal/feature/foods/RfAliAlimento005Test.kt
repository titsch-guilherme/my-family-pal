package com.myfamilypal.feature.foods

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsNotDisplayed
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTextReplacement
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.IngredientFor
import com.myfamilypal.feature.foods.domain.FieldError
import com.myfamilypal.feature.foods.domain.FoodForm
import com.myfamilypal.feature.foods.domain.FoodInput
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.domain.FormField
import com.myfamilypal.feature.foods.domain.validate
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull

/** Typing in the form's fields, by their accessible name ("Carboidrato, g"). */
internal fun FoodsScreens.fill(compose: androidx.compose.ui.test.junit4.ComposeContentTestRule, label: String, text: String) {
    compose.onNodeWithContentDescription(label).performTextReplacement(text)
    idle()
}

class RfAliAlimento005Test : FoodsScreenTest() {
    private var refused = true
    override fun world() = FoodsWorld { real ->
        object : FoodsGateway by real {
            override suspend fun createFood(familyId: String, input: FoodInput): MfpResult<String> =
                if (refused) MfpResult.Failure(MfpError.Network()) else real.createFood(familyId, input)
        }
    }

    @BeforeTest
    fun accepts() {
        refused = false
    }

    @Test
    fun `(RF-ALI-ALIMENTO-005) com a tela rolada até o fim, a recusa ao salvar vem para a vista, a cada tentativa (DIV-1163)`() {
        s.form()
        s.fill(compose, "Nome", "Pão integral da feira")
        s.fill(compose, "Carboidrato, g", "43")
        s.fill(compose, "Proteína, g", "12")
        s.fill(compose, "Gordura, g", "4")
        refused = true
        repeat(2) {
            compose.onNodeWithContentDescription("Sódio", substring = true).performScrollTo()
            compose.onNodeWithText("Pão integral da feira").assertIsNotDisplayed()
            s.click("Salvar")
            s.idle(1_000)
            compose.onNodeWithText("conexão", substring = true).assertIsDisplayed()
        }
    }

    @Test
    fun `(RF-ALI-ALIMENTO-008, RN-ALI-ALIMENTO-024) aberto pelo código de barras a partir de uma receita, o cadastro não oferece Pelos ingredientes`() {
        s.form(barcode = "7891234567895", ingredientFor = IngredientFor.Recipe)
        s.exists("Por porção do rótulo")
        s.absent("Pelos ingredientes")
        s.form(ingredientFor = IngredientFor.Recipe)
        s.exists("Pelos ingredientes")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-005) C01 Cadastro válido`() {
        s.form()
        s.fill(compose, "Nome", "Pão integral da feira")
        s.fill(compose, "Carboidrato, g", "43")
        s.fill(compose, "Proteína, g", "12")
        s.fill(compose, "Gordura, g", "4")
        s.click("Salvar")
        val food = assertNotNull(s.world.state.family.firstOrNull { it.name == "Pão integral da feira" })
        // Blank calories come from the macros (4/4/9): 43·4 + 12·4 + 4·9 = 256.
        assertEquals(256.0, food.per100.kcal)
        assertEquals(1, s.world.navigator.backs)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-005) C01 Cadastro válido - aberto por uma receita, o alimento salvo volta para ela (RF-ALI-RECEITA-003 C05)`() {
        listOf(false, true).forEach { forRecipe ->
            s.form(ingredientFor = IngredientFor.Recipe.takeIf { forRecipe })
            s.fill(compose, "Nome", "Fubá $forRecipe")
            s.fill(compose, "Carboidrato, g", "75")
            s.fill(compose, "Proteína, g", "10")
            s.fill(compose, "Gordura, g", "1")
            s.click("Salvar")
            val food = s.world.state.family.first { it.name == "Fubá $forRecipe" }
            assertEquals(food.foodId.takeIf { forRecipe }, s.world.createdFood.foodId(IngredientFor.Recipe).value)
        }
    }

    @Test
    fun `(RF-ALI-ALIMENTO-005) C02 Dados obrigatórios ausentes`() {
        s.form()
        s.click("Salvar")
        s.exists("Digite o nome do alimento, até 80 caracteres.")
        s.exists("Informe o valor em gramas.")
        assertEquals(3, s.world.state.family.size)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-005) C03 Valores impossíveis`() {
        val v = FoodForm(name = "Teste", carbsG = "60", proteinG = "30", fatG = "20").validate()
        assertEquals(FieldError.MacrosOver100, v.errors[FormField.FatG])
        s.form()
        s.fill(compose, "Nome", "Teste")
        s.fill(compose, "Carboidrato, g", "60")
        s.fill(compose, "Proteína, g", "30")
        s.fill(compose, "Gordura, g", "20")
        s.click("Salvar")
        s.exists("Proteína, carboidrato e gordura somam no máximo 100 g a cada 100 g.")
    }
}
