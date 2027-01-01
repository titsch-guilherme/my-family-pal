package com.myfamilypal.feature.menu

import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.performSemanticsAction
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.feature.menu.domain.Adjust
import com.myfamilypal.feature.menu.domain.AdjustedMeal
import com.myfamilypal.feature.menu.domain.AmountChange
import com.myfamilypal.feature.menu.domain.BarScale
import com.myfamilypal.feature.menu.domain.FlexibleIngredient
import com.myfamilypal.feature.menu.domain.HandChanges
import com.myfamilypal.feature.menu.domain.IngredientMeasure
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MealAdjust
import com.myfamilypal.feature.menu.domain.MealChange
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.Portion
import com.myfamilypal.feature.menu.domain.ServingChange
import com.myfamilypal.feature.menu.domain.Slot
import com.myfamilypal.feature.menu.fake.FAKE_MENU_TODAY
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

/** RF-ALI-CARDAPIO-015: adjust the meal with the bars, seeing each person's day (prototype Cardapio, `refeicaoFlexivel`). */
class RfAliCardapio015Test : MenuScreenTest() {
    private val rice = "alimento-arroz-branco-cru"
    private val riceField = "Arroz branco cru, em gramas"
    private val lunch = Slot(FAKE_MENU_TODAY, Meal.Lunch)
    private val sent = mutableListOf<MealChange>()

    private class Sent(private val inner: MenuGateway, val changes: MutableList<MealChange>) : MenuGateway by inner {
        override suspend fun updateMeal(familyId: String, menuId: String, change: MealChange): MfpResult<Unit> {
            changes += change
            return inner.updateMeal(familyId, menuId, change)
        }
    }

    /** As the gateway answers when only the read of the list fails. */
    private class WithoutMembers(private val inner: MenuGateway) : MenuGateway by inner {
        override suspend fun getContext() = inner.getContext().map { it?.copy(members = emptyList()) }
    }

    private fun flexible() = screens(MenuWorld { Sent(it, sent) }.withFlexible())

    private fun bar(label: String) = compose.onNode(hasContentDescription(label) and SemanticsMatcher.keyIsDefined(SemanticsActions.SetProgress))

    private fun MenuScreens.drag(label: String, to: Double) {
        bar(label).performSemanticsAction(SemanticsActions.SetProgress) { it(to.toFloat()) }
        idle()
    }

    private fun spoken(label: String) = bar(label).fetchSemanticsNode().config.getOrNull(SemanticsProperties.StateDescription)

