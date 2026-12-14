package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.fake.FakePersona
import kotlin.test.Test
import kotlin.test.assertFalse

class RfAliDiario011DependentTest : FoodsScreenTest() {
    override fun world() = FoodsWorld(FakePersona.Dependent)

    @Test
    fun `(RF-ALI-DIARIO-011) C03 Dependente com conta vê só o próprio`() {
        s.diary(member = "guilherme")
        // A dependent opens only her own diary, whatever member is asked for.
        assertFalse(s.hasLabel("De quem são os dados"))
        s.exists("Leite com achocolatado", substring = true)
        s.exists("Adicionar")
    }
}
