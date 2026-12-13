package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.fake.FakePersona
import kotlin.test.Test
import kotlin.test.assertFalse

class RfAliDiario011Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-011) C02 Adulto vê o diário de outro adulto`() {
        s.diary()
        s.click("Marina")
        s.exists("Diário da Marina.", substring = true)
        s.exists("Iogurte natural integral", substring = true)
        s.exists("Adicionar")
    }

    @Test
    fun `(RF-ALI-DIARIO-011) C04 Outro adulto da família`() {
        s.diary()
        s.click("Lia")
        s.exists("Diário da Lia. Todo adulto da família é responsável por ela", substring = true)
        s.exists("Paçoca", substring = true)
    }
}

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
