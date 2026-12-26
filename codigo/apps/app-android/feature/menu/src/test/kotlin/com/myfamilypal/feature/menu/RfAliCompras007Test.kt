package com.myfamilypal.feature.menu

import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-ALI-COMPRAS-007: clear the bought items (prototype ListaDeCompras, `limpo`). */
class RfAliCompras007Test : MenuScreenTest() {
    @Test
    fun `(RF-ALI-COMPRAS-007) C01 Limpar e desfazer - os 4 somem e Desfazer os devolve`() {
        val s = screens()
        s.shopping()
        s.click("4 comprados")
        s.click("Limpar comprados")
        s.exists("4 comprados apagados.")
        s.absent("4 comprados")
        assertEquals(emptyList(), s.world.state.shopping.checked)
        s.click("Desfazer")
        s.exists("4 comprados")
        assertEquals(listOf("Ovos", "Limão", "Extrato de baunilha", "Tortilha"), s.bought())
    }
}
