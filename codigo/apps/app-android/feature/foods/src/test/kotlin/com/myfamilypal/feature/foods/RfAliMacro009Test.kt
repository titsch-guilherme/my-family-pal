package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.fake.FakePersona
import com.myfamilypal.feature.foods.fake.FakeTargets
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

class RfAliMacro009Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-MACRO-009) C01 Meta por calorias`() {
        s.targetsEdit(member = "marina")
        s.click("Calorias e %")
        s.type("Calorias por dia", "2000")
        s.type("Carboidrato", "50")
        s.type("Proteína", "20")
        s.type("Gordura", "30")
        s.exists("Soma 100%. Em gramas: 250 g · 100 g · 67 g.")
        s.click("Salvar")
        val t = s.storedTargets("marina")!!
        assertTrue(t.percentMode)
        assertEquals(2000.0, t.kcal)
        assertEquals(250.0, t.carbsG)
        assertEquals(100.0, t.proteinG)
        assertEquals(67.0, t.fatG)
    }

    @Test
    fun `(RF-ALI-MACRO-009) C02 Soma diferente de 100%`() {
        s.targetsEdit()
        s.type("Carboidrato", "50")
        s.type("Proteína", "25")
        s.type("Gordura", "30")
        s.exists("Ajuste para somar 100%")
        assertTrue(s.hasLabel("105%. Carboidrato 50%, proteína 25%, gordura 30% das calorias"))
        assertFalse(s.enabled("Salvar"))
    }

    @Test
    fun `(RF-ALI-MACRO-009) C03 Mudar só as calorias`() {
        s.targetsEdit()
        s.type("Calorias por dia", "1800")
        assertEquals("45", s.valueOf("Carboidrato"))
        s.exists("Soma 100%. Em gramas: 203 g · 113 g · 60 g.")
    }

    @Test
    fun `(RF-ALI-MACRO-009) C04 Trocar de modo`() {
        s.targetsEdit()
        s.click("Gramas")
        assertEquals("248", s.valueOf("Carboidrato"))
        assertEquals("138", s.valueOf("Proteína"))
        assertEquals("73", s.valueOf("Gordura"))
    }
}
