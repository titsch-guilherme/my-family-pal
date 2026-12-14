package com.myfamilypal.feature.menu

import com.myfamilypal.feature.menu.domain.MenuStatus
import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-ALI-CARDAPIO-006: generate again, replacing the menu (prototype Cardapio, `gerar` with a menu). */
class RfAliCardapio006Test : MenuScreenTest() {
    private fun MenuScreens.openGenerate() {
        week()
        tap("Mais ações")
        clickLast("Gerar cardápio")
        exists("Gerar cardápio · 7 a 13 dez")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-006) C01 Substituição com confirmação - avisa a substituição, só gera depois de confirmar e nasce em Rascunho`() {
        val s = screens()
        s.openGenerate()
        s.exists("O cardápio de agora é descartado e o novo nasce em rascunho.")
        // Approved prototype r11 (DEC-337): "Substituir" starts checked, so the warning plus Gerar is the confirmation.
        assertEquals(MenuStatus.Approved, s.world.menu(WEEK)!!.status)
        s.click("Gerar")
        s.exists("7 a 13 de dezembro · rascunho")
        assertEquals(MenuStatus.Draft, s.world.menu(WEEK)!!.status)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-006) C02 Cancelar - o cardápio atual permanece`() {
        val s = screens()
        s.openGenerate()
        s.tap("Fechar")
        s.absent("Gerar cardápio · 7 a 13 dez")
        assertEquals("cardapio-2026-12-07", s.world.menu(WEEK)!!.menuId)
        s.exists("7 a 13 de dezembro · aprovado")
    }
}