    @Test
    fun `(RF-ALI-CARDAPIO-015) C01 Ver o impacto enquanto arrasta - o dia de antes e o de agora, e o carboidrato`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.exists("Sábado, seu dia")
        s.exists("2.094 de 2.200 kcal")
        s.exists("Arraste para ver o dia mudar.")
        s.exists("Carb. 91%", substring = true)
        s.drag("Arroz branco cru", 100.0)
        s.exists("Antes 2.094 kcal, agora 2.167 kcal (+73)")
        s.exists("Carb. 97%", substring = true)
        s.exists("2.167 de 2.200 kcal")
        s.exists("Restam 33 kcal")
        assertEquals(emptyList(), sent.toList())
    }

    @Test
    fun `(RF-ALI-CARDAPIO-015) C01 as barras do dia vêm na ordem do diário - carboidrato, proteína e gordura`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        val top = { name: String -> compose.onNode(hasContentDescription("$name: ", substring = true) and SemanticsMatcher.keyIsDefined(SemanticsProperties.ProgressBarRangeInfo)).fetchSemanticsNode().positionInRoot.y }
        assertEquals(listOf("Carboidrato", "Proteína", "Gordura"), listOf("Proteína", "Carboidrato", "Gordura").sortedBy(top))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-015) C01 passar da meta mostra quanto passou`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.drag("Arroz branco cru", 140.0)
        s.exists("Acima +111 kcal")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-015) C02 Trocar de pessoa sem perder o ajuste - as duas mudanças são gravadas`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.drag("Arroz branco cru", 100.0)
        s.click("Marina")
        s.exists("Sábado, dia de Marina")
        s.exists("Arraste para ver o dia mudar.")
        s.drag("Arroz branco cru", 50.0)
        s.exists("Preparar 196 g no total: Você 100 · Marina 50 · Lia 46")
        s.click("Você")
        s.exists("agora 2.167 kcal", substring = true)
        s.click("Salvar")
        assertEquals(listOf(MealChange(lunch, byHand = HandChanges(amounts = listOf(AmountChange("guilherme", rice, 100.0), AmountChange("marina", rice, 50.0))))), sent.toList())
        assertEquals(1, s.world.navigator.backs)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-015) C03 Ajustar a porção pela barra - de 0,25 em 0,25`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Dinner)
        assertEquals("1,25 porção, na receita: 1 porção", spoken("Porção"))
        s.exists("513 kcal")
        s.exists("Calculada pela meta de cada um.")
        s.drag("Porção", 1.5)
        s.exists("615 kcal")
        s.exists("Antes 2.094 kcal, agora 2.197 kcal", substring = true)
        s.absent("Calculada pela meta de cada um.")
        s.click("Salvar")
        assertEquals(listOf(MealChange(lunch.copy(meal = Meal.Dinner), byHand = HandChanges(servings = listOf(ServingChange("guilherme", 1.5))))), sent.toList())
    }

    @Test
    fun `(RF-ALI-CARDAPIO-015) C03 com ingrediente flexível, a quantidade dele acompanha a porção e vai junto`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.exists("Os outros ingredientes seguem a porção.")
        s.drag("Porção", 1.5)
        s.exists("Na receita: 69 g")
        s.click("Salvar")
        assertEquals(MealChange(lunch, byHand = HandChanges(listOf(ServingChange("guilherme", 1.5)), amounts = listOf(AmountChange("guilherme", rice, 120.0), AmountChange("guilherme", "alimento-peito-de-frango", 187.5)))), sent.single())
    }

    @Test
    fun `(RF-ALI-CARDAPIO-015) C04 Digitar o valor - passa do fim da barra e a barra fica cheia`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.type(riceField, "150")
        assertEquals("150 g, na receita: 46 g", spoken("Arroz branco cru"))
        val range = bar("Arroz branco cru").fetchSemanticsNode().config[SemanticsProperties.ProgressBarRangeInfo]
        assertEquals(140f, range.range.endInclusive)
        assertEquals(140f, range.current)
        s.exists("Preparar 256 g no total", substring = true)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-015) C05 Pessoa sem meta - só o total do dia, antes e depois`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.click("Lia")
        s.exists("1.644 kcal no dia")
        s.exists("Sem meta: só o total do dia.")
        s.absent("Carb.", substring = true)
        s.absent("Restam", substring = true)
        s.type(riceField, "100")
        s.exists("Antes 1.644 kcal, agora 1.839 kcal (+195)")
        s.exists("1.839 kcal no dia")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-015) C06 Voltar ao calculado - o que foi salvo à mão o serviço calcula de novo`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.click("Marina")
        s.absent("Voltar ao calculado")
        s.type(riceField, "50")
        s.click("Salvar")
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.drag("Arroz branco cru", 100.0)
        s.click("Marina")
        s.click("Voltar ao calculado")
        s.exists("Preparar 206 g no total: Você 100 · Marina 60 · Lia 46")
        s.absent("Voltar ao calculado")
        s.click("Salvar")
        assertEquals(MealChange(lunch, byHand = HandChanges(amounts = listOf(AmountChange("guilherme", rice, 100.0))), recalculate = listOf("marina")), sent.last())
        assertFalse(s.world.meal(FAKE_MENU_TODAY, Meal.Lunch)!!.flexibleIngredients.first().members[1].manual)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-015) C06 Voltar ao calculado - o que ainda não foi salvo só é desfeito`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.drag("Arroz branco cru", 100.0)
        s.click("Voltar ao calculado")
        s.exists("2.094 de 2.200 kcal")
        s.click("Salvar")
        assertEquals(emptyList(), sent.toList())
        assertEquals(1, s.world.navigator.backs)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-015) C06 sem conexão, voltar ao calculado avisa e mantém o que estava na tela`() {
        val offline = MenuWorld { real ->
            object : MenuGateway by real {
                override suspend fun previewMeal(familyId: String, date: LocalDate, adjust: MealAdjust): MfpResult<AdjustedMeal> = MfpResult.Failure(MfpError.Network())
            }
        }.withFlexible()
        val s = screens(offline)
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.type(riceField, "50")
        s.click("Salvar")
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.click("Voltar ao calculado")
        s.exists("Preparar 156 g no total", substring = true)
        s.exists("conexão", substring = true)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-015) C07 Barra com leitor de tela e teclado - fala a quantidade e anda de 5 em 5 g`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        assertEquals("80 g, na receita: 46 g", spoken("Arroz branco cru"))
        s.drag("Arroz branco cru", 85.0)
        assertEquals("85 g, na receita: 46 g", spoken("Arroz branco cru"))
        // The change is announced once the bar rests.
        assertFalse(s.hasLabel("Antes 2.094 kcal", substring = true))
        s.settle(700)
        assertTrue(s.hasLabel("Antes 2.094 kcal", substring = true))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-015) trocar o prato mostra a porção sugerida e o dia com ele, antes de salvar`() {
        val s = screens(MenuWorld { Sent(it, sent) })
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.swap(pickedRecipe(SALAD, "Salada de grão-de-bico"))
        s.exists("Salada de grão-de-bico")
        assertEquals("1,75 porção, na receita: 1 porção", spoken("Porção"))
        s.exists("Sugerida para manter as calorias da receita anterior.")
        s.exists("Antes", substring = true)
        assertEquals(emptyList(), sent.toList())
        s.click("Salvar")
        assertEquals(listOf(MealChange(lunch, recipeId = "receita-salada-de-grao-de-bico")), sent.toList())
    }

    @Test
    fun `(RF-ALI-CARDAPIO-015) voltar ao prato que já estava desfaz a troca`() {
        val s = screens(MenuWorld { Sent(it, sent) })
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.swap(pickedRecipe(SALAD, "Salada de grão-de-bico"))
        s.swap(pickedRecipe("receita-frango-ao-curry-com-arroz", "Frango ao curry com arroz"))
        s.exists("Arraste para ver o dia mudar.")
        s.click("Salvar")
        assertEquals(emptyList(), sent.toList())
    }

    @Test
    fun `(RF-ALI-CARDAPIO-015) sem a lista de membros, a pessoa ajusta a própria quantidade e a dos outros não muda (DIV-2583)`() {
        val s = screens(MenuWorld { WithoutMembers(Sent(it, sent)) }.withFlexible())
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.exists("Sábado, seu dia")
        s.exists("2.094 de 2.200 kcal")
        s.drag("Arroz branco cru", 70.0)
        // Who is not in the list still counts in what there is to prepare.
        s.exists("Preparar 176 g no total: Você 70")
        s.click("Salvar")
        assertEquals(listOf(MealChange(lunch, byHand = HandChanges(amounts = listOf(AmountChange("guilherme", rice, 70.0))))), sent.toList())
        assertEquals(1, s.world.navigator.backs)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-015) um serviço de antes, sem o total do dia, mostra a refeição`() {
        val old = MenuWorld { real ->
            object : MenuGateway by real {
                override suspend fun getWeeklyMenu(familyId: String, weekStart: LocalDate) = real.getWeeklyMenu(familyId, weekStart).map { it?.copy(dayTotals = emptyList()) }
            }
        }.withFlexible()
        val s = screens(old)
        s.meal(FAKE_MENU_TODAY, Meal.Dinner)
        s.exists("513 de 2.200 kcal")
    }

    @Test
    fun `(RN-ALI-CARDAPIO-020) a barra vai até 3 vezes a receita, de 5 em 5 g ou de um quarto da medida do alimento`() {
        fun ingredient(amount: Double, measure: IngredientMeasure? = null) = FlexibleIngredient("a", "A", liquid = false, amount, emptyList(), 0.0, measure)
        assertEquals(BarScale(0.0, 140.0, 5.0, 46.25), Adjust.ingredientBar(ingredient(46.25), 1.0))
        assertEquals(BarScale(0.0, 210.0, 5.0, 69.38), Adjust.ingredientBar(ingredient(46.25), 1.5))
        assertEquals(BarScale(0.0, 150.0, 6.25, 50.0), Adjust.ingredientBar(ingredient(50.0, IngredientMeasure("m", "slice", 25.0)), 1.0))
    }

    @Test
    fun `(RN-ALI-CARDAPIO-020) outra porção leva os ingredientes flexíveis na mesma proporção`() {
        assertEquals(Portion(1.5, mapOf("a" to 120.0, "b" to 69.38)), Portion(1.0, mapOf("a" to 80.0, "b" to 46.25)).withServings(1.5))
        assertEquals(Portion(1.0, mapOf("a" to 12.35, "b" to 46.25)), Portion(1.0, mapOf("a" to 80.0, "b" to 46.25)).withAmount("a", 12.345678))
    }
}
