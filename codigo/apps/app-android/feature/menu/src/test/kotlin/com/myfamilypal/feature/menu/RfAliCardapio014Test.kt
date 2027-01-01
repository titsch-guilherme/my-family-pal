package com.myfamilypal.feature.menu

import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasSetTextAction
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.feature.menu.adapters.inbound.AmountFormat
import com.myfamilypal.feature.menu.domain.AmountChange
import com.myfamilypal.feature.menu.domain.FlexibleAmount
import com.myfamilypal.feature.menu.domain.HandChanges
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MealChange
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.MenuRules
import com.myfamilypal.feature.menu.domain.Slot
import com.myfamilypal.feature.menu.fake.FAKE_MENU_TODAY
import kotlin.test.AfterTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** RF-ALI-CARDAPIO-014: flexible ingredients in the menu (prototype Cardapio, `semanaFlexivel`, `refeicaoFlexivel`, `hojeFlexivel`). */
class RfAliCardapio014Test : MenuScreenTest() {
    private val rice = "alimento-arroz-branco-cru"

    /** What the app sends to change a meal. */
    private class Sent(private val inner: MenuGateway, val changes: MutableList<MealChange>) : MenuGateway by inner {
        override suspend fun updateMeal(familyId: String, menuId: String, change: MealChange): MfpResult<Unit> {
            changes += change
            return inner.updateMeal(familyId, menuId, change)
        }
    }

    private val lunch = Slot(FAKE_MENU_TODAY, Meal.Lunch)
    private val sent = mutableListOf<MealChange>()
    private fun flexible() = screens(MenuWorld { Sent(it, sent) }.withFlexible())
    private fun riceIn(unit: String = "gramas") = "Arroz branco cru, em $unit"
    private fun valueOf(label: String) =
        compose.onNode(hasContentDescription(label) and hasSetTextAction()).fetchSemanticsNode().config.getOrNull(SemanticsProperties.EditableText)?.text

    /** The rice of each person of the family, choosing one at a time. */
    private fun MenuScreens.riceOfEach(vararg people: String) = people.map { click(it); valueOf(riceIn()) }

    @AfterTest
    fun internationalUnits() = UnitsInUse.set(UnitChoice.International)

