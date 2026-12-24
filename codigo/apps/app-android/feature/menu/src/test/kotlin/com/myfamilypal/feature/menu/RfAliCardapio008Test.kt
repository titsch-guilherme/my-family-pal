package com.myfamilypal.feature.menu

import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipeLeft
import androidx.compose.ui.test.swipeRight
import kotlin.test.Test
import kotlin.test.assertFalse

/** RF-ALI-CARDAPIO-008: navigate between weeks and consult past weeks (prototype Cardapio, `semanaPassada`). */
class RfAliCardapio008Test : MenuScreenTest() {
    @Test
    fun `(RF-ALI-CARDAPIO-008) C01 Navegação - a semana seguinte mostra o cardápio dela ou Ainda não há cardápio para esta semana`() {
        val s = screens()
        s.week()
        s.exists("Esta semana")
        s.tap("Próxima semana")
        s.exists("Ainda não há cardápio para esta semana")
        s.exists("14 a 20 de dezembro")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-008) C02 Semana passada - somente leitura`() {
        val s = screens()
        s.week()
        s.tap("Semana anterior")
        s.exists("30 de novembro a 6 de dezembro · aprovado")
        s.exists("Semana passada")
        s.exists("Semana passada. Só consulta: para usar de novo, repita a semana.")
        assertFalse(s.hasLabel("Ajustar ", substring = true))
        assertFalse(s.hasLabel("Mais ações"))
        s.exists("Repetir esta semana")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-008) C03 Deslizar para mudar a semana`() {
        val s = screens()
        s.week()
        s.exists("Esta semana")
        // Right to left: the next week, as the forward arrow (DEC-526).
        compose.onRoot().performTouchInput { swipeLeft() }
        s.idle()
        s.exists("14 a 20 de dezembro")
        // Left to right: back to the week before.
        compose.onRoot().performTouchInput { swipeRight() }
        s.idle()
        s.exists("Esta semana")
    }
}
