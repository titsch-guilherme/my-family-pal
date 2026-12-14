package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

class RfAliRestricao003Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-RESTRICAO-003) C01 Responsável define`() {
        s.clear("lia").allergies(member = "lia")
        s.exists("Restrições da Lia.", substring = true)
        s.click("Amendoim")
        s.click("Salvar")
        assertEquals(listOf("allergy-peanut"), s.storedRestrictions("lia").restrictions)
    }

    @Test
    fun `(RF-ALI-RESTRICAO-003) C02 Outro adulto da família`() {
        s.restrictions(member = "lia")
        s.exists("Restrições da Lia. Todo adulto da família é responsável por ela e pode alterar.")
        s.exists("Alergia a amendoim")
        assertTrue(s.hasLabel("Alterar: Alergias e intolerâncias"))
    }
}
