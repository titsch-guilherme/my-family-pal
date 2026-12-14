package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class RfAliDiario001Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-001) C01 Dia com registros e meta completa`() {
        s.diary()
        assertTrue(s.hasLabel("Restam 953 kcal"))
        s.exists("Pão italiano", substring = true)
        s.exists("2 fatias · 100 g", substring = true)
        s.exists("Dentro da faixa", substring = true)
        listOf("Café da manhã", "Almoço", "Lanche da tarde", "Jantar", "Lanche da noite").forEach { s.exists(it, substring = true) }
        s.exists("Adicionar")
    }

    @Test
    fun `(RF-ALI-DIARIO-001) C02 Acima da meta`() {
        s.world.state.diary.aboveTarget()
        s.diary(member = "marina")
        assertTrue(s.hasLabel("Acima +", substring = true))
        assertFalse(s.hasLabel("Restam", substring = true))
    }

    @Test
    fun `(RF-ALI-DIARIO-001) C03 Membro sem meta`() {
        s.diary(member = "lia")
        assertTrue(s.hasLabel("Consumido 610 kcal hoje"))
        s.exists("Defina uma meta para ver quanto falta.")
        assertFalse(s.hasLabel("Restam", substring = true))
        s.click("Definir meta")
        assertEquals(MfpRoute.MacroTargets("lia"), s.world.navigator.routes.last())
    }

    @Test
    fun `(RF-ALI-DIARIO-001) C04 Dia vazio`() {
        s.diary(date = "2026-12-01")
        assertTrue(s.hasLabel("Restam 2.200 kcal"))
        s.absent("Pão italiano", substring = true)
        // Each meal keeps its "Adicionar", besides the floating one.
        assertEquals(5 + 1, s.count("Adicionar"))
    }
}
