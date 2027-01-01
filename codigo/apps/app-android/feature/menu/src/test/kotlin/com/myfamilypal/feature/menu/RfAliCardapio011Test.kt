package com.myfamilypal.feature.menu

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.MenuStatus
import com.myfamilypal.feature.menu.domain.WeeklyMenu
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** RF-ALI-CARDAPIO-011: today's menu (prototype Cardapio, state `hoje`). */
class RfAliCardapio011Test : MenuScreenTest() {
    @Test
    fun `(RF-ALI-CARDAPIO-011) C01 Hoje - as refeições de hoje e de amanhã, com as porções de cada um`() {
        val s = screens()
        s.today()
        s.exists("HOJE, SÁBADO 12")
        s.exists("AMANHÃ, DOMINGO 13")
        assertEquals(listOf("Pão com ovos mexidos", "Frango ao curry com arroz", "Iogurte com granola", "Omelete de legumes", "Arroz com frango grelhado"), s.mealNames())
        assertTrue(s.hasLabel("Guilherme, 1 porção"))
        s.absent("Rascunho")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-011) C02 Cardápio em rascunho - mostra o conteúdo com o selo Rascunho`() {
        val w = MenuWorld()
        w.state.menus = w.state.menus + (WEEK to w.menu(WEEK)!!.copy(status = MenuStatus.Draft))
        val s = screens(w)
        s.today()
        s.exists("Rascunho")
        assertEquals(5, s.mealNames().size)
    }

    /** The next week's menu fails while [down]; [reads] has the weeks asked for. */
    private class NextWeekDown(private val real: MenuGateway) : MenuGateway by real {
        var down = true
        val reads = mutableListOf<LocalDate>()
        override suspend fun getWeeklyMenu(familyId: String, weekStart: LocalDate): MfpResult<WeeklyMenu?> {
            reads += weekStart
            return if (down && weekStart == NEXT_WEEK) MfpResult.Failure(MfpError.Network()) else real.getWeeklyMenu(familyId, weekStart)
        }
    }

    private lateinit var service: NextWeekDown

    /** Sunday, with tomorrow in the next week's menu. */
    private fun sunday() = MenuWorld { NextWeekDown(it).also { s -> service = s } }.withDraft().apply { today = WEEK.plusDays(6) }

    @Test
    fun `(RF-ALI-CARDAPIO-011) C01 no domingo, só a semana seguinte falha - hoje fica, amanhã diz que não carregou e tenta de novo (DIV-2802)`() {
        val s = screens(sunday())
        s.today()
        s.exists("HOJE, DOMINGO 13")
        s.exists("AMANHÃ, SEGUNDA 14")
        val today = s.mealNames()
        assertTrue(today.isNotEmpty())
        s.exists("Não foi possível carregar")
        s.absent("Sem refeições planejadas neste dia.")
        // Still down: the notice stays.
        s.click("Tentar de novo")
        s.exists("Não foi possível carregar")
        service.down = false
        service.reads.clear()
        s.click("Tentar de novo")
        s.absent("Não foi possível carregar")
        assertEquals(listOf(NEXT_WEEK), service.reads)
        assertEquals(today, s.mealNames().take(today.size))
        assertTrue(s.mealNames().size > today.size)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-011) C01 no domingo sem nada hoje, amanhã que não carregou não vira dia sem cardápio (DIV-2802)`() {
        val w = sunday()
        w.state.menus = w.state.menus - WEEK
        val s = screens(w)
        s.today()
        s.exists("Não foi possível carregar")
        s.exists("HOJE, DOMINGO 13")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-011) C01 a releitura depois de ajustar falha - as refeições continuam na tela (DIV-2802)`() {
        var offline = false
        val w = MenuWorld { real ->
            object : MenuGateway by real {
                override suspend fun getWeeklyMenu(familyId: String, weekStart: LocalDate): MfpResult<WeeklyMenu?> =
                    if (offline) MfpResult.Failure(MfpError.Network()) else real.getWeeklyMenu(familyId, weekStart)
            }
        }
        val s = screens(w)
        s.today()
        val shown = s.mealNames()
        offline = true
        w.changes.changed()
        s.idle()
        assertEquals(shown, s.mealNames())
        s.absent("Não foi possível carregar")
    }
}
