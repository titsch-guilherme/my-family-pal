package com.myfamilypal.feature.menu

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.feature.menu.adapters.inbound.MenuFormat
import com.myfamilypal.feature.menu.domain.ShoppingAmount
import com.myfamilypal.feature.menu.domain.ShoppingMeasure
import org.junit.After
import org.robolectric.RuntimeEnvironment
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** RF-ALI-COMPRAS-002: the ingredients of the approved menu in the list (prototypes Cardapio `aprovado`, ListaDeCompras). */
class RfAliCompras002Test : MenuScreenTest() {
    @After fun forgetUnits() = UnitsInUse.set(UnitChoice.International)

    @Test
    fun `(RF-ALI-COMPRAS-002) C01 Aprovar o cardápio preenche a lista - Ver lista abre os itens com a quantidade para comprar`() {
        val s = screens(MenuWorld().withDraft())
        s.week(NEXT_WEEK)
        s.click("Aprovar")
        s.clickLast("Aprovar")
        s.click("Ver lista")
        assertEquals(listOf<MfpRoute>(MfpRoute.ShoppingList), s.world.navigator.routes)
        s.shopping()
        assertEquals(
            listOf(
                "Parmesão", "Papel-toalha", "Cebola · 2 grandes", "Arroz branco cru · 325 g", "Creme de leite · 350 g",
                "Peito de frango · 875 g", "Azeite · 25 g", "Curry em pó · 15 g", "Leite de coco · 350 mL",
            ),
            s.toBuy(),
        )
    }

    @Test
    fun `(RF-ALI-COMPRAS-002) C06 Unidade configurada no app - em oz e fl oz, e a medida própria do alimento não muda`() {
        UnitsInUse.set(UnitChoice.Imperial)
        val s = screens()
        s.shopping()
        assertTrue(s.toBuy().containsAll(listOf("Peito de frango · 30,9 oz", "Leite de coco · 11,9 fl oz", "Cebola · 2 grandes")), "${s.toBuy()}")
    }

    @Test
    fun `(RF-ALI-COMPRAS-002) arredonda para cima - múltiplo de 5, kg e L a partir de 1000, e a medida própria no inteiro`() {
        val res = RuntimeEnvironment.getApplication().resources
        fun shown(value: Double, liquid: Boolean = false, measure: ShoppingMeasure? = null) = MenuFormat.shoppingAmount(res, ShoppingAmount(value, liquid, measure), us = false)
        fun measure(quantity: Double, name: String) = shown(100.0, measure = ShoppingMeasure(quantity, "m", name))
        assertEquals("440 g", shown(435.01))
        assertEquals("2 porções", measure(1.2, "serving"))
        assertEquals("440 g", shown(440.0))
        assertEquals("5 g", shown(0.4))
        assertEquals("1 kg", shown(998.0))
        assertEquals("1,4 kg", shown(1400.0))
        assertEquals("1,26 L", shown(1251.0, liquid = true))
        assertEquals("1 grande", measure(1.0, "large"))
        assertEquals("3 unidades", measure(2.1, "unit"))
        assertEquals("2 caixinhas", measure(1.2, "caixinha"))
        // An abbreviation stays as written (DIV-2035).
        assertEquals("2 un", measure(2.0, "un"))
        assertEquals("2 ovos", measure(2.0, "ovo"))
    }
}
