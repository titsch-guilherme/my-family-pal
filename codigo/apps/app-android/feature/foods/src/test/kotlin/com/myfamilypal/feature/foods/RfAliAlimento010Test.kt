package com.myfamilypal.feature.foods

import kotlin.test.Test
import kotlin.test.assertEquals

class RfAliAlimento010Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-ALIMENTO-010) C03 Adicionar uma medida a um alimento da família`() {
        s.measures("alimento-granola-caseira")
        s.exists("Medidas do Granola caseira. Gramas sempre existem.")
        s.click("Adicionar medida")
        s.exists("Use um valor maior que 0.")
        s.fill(compose, "Equivale a, g", "45")
        s.fill(compose, "Nome", "pote pequeno")
        s.click("Adicionar medida")
        val added = s.world.food("alimento-granola-caseira")!!.measures.last()
        assertEquals("pote pequeno", added.name)
        assertEquals(45.0, added.baseAmount)
        s.exists("1 pote pequeno")
    }
}
