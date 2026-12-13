package com.myfamilypal.core.navigation

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

/** Destinos por variante (ADR-0051): em dev e prod só o implementado aparece na navegação e nos atalhos. */
class AvailableDestinationsTest {
    private val live = AvailableDestinations(setOf(MfpDestination.Home, MfpDestination.Family))

    @Test
    fun `rotas de destinos fora da variante não valem, entrada, convite e conta sempre valem`() {
        assertFalse(live.allows(MfpRoute.Foods))
        assertFalse(live.allows(MfpRoute.Workouts))
        assertFalse(live.allows(MfpRoute.Assistant))
        assertTrue(live.allows(MfpRoute.Family))
        assertTrue(live.allows(MfpRoute.Account))
        assertTrue(live.allows(MfpRoute.Intro))
        assertTrue(AvailableDestinations.All.allows(MfpRoute.Foods))
    }

    @Test
    fun `a ordem salva pelo membro só mostra os destinos da variante, com o Início em primeiro`() {
        val saved = listOf("Family", "Assistant", "Nutrition", "Home")
        assertEquals(listOf(MfpDestination.Home, MfpDestination.Family), MfpDestination.normalize(saved, live.ordered))
        assertEquals(MfpDestination.defaultOrder, AvailableDestinations.All.ordered)
    }
}
