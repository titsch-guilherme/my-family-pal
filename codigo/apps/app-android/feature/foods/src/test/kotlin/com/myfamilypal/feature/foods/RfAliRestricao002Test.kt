package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

class RfAliRestricao002Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-RESTRICAO-002) C01 Marcar alergias`() {
        s.clear("guilherme").allergies()
        s.click("Intolerância à lactose")
        s.click("Amendoim")
        s.click("Salvar")
        assertEquals(listOf("lactose-intolerance", "allergy-peanut"), s.storedRestrictions("guilherme").restrictions)
        s.restrictions()
        s.exists("Alergia a amendoim")
    }

    @Test
    fun `(RF-ALI-RESTRICAO-002) C02 Salvar só quando muda`() {
        s.allergies()
        assertFalse(s.enabled("Salvar"))
        s.click("Intolerância à lactose")
        assertTrue(s.enabled("Salvar"))
        s.click("Intolerância à lactose")
        assertFalse(s.enabled("Salvar"))
    }

    @Test
    fun `(RF-ALI-RESTRICAO-002) C03 Aviso de saúde`() {
        s.restrictions()
        s.exists("Os avisos dependem dos dados informados em cada alimento e não substituem orientação médica.")
        // Only on the first opening on this device (RN-ALI-RESTRICAO-007).
        s.restrictions()
        s.absent("Os avisos dependem dos dados informados em cada alimento e não substituem orientação médica.")
    }
}