    @Test
    fun `(RF-ALI-CARDAPIO-014) C07 Ver as próprias quantidades - só nas refeições ajustadas da semana`() {
        val s = flexible()
        s.week()
        s.exists("Para você: 100 g de pão francês")
        s.exists("Para você: 80 g de arroz branco cru")
        assertEquals(2, s.count("Para você", substring = true))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-014) C07 Hoje mostra as mesmas quantidades`() {
        val s = flexible()
        s.today()
        s.exists("Para você: 100 g de pão francês")
        s.exists("Para você: 80 g de arroz branco cru")
        assertEquals(2, s.count("Para você", substring = true))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-014) C08 quem saiu da família não aparece entre as quantidades (DIV-2121)`() {
        val s = screens(
            MenuWorld { real ->
                object : MenuGateway by real {
                    override suspend fun getContext() = real.getContext().map { c -> c?.copy(members = c.members.filter { it.memberId != "marina" }) }
                }
            }.withFlexible(),
        )
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        assertEquals(listOf("80", "46"), s.riceOfEach("Você", "Lia"))
        s.absent("marina", substring = true)
        // It still counts in what there is to prepare, as in the shopping list.
        s.exists("Preparar 186 g no total: Você 80 · Lia 46")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-014) C08 Ver as quantidades de todos e o total a preparar`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.exists("Na receita: 46 g")
        s.exists("Preparar 186 g no total: Você 80 · Marina 60 · Lia 46")
        s.exists("Na receita: 125 g")
        s.exists("Preparar 375 g no total: Você 125 · Marina 125 · Lia 125")
        assertEquals(listOf("80", "60", "46"), s.riceOfEach("Você", "Marina", "Lia"))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-014) C09 Mudar uma quantidade à mão - envia só ela, o total muda e ela fica como manual`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.click("Marina")
        s.type(riceIn(), "50")
        s.exists("Preparar 176 g no total: Você 80 · Marina 50 · Lia 46")
        s.click("Salvar")
        assertEquals(listOf(MealChange(lunch, byHand = HandChanges(amounts = listOf(AmountChange("marina", rice, 50.0))))), sent.toList())
        assertEquals(FlexibleAmount("marina", 50.0, adjusted = true, manual = true), s.world.meal(FAKE_MENU_TODAY, Meal.Lunch)!!.flexibleIngredients.first().members[1])
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        assertEquals(listOf("50"), s.riceOfEach("Marina"))
    }

    @Test
    fun `(RN-ALI-CARDAPIO-018) uma quantidade inválida não muda nada`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.type(riceIn(), "abc")
        s.exists("Preparar 186 g no total", substring = true)
        s.click("Salvar")
        assertEquals(emptyList(), sent.toList())
    }

    @Test
    fun `(RN-ALI-CARDAPIO-018) a quantidade digitada aceita vírgula e não tem limite além do que o serviço guarda`() {
        assertEquals(listOf(60.0, 1.65, 0.0, 10000.0), listOf(" 60 ", "1,65", "0", "10000").map(MenuRules::parseAmount))
        assertEquals(listOf(1250.0, 1250.5), listOf("1.250", "1.250,5").map(MenuRules::parseAmount)) // the point of the thousands (DEC-2011)
        for (text in listOf("", "abc", "-1", "10000,1", "1e3", "5f", "NaN")) assertNull(MenuRules.parseAmount(text), text)
    }

    @Test
    fun `(RN-ALI-CARDAPIO-018) trocar a receita tira as barras dos ingredientes da receita de antes`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.type(riceIn(), "50")
        s.swap(pickedRecipe(SALAD, "Salada de grão-de-bico"))
        s.absent("Arroz branco cru")
        s.click("Salvar")
        assertEquals(listOf(MealChange(lunch, recipeId = "receita-salada-de-grao-de-bico")), sent.toList())
    }

    @Test
    fun `(RN-ALI-ALIMENTO-011) em onças, mostra e guarda a quantidade convertida`() {
        UnitsInUse.set(UnitChoice.Imperial)
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.click("Marina")
        assertEquals("2,1", valueOf(riceIn("onças")))
        s.type(riceIn("onças"), "2")
        s.click("Salvar")
        assertEquals(listOf(AmountChange("marina", rice, 56.7)), sent.single().byHand.amounts)
    }

    @Test
    fun `(RN-ALI-CARDAPIO-018) em onças, o limite vale para os gramas que o serviço guarda`() {
        val res = androidx.test.core.app.ApplicationProvider.getApplicationContext<android.content.Context>().resources
        val ounces = AmountFormat(res, liquid = false, measure = null, us = true)
        assertNull(ounces.parse("400"))
        assertEquals(9979.03, ounces.parse("352")!!, 0.01)
    }

    @Test
    fun `(RN-ALI-ALIMENTO-011) as unidades que mudam com a tela aberta mudam a barra, e 50 g digitados não viram 50 onças`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.type(riceIn(), "50")
        UnitsInUse.set(UnitChoice.Imperial)
        s.idle()
        assertEquals("1,8", valueOf(riceIn("onças")))
    }

    @Test
    fun `(RN-ALI-CARDAPIO-018) mil gramas ou mais aparecem no campo sem o ponto de milhar, que seria lido como decimal`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.type(riceIn(), "1250")
        s.click("Salvar")
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        assertEquals("1250", valueOf(riceIn()))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-014) C11 Receita sem ingrediente flexível - só a barra da porção`() {
        val s = screens()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        assertTrue(s.hasLabel("Porção"))
        s.absent("Os outros ingredientes seguem a porção.")
        assertEquals(0, s.count("Para você", substring = true))
    }
}
