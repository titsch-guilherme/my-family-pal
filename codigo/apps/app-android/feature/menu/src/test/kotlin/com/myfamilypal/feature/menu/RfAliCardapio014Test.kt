package com.myfamilypal.feature.menu

import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasSetTextAction
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.feature.menu.domain.AmountChange
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.MenuRules
import com.myfamilypal.feature.menu.domain.ServingChange
import com.myfamilypal.feature.menu.domain.Slot
import com.myfamilypal.feature.menu.fake.FAKE_MENU_TODAY
import kotlin.test.AfterTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** RF-ALI-CARDAPIO-014: flexible ingredients in the menu (prototype Cardapio, `semanaFlexivel`, `refeicaoFlexivel`, `hojeFlexivel`). */
class RfAliCardapio014Test : MenuScreenTest() {
    private val rice = "alimento-arroz-branco-cru"

    /** What the app sends to change a meal. */
    private class Sent(gateway: MenuGateway, val changes: MutableList<Triple<String?, List<ServingChange>, List<AmountChange>>>) : MenuGateway by gateway {
        private val inner = gateway
        override suspend fun updateMeal(familyId: String, menuId: String, slot: Slot, recipeId: String?, servings: List<ServingChange>, amounts: List<AmountChange>): MfpResult<Unit> {
            changes += Triple(recipeId, servings, amounts)
            return inner.updateMeal(familyId, menuId, slot, recipeId, servings, amounts)
        }
    }

    private val sent = mutableListOf<Triple<String?, List<ServingChange>, List<AmountChange>>>()
    private fun flexible() = screens(MenuWorld { Sent(it, sent) }.withFlexible())
    private fun riceOf(member: String, unit: String = "gramas") = "Arroz branco cru para $member, em $unit"
    private fun valueOf(label: String) =
        compose.onNode(hasContentDescription(label) and hasSetTextAction()).fetchSemanticsNode().config.getOrNull(SemanticsProperties.EditableText)?.text

    @AfterTest
    fun internationalUnits() = UnitsInUse.set(UnitChoice.International)

    @Test
    fun `(RF-ALI-CARDAPIO-014) C07 Ver as próprias quantidades - só nas refeições ajustadas da semana`() {
        val s = flexible()
        s.week()
        s.exists("Para você: 150 g de pão francês")
        s.exists("Para você: 60 g de arroz branco cru")
        assertEquals(2, s.count("Para você", substring = true))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-014) C07 Hoje mostra as mesmas quantidades`() {
        val s = flexible()
        s.today()
        s.exists("Para você: 150 g de pão francês")
        s.exists("Para você: 60 g de arroz branco cru")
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
        assertEquals(listOf("60", "46"), listOf("Você", "Lia").map { valueOf(riceOf(it)) })
        s.absent("marina", substring = true)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-014) C08 Ver as quantidades de todos e o total a preparar`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.exists("Em gramas, ajustados à meta de cada um. Mudar aqui recalcula a cobertura do dia.")
        s.exists("Na receita: 46 g por porção")
        assertEquals(listOf("60", "60", "46"), listOf("Você", "Marina", "Lia").map { valueOf(riceOf(it)) })
        s.exists("Preparar 166 g no total")
        s.exists("Na receita: 125 g por porção")
        s.exists("Preparar 375 g no total")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-014) C09 Mudar uma quantidade à mão - envia só ela, o total muda e ela fica como manual`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.type(riceOf("Marina"), "50")
        s.exists("Preparar 156 g no total")
        s.click("Salvar")
        assertEquals(listOf(Triple(null as String?, emptyList<ServingChange>(), listOf(AmountChange("marina", rice, 50.0)))), sent.toList())
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        assertEquals("50", valueOf(riceOf("Marina")))
        s.exists("ajustada à mão")
        assertEquals(1, s.count("ajustada à mão"))
    }

    @Test
    fun `(RN-ALI-CARDAPIO-018) uma quantidade inválida impede salvar`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.type(riceOf("Lia"), "abc")
        s.exists("Informe uma quantidade, como 60.")
        assertTrue(s.isTextDisabled("Salvar"))
    }

    @Test
    fun `(RN-ALI-CARDAPIO-018) a quantidade digitada aceita vírgula e não tem limite além do que o serviço guarda`() {
        assertEquals(listOf(60.0, 1.65, 0.0, 10000.0), listOf(" 60 ", "1,65", "0", "10000").map(MenuRules::parseAmount))
        assertEquals(listOf(1250.0, 1250.5), listOf("1.250", "1.250,5").map(MenuRules::parseAmount)) // the point of the thousands (DEC-2011)
        for (text in listOf("", "abc", "-1", "10000,1", "1e3", "5f", "NaN")) assertNull(MenuRules.parseAmount(text), text)
    }

    @Test
    fun `(RN-ALI-CARDAPIO-018) trocar a receita tira o painel dos ingredientes da receita de antes`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.type(riceOf("Marina"), "50")
        s.click("Trocar a receita")
        s.click("Salada de grão-de-bico")
        s.absent("Ingredientes flexíveis")
        s.click("Salvar")
        assertEquals(listOf(Triple("receita-salada-de-grao-de-bico" as String?, emptyList<ServingChange>(), emptyList<AmountChange>())), sent.toList())
    }

    @Test
    fun `(RN-ALI-ALIMENTO-011) em onças, mostra e guarda a quantidade convertida`() {
        UnitsInUse.set(UnitChoice.Imperial)
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.exists("Em onças, ajustados à meta de cada um.", substring = true)
        assertEquals("2,1", valueOf(riceOf("Marina", "onças")))
        s.type(riceOf("Marina", "onças"), "2")
        s.click("Salvar")
        assertEquals(listOf(AmountChange("marina", rice, 56.7)), sent.single().third)
    }

    @Test
    fun `(RN-ALI-CARDAPIO-018) em onças, o limite vale para os gramas que o serviço guarda`() {
        UnitsInUse.set(UnitChoice.Imperial)
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.type(riceOf("Marina", "onças"), "400")
        s.exists("Informe uma quantidade, como 60.")
        assertTrue(s.isTextDisabled("Salvar"))
        s.type(riceOf("Marina", "onças"), "352")
        assertFalse(s.isTextDisabled("Salvar"))
    }

    @Test
    fun `(RN-ALI-ALIMENTO-011) as unidades que mudam com a tela aberta mudam o painel, e 50 g digitados não viram 50 onças`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.type(riceOf("Marina"), "50")
        UnitsInUse.set(UnitChoice.Imperial)
        s.idle()
        s.exists("Em onças", substring = true)
        assertEquals("2,1", valueOf(riceOf("Marina", "onças")))
    }

    @Test
    fun `(RN-ALI-CARDAPIO-018) mil gramas ou mais aparecem no campo sem o ponto de milhar, que seria lido como decimal`() {
        val s = flexible()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.type(riceOf("Marina"), "1250")
        s.click("Salvar")
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        assertEquals("1250", valueOf(riceOf("Marina")))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-014) C11 Receita sem ingrediente flexível - as telas continuam como antes`() {
        val s = screens()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.exists("Porções")
        s.absent("Ingredientes flexíveis")
        assertFalse(s.count("Para você", substring = true) > 0)
    }
}
