package com.myfamilypal.feature.menu

import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.feature.menu.adapters.inbound.MenuFormat
import com.myfamilypal.feature.menu.domain.FoodServing
import org.junit.After
import org.junit.Before
import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-ALI-ALIMENTO-011 C02 (RN-ALI-ALIMENTO-011, DIV-336): the portion of a food of the menu in the units of the account. */
class RfAliAlimento011MenuTest : MenuScreenTest() {
    private val res get() = ApplicationProvider.getApplicationContext<android.content.Context>().resources

    private fun portion(quantity: Double, measure: String, liquid: Boolean = false) =
        MenuFormat.foodPortion(res, FoodServing(quantity, measure, measure, quantity, liquid))

    @Before fun imperial() = UnitsInUse.set(UnitChoice.Imperial)

    @After fun back() = UnitsInUse.set(UnitChoice.International)

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - a porção do alimento do cardápio aparece em oz e fl oz`() {
        assertEquals("3,5 oz", portion(100.0, "gram"))
        assertEquals("6,8 fl oz", portion(200.0, "milliliter", liquid = true))
        assertEquals("1 xícara", portion(1.0, "cup"))
        UnitsInUse.set(UnitChoice.International)
        assertEquals("100 g", portion(100.0, "gram"))
    }

    @Test
    fun `(RF-ALI-ALIMENTO-019) C03 a medida padrão sem nome é porção (DIV-2224)`() {
        assertEquals(listOf("1 porção", "1,5 porção", "2 porções"), listOf(1.0, 1.5, 2.0).map { portion(it, "serving") })
    }
}
