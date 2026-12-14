package com.myfamilypal.feature.foods

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull

class RfAliAlimento016Test : FoodsScreenTest() {
    private fun perServing() {
        s.form()
        s.click("Por porção do rótulo")
        s.fill(compose, "Nome", "Biscoito de polvilho")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-016) C01 Valores por porção`() {
        perServing()
        s.fill(compose, "Porção do rótulo, g", "30")
        s.fill(compose, "Nome da porção", "pacote")
        s.fill(compose, "Calorias, kcal", "130")
        s.fill(compose, "Carboidrato, g", "24")
        s.fill(compose, "Proteína, g", "0,3")
        s.fill(compose, "Gordura, g", "3,6")
        s.exists("O app guarda por 100 g (433 kcal) e cria a medida “pacote = 30 g”.")
        s.click("Salvar")
        val food = assertNotNull(s.world.state.family.firstOrNull { it.name == "Biscoito de polvilho" })
        assertEquals(433.3, food.per100.kcal)
        assertEquals("pacote", food.measures.first().name)
        assertEquals(30.0, food.measures.first().baseAmount)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-016) C02 Etapas`() {
        // Per label serving the form asks the serving first and shows what will be stored once the values are valid.
        perServing()
        s.exists("Porção do rótulo")
        s.absent("O app guarda", substring = true)
        s.fill(compose, "Porção do rótulo, g", "30")
        s.fill(compose, "Carboidrato, g", "24")
        s.fill(compose, "Proteína, g", "0,3")
        s.fill(compose, "Gordura, g", "3,6")
        s.exists("O app guarda por 100 g", substring = true)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-016) C03 Porção sem quantidade`() {
        perServing()
        s.fill(compose, "Carboidrato, g", "24")
        s.fill(compose, "Proteína, g", "0,3")
        s.fill(compose, "Gordura, g", "3,6")
        s.click("Salvar")
        s.exists("Use um valor maior que 0.")
        assertEquals(3, s.world.state.family.size)
    }
}
