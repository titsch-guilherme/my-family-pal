package com.myfamilypal.feature.foods

import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipeLeft
import androidx.compose.ui.test.swipeRight
import com.myfamilypal.core.navigation.MfpRoute
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class RfAliDiario002Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-002) C01 Dia anterior pelas setas`() {
        s.diary()
        s.tap("Dia anterior")
        s.exists("Ontem")
        s.exists("Tapioca com queijo", substring = true)
        s.exists("Hoje")
    }

    @Test
    fun `(RF-ALI-DIARIO-002) C02 Escolher a data no calendário`() {
        s.diary()
        s.tap("Escolher outra data", substring = true)
        // The platform calendar: the day 10 of the month shown, then "Escolher".
        compose.onAllNodes(hasText("10 de dezembro", substring = true) or hasContentDescription("10 de dezembro", substring = true))[0].performClick()
        s.idle()
        s.click("Escolher")
        s.exists("Quinta-feira")
        s.exists("Pão de queijo", substring = true)
    }

    @Test
    fun `(RF-ALI-DIARIO-002) C03 Dia futuro mostra o planejado`() {
        s.diary(date = "2026-12-13")
        s.exists("Planejado no cardápio. Consumo estimado se seguir o planejado.")
        s.exists("Pão integral com ovos mexidos", substring = true)
        s.exists("1 porção · Planejado", substring = true)
        s.exists("Estimado", substring = true)
    }

    @Test
    fun `(RF-ALI-DIARIO-002) C04 Planejado não conta como consumido`() {
        s.diary(date = "2026-12-13")
        assertFalse(s.hasLabel("Consumido", substring = true))
        s.absent("Consumido", substring = true)
        s.absent("Adicionar")
    }

    @Test
    fun `(RF-ALI-DIARIO-002) C05 Dia futuro sem cardápio`() {
        s.diary(date = "2026-12-14")
        s.exists("Ainda não há cardápio para este dia.")
        s.click("Ver o cardápio")
        assertEquals(MfpRoute.Menu, s.world.navigator.routes.last())
    }

    @Test
    fun `(RF-ALI-DIARIO-002) C06 Deslizar para mudar o dia`() {
        s.diary()
        s.exists("Hoje")
        // Right to left: tomorrow, as the forward arrow (DEC-526).
        compose.onRoot().performTouchInput { swipeLeft() }
        s.idle()
        s.exists("Amanhã")
        s.exists("Planejado no cardápio. Consumo estimado se seguir o planejado.")
        // Left to right: back to today.
        compose.onRoot().performTouchInput { swipeRight() }
        s.idle()
        s.exists("Hoje")
        s.absent("Planejado no cardápio. Consumo estimado se seguir o planejado.")
    }
}
