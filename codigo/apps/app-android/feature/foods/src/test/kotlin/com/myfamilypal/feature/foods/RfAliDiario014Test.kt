package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.domain.Targets
import com.myfamilypal.feature.foods.fake.FakeTargets
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class RfAliDiario014Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-014) C01 Resumo com meta`() {
        s.diary()
        s.exists("Consumido")
        s.exists("1.247")
        assertTrue(s.hasLabel("Restam 953 kcal"))
        s.exists("Meta")
        s.exists("2.200")
        assertTrue(s.hasLabel("Carboidrato: 172 de 248 g"))
        assertTrue(s.hasLabel("Proteína: 60 de 138 g"))
        assertTrue(s.hasLabel("Gordura: 34 de 73 g"))
    }

    @Test
    fun `(RF-ALI-DIARIO-014) C01 Resumo com meta so de proteina mostra a proteina e nao o convite`() {
        s.world.state.diary.targets["guilherme"] = FakeTargets(Targets(kcal = null, proteinG = 120.0, carbsG = null, fatG = null), emptyList())
        s.diary()
        assertTrue(s.hasLabel("Proteína: 60 de 120 g"))
        s.exists("Ajustar meta")
        s.absent("Defina uma meta para ver quanto falta.")
    }

    @Test
    fun `(RF-ALI-DIARIO-014) C02 Ajustar a meta pelo resumo`() {
        s.diary()
        s.click("Ajustar meta")
        assertEquals(MfpRoute.MacroTargets("guilherme"), s.world.navigator.routes.last())
    }

    @Test
    fun `(RF-ALI-DIARIO-014) C03 Acima da meta`() {
        s.world.state.diary.aboveTarget()
        s.diary(member = "marina")
        assertTrue(s.hasLabel("Acima +", substring = true))
        assertFalse(s.hasLabel("Restam", substring = true))
    }

    @Test
    fun `(RF-ALI-DIARIO-014) C04 Sem meta`() {
        s.diary(member = "lia")
        assertTrue(s.hasLabel("Consumido", substring = true))
        s.exists("Defina uma meta para ver quanto falta.")
    }
}
