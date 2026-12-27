package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.fake.FakePersona
import com.myfamilypal.feature.foods.fake.FakeTargets
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

class RfAliMacro002DependentTest : FoodsScreenTest() {
    override fun world() = FoodsWorld(FakePersona.Dependent)

    @Test
    fun `(RF-ALI-MACRO-002) C03 Dependente com conta vinculada`() {
        s.targetsEdit(member = "guilherme")
        s.type("Proteína", "35")
        s.click("Salvar")
        // A dependent sets only her own target, whatever member is asked for.
        assertEquals(35.0, s.storedTargets("lia")!!.proteinG)
        s.targets()
        s.exists("Última alteração:", substring = true)
        assertTrue(s.count(" · você", substring = true) > 0)
    }

    @Test
    fun `(RF-ALI-MACRO-010) C09 a própria meta do dependente não oferece o cálculo`() {
        s.targetsEdit()
        s.type("Proteína", "35")
        s.click("Salvar")
        s.targets()
        s.exists("Alterar a meta")
        s.absent("Calcular uma meta sugerida")
    }
}
