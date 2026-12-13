package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

class RfAliRestricao001Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-RESTRICAO-001) C01 Escolher uma dieta`() {
        s.clear("marina").restrictions(member = "marina")
        s.tap("Alterar: Dieta")
        assertEquals(MfpRoute.RestrictionsDiet("marina"), s.world.navigator.routes.last())
        s.diet(member = "marina")
        s.click("Vegetariana")
        s.click("Salvar")
        assertEquals("vegetarian", s.storedRestrictions("marina").diet)
        assertEquals(emptyList(), s.storedRestrictions("marina").restrictions)
        s.restrictions(member = "marina")
        s.exists("Restrições salvas. O próximo cardápio já considera.")
        s.exists("Vegetariana")
    }

    @Test
    fun `(RF-ALI-RESTRICAO-001) C02 Uma dieta por vez`() {
        s.diet(member = "marina")
        assertFalse(s.enabled("Salvar"))
        s.click("Vegana")
        assertTrue(s.enabled("Salvar"))
        s.click("Salvar")
        assertEquals("vegan", s.storedRestrictions("marina").diet)
    }

    @Test
    fun `(RF-ALI-RESTRICAO-001) C03 Sem dieta`() {
        s.diet(member = "marina")
        s.click("Sem dieta específica")
        s.click("Salvar")
        assertNull(s.storedRestrictions("marina").diet)
    }
}
