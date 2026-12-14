package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.fake.FakePersona
import com.myfamilypal.feature.foods.fake.FakeTargets
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

class RfAliMacro004Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-MACRO-004) C01 Alteração`() {
        s.targetsEdit(member = "marina")
        assertEquals("110", s.valueOf("Proteína"))
        s.type("Proteína", "120")
        s.click("Salvar")
        val t = s.storedTargets("marina")!!
        assertEquals(120.0, t.proteinG)
        assertEquals(200.0, t.carbsG)
        assertEquals(62.0, t.fatG)
    }
}
