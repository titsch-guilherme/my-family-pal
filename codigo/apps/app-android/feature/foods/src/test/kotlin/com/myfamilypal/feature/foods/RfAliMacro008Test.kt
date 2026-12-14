package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.fake.FakePersona
import com.myfamilypal.feature.foods.fake.FakeTargets
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

class RfAliMacro008Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-MACRO-008) C01 Histórico`() {
        s.targets()
        s.click("Histórico de alterações")
        assertEquals(MfpRoute.MacroTargetsHistory("guilherme"), s.world.navigator.routes.last())
        s.targetsHistory()
        s.exists("Histórico da meta")
        s.exists("2.200 kcal · 45/25/30")
        assertTrue(s.world.state.diary.targets["guilherme"]!!.history.size >= 2)
    }
}
