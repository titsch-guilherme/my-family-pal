package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.fake.FakePersona
import com.myfamilypal.feature.foods.fake.FakeTargets
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

class RfAliMacro011Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-MACRO-011) C01 Restaurar`() {
        s.targetsEdit()
        s.click("Restaurar a distribuição do objetivo (50/20/30)")
        assertEquals("50", s.valueOf("Carboidrato"))
        assertEquals("20", s.valueOf("Proteína"))
        assertEquals("30", s.valueOf("Gordura"))
    }

    @Test
    fun `(RF-ALI-MACRO-011) C02 Meta calculada`() {
        s.targetsEdit()
        s.click("Restaurar a distribuição", substring = true)
        // Back on the goal's split, the restore offer goes away.
        s.absent("Restaurar a distribuição", substring = true)
    }
}
