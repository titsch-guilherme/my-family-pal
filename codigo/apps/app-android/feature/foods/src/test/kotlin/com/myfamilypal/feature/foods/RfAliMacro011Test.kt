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
    fun `(RF-ALI-MACRO-011) C01 Restaurar - a distribuição volta à do objetivo de perder peso, e as calorias ficam`() {
        s.targetsEdit()
        val kcal = s.valueOf("Calorias por dia")
        s.type("Carboidrato", "40")
        s.type("Proteína", "30")
        s.click("Restaurar a distribuição do objetivo (45/25/30)")
        assertEquals(listOf("45", "25", "30"), shown())
        assertEquals(kcal, s.valueOf("Calorias por dia"))
    }

    @Test
    fun `(RN-ALI-MACRO-012) sem objetivo de peso, a distribuição é a de Manter peso`() {
        val health = s.world.state.diary.health
        health["guilherme"] = health.getValue("guilherme").copy(goalTargetKg = null)
        s.targetsEdit()
        s.type("Carboidrato", "40")
        s.type("Proteína", "30")
        s.click("Restaurar a distribuição do objetivo (50/20/30)")
        assertEquals(listOf("50", "20", "30"), shown())
    }

    private fun shown() = listOf("Carboidrato", "Proteína", "Gordura").map { s.valueOf(it) }

    @Test
    fun `(RF-ALI-MACRO-011) C02 Meta calculada - a distribuição volta à da sugestão`() {
        s.targetsEdit()
        s.type("Carboidrato", "40")
        s.type("Proteína", "30")
        s.click("Restaurar a distribuição", substring = true)
        assertEquals(listOf("45", "25", "30"), shown())
    }
}
