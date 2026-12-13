package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

private fun FoodsScreens.clear(member: String) = apply { world.state.diary.restrictions[member] = DietaryRestrictions(null, emptyList(), emptyList()) }
private fun FoodsScreens.stored(member: String) = world.state.diary.restrictions.getValue(member)

class RfAliRestricao001Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-RESTRICAO-001) C01 Escolher uma dieta`() {
        s.clear("marina").restrictions(member = "marina")
        s.tap("Alterar: Dieta")
        assertEquals(MfpRoute.RestrictionsDiet("marina"), s.world.navigator.routes.last())
        s.diet(member = "marina")
        s.click("Vegetariana")
        s.click("Salvar")
        assertEquals("vegetarian", s.stored("marina").diet)
        assertEquals(emptyList(), s.stored("marina").restrictions)
        s.restrictions(member = "marina")
        s.exists("Restrições salvas. O próximo cardápio já considera.")
        s.exists("Vegetariana")
    }

    @Test
    fun `(RF-ALI-RESTRICAO-001) C02 Uma dieta por vez`() {
        s.diet(member = "marina")
        assertFalse(s.enabled("Salvar"))
        s.click("Vegana")
        assertTrue(s.enabled("Salvar"))
        s.click("Salvar")
        assertEquals("vegan", s.stored("marina").diet)
    }

    @Test
    fun `(RF-ALI-RESTRICAO-001) C03 Sem dieta`() {
        s.diet(member = "marina")
        s.click("Sem dieta específica")
        s.click("Salvar")
        assertNull(s.stored("marina").diet)
    }
}

class RfAliRestricao002Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-RESTRICAO-002) C01 Marcar alergias`() {
        s.clear("guilherme").allergies()
        s.click("Intolerância à lactose")
        s.click("Amendoim")
        s.click("Salvar")
        assertEquals(listOf("lactose-intolerance", "allergy-peanut"), s.stored("guilherme").restrictions)
        s.restrictions()
        s.exists("Alergia a amendoim")
    }

    @Test
    fun `(RF-ALI-RESTRICAO-002) C02 Salvar só quando muda`() {
        s.allergies()
        assertFalse(s.enabled("Salvar"))
        s.click("Intolerância à lactose")
        assertTrue(s.enabled("Salvar"))
        s.click("Intolerância à lactose")
        assertFalse(s.enabled("Salvar"))
    }

    @Test
    fun `(RF-ALI-RESTRICAO-002) C03 Aviso de saúde`() {
        s.restrictions()
        s.exists("Os avisos dependem dos dados informados em cada alimento e não substituem orientação médica.")
    }
}

class RfAliRestricao003Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-RESTRICAO-003) C01 Responsável define`() {
        s.clear("lia").allergies(member = "lia")
        s.exists("Restrições da Lia.", substring = true)
        s.click("Amendoim")
        s.click("Salvar")
        assertEquals(listOf("allergy-peanut"), s.stored("lia").restrictions)
    }

    @Test
    fun `(RF-ALI-RESTRICAO-003) C02 Outro adulto da família`() {
        s.restrictions(member = "lia")
        s.exists("Restrições da Lia. Todo adulto da família é responsável por ela e pode alterar.")
        s.exists("Alergia a amendoim")
        assertTrue(s.hasLabel("Alterar: Alergias e intolerâncias"))
    }
}
