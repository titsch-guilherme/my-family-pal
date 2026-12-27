package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.fake.FakePersona
import com.myfamilypal.feature.foods.fake.FakeTargets
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

class RfAliMacro001Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-MACRO-001) C01 Meta completa`() {
        s.noTarget().targetsEdit()
        s.type("Proteína", "160")
        s.type("Carboidrato", "300")
        s.type("Gordura", "70")
        s.exists("Total: 2.470 kcal", substring = true)
        s.click("Salvar")
        val t = s.storedTargets()!!
        assertEquals(160.0, t.proteinG)
        assertEquals(300.0, t.carbsG)
        assertEquals(70.0, t.fatG)
        assertFalse(t.percentMode)
        assertEquals(1, s.world.navigator.backs)
        s.targets()
        s.exists("2.470")
        s.exists("Meta salva.")
        s.targetsEdit()
        s.exists("A meta é um ponto de partida e não substitui a orientação de um profissional de saúde.")
    }

    @Test
    fun `(RF-ALI-MACRO-001) C02 Meta parcial`() {
        s.noTarget().targetsEdit()
        s.type("Proteína", "160")
        s.click("Salvar")
        val t = s.storedTargets()!!
        assertEquals(160.0, t.proteinG)
        assertNull(t.carbsG)
        assertNull(t.fatG)
        assertNull(t.kcal)
        s.targets()
        s.exists("Meta diária")
        s.absent("kcal")
    }

    @Test
    fun `(RF-ALI-MACRO-001) C03 Valor inválido`() {
        s.noTarget().targetsEdit()
        s.click("Salvar")
        s.exists("Preencha pelo menos um macro.")
        s.type("Proteína", "-5")
        s.click("Salvar")
        s.exists("Use gramas inteiros", substring = true)
        assertNull(s.storedTargets())
    }
}
