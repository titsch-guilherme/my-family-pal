package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.fake.FakePersona
import com.myfamilypal.feature.foods.fake.FakeTargets
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

class RfAliMacro003Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-MACRO-003) C01 Ver a própria meta`() {
        s.targets()
        s.exists("2.200")
        s.exists("248 g", substring = true)
        s.exists("Definida por calorias e %. Sugerida em 20 nov a partir do objetivo “Chegar a 78 kg”.")
    }

    @Test
    fun `(RF-ALI-MACRO-003) C02 Sem meta`() {
        s.noTarget().targets()
        s.exists("Você ainda não tem meta")
        s.exists("o cardápio calcula as suas porções", substring = true)
    }
}
