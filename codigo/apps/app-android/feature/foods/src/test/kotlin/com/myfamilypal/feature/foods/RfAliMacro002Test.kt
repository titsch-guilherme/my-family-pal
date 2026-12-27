package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.adapters.inbound.TargetsRoute
import com.myfamilypal.feature.foods.fake.FakePersona
import com.myfamilypal.feature.foods.fake.FakeTargets
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

class RfAliMacro002Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-MACRO-002) C01 Responsável define a meta`() {
        s.targetsEdit(member = "lia")
        s.exists("Meta da Lia.", substring = true)
        s.type("Proteína", "30")
        s.click("Salvar")
        assertEquals(30.0, s.storedTargets("lia")!!.proteinG)
        s.targets(member = "lia")
        s.exists("Última alteração:", substring = true)
    }

    @Test
    fun `(RF-ALI-MACRO-002) C02 Outro adulto da família`() {
        s.targets(member = "lia")
        s.exists("Meta da Lia. Todo adulto da família é responsável por ela", substring = true)
        s.exists("Definir em gramas")
        // DIV-1722: the approved screen of another adult has no "last change" line; the history has it.
        s.targets(member = "marina")
        s.exists("Meta da Marina.", substring = true)
        assertEquals(0, s.count("Última alteração:", substring = true))
    }

    @Test
    fun `(RF-ALI-MACRO-002) C02 o membro escolhido continua na volta de outra tela`() {
        val vm = s.targets()
        s.click("Marina")
        s.exists("Alimentação · Marina")
        // Back from "Alterar": the navigation composes the entry again, with the member of its route.
        s.show { TargetsRoute("guilherme", vm) }
        s.exists("Alimentação · Marina")
        s.absent("Quem vê")
    }
}
