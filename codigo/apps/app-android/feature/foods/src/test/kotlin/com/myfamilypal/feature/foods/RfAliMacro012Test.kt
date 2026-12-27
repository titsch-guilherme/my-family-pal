package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.domain.TargetsOrigin
import com.myfamilypal.feature.foods.fake.FakeWeight
import com.myfamilypal.feature.foods.fake.STALE_WEIGHTS
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals

/** The weight moved since Guilherme's suggested target (prototype MetaNutricional, state `antiga`). */
internal fun FoodsScreens.staleTarget(weights: List<FakeWeight> = STALE_WEIGHTS) = apply {
    val health = world.state.diary.health
    health["guilherme"] = health.getValue("guilherme").copy(weights = weights)
}

class RfAliMacro012Test : FoodsScreenTest() {
    private val asks = "Quer recalcular?"

    @Test
    fun `(RF-ALI-MACRO-012) C01 Peso mudou`() {
        val before = s.storedTargets()
        s.staleTarget().targets()
        s.exists("Sua meta sugerida usou o peso de 20 nov (84 kg). Hoje o registro é 81,4 kg. Quer recalcular?")
        s.click("Recalcular")
        assertEquals<MfpRoute>(MfpRoute.MacroTargetsSuggest("guilherme"), s.world.navigator.routes.last())
        // The target never changes by itself; "Manter" hides the notice.
        s.exists("2.200")
        s.click("Manter")
        s.absent(asks, substring = true)
        assertEquals(before, s.storedTargets())
        s.targets()
        s.absent(asks, substring = true)
    }

    @Test
    fun `(RF-ALI-MACRO-012) C01 Peso registrado depois que a tela já leu a meta`() {
        s.staleTarget(STALE_WEIGHTS.take(1)).targets()
        s.absent(asks, substring = true)
        s.staleTarget(STALE_WEIGHTS.take(1) + FakeWeight(LocalDate.parse("2026-12-12"), "2026-12-12T09:00:00-03:00", 82.0)).targets()
        s.exists("Sua meta sugerida usou o peso de 20 nov (84 kg). Hoje o registro é 82 kg. Quer recalcular?")
    }

    @Test
    fun `(RF-ALI-MACRO-012) C02 Meta manual`() {
        val targets = s.world.state.diary.targets
        val t = targets.getValue("guilherme")
        targets["guilherme"] = t.copy(targets = t.targets!!.copy(origin = TargetsOrigin.Manual))
        s.staleTarget().targets()
        s.exists("2.200")
        s.absent(asks, substring = true)
    }
}
