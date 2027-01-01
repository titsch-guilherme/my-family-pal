package com.myfamilypal.feature.menu

import com.myfamilypal.feature.menu.adapters.inbound.MenuRoute
import com.myfamilypal.feature.menu.adapters.inbound.MenuWeekViewModel
import kotlin.test.Test

/** RF-IA-CONVERSA-006: "Revisar" of the menu card opens the week of the card. */
class RfIaConversa006MenuTest : MenuScreenTest() {

    /** The member goes on from there: the week of the card only counts when the screen opens. */
    @Test
    fun `(RF-IA-CONVERSA-006) aberto na semana que o assistente montou, e só ao abrir`() {
        val s = screens()
        s.world.withDraft()
        val vm = MenuWeekViewModel(s.world.useCases, s.world.changes)
        s.show { MenuRoute(vm, week = NEXT_WEEK.plusDays(2).toString()) }
        s.exists("14 a 20 de dezembro · rascunho")
        s.tap("Semana anterior")
        s.exists("Esta semana")
        // Turning the device draws the screen again.
        s.show { MenuRoute(vm, week = NEXT_WEEK.plusDays(2).toString()) }
        s.exists("Esta semana")
    }
}
