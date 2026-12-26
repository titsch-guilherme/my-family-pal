package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.fake.FakePersona
import com.myfamilypal.feature.foods.fake.FakeTargets
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

class RfAliMacro005Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-MACRO-005) C01 Remoção`() {
        s.targets(member = "guilherme")
        s.click("Remover a meta")
        s.click("Remover")
        assertNull(s.storedTargets())
        s.exists("Meta removida.")
    }
}
