package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.adapters.inbound.FoodsNotice
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull

class RfAliAlimento004Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-ALIMENTO-004) C01 Adicionar`() {
        s.detail("alimento-iogurte-natural-integral")
        s.exists("Alimentos do catálogo base não podem ser alterados", substring = true)
        // Picking the "colher de sopa" measure makes it the default of the family's copy.
        s.click("1 colher de sopa")
        s.exists("1 colher de sopa · 15 g")
        s.click("Adicionar ao catálogo da família")
        val copy = assertNotNull(s.world.state.family.firstOrNull { it.fromBaseFoodId == "alimento-iogurte-natural-integral" })
        assertEquals("colher de sopa", copy.measures.first().name)
        assertEquals(1, s.world.navigator.backs)
        assertEquals(FoodsNotice.AddedToFamily("Iogurte natural integral"), s.world.changes.notice.value)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-004) C02 Já adicionado`() {
        s.world.state.family = s.world.state.family + s.world.state.base[0].copy(foodId = "copia", fromBaseFoodId = "alimento-iogurte-natural-integral")
        s.detail("alimento-iogurte-natural-integral")
        s.exists("Já está no catálogo da família")
        s.absent("Adicionar ao catálogo da família")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-004) C02 Já adicionado por outra pessoa com a tela aberta`() {
        s.detail("alimento-iogurte-natural-integral")
        s.world.state.family = s.world.state.family + s.world.state.base[0].copy(foodId = "copia", fromBaseFoodId = "alimento-iogurte-natural-integral")
        s.click("Adicionar ao catálogo da família")
        s.exists("Já está no catálogo da família")
        s.absent("Adicionar ao catálogo da família")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-004) C01 Porção de 100 g como padrão`() {
        s.detail("alimento-arroz-branco-cozido")
        s.click("100 g")
        s.click("Adicionar ao catálogo da família")
        val copy = assertNotNull(s.world.state.family.firstOrNull { it.fromBaseFoodId == "alimento-arroz-branco-cozido" })
        assertEquals(100.0, copy.measures.first().baseAmount)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-004) C03 Porção inválida`() {
        val before = s.world.food("alimento-granola-caseira")!!.measures.size
        s.measures("alimento-granola-caseira")
        s.fill(compose, "Nome", "pote pequeno")
        for (amount in listOf("0", "-5")) {
            s.fill(compose, "Equivale a, g", amount)
            s.click("Adicionar medida")
            s.exists("Use um valor maior que 0.")
            assertEquals(before, s.world.food("alimento-granola-caseira")!!.measures.size)
        }
    }
}
