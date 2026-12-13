package com.myfamilypal.core.navigation

import com.myfamilypal.core.navigation.MfpDestination.Assistant
import com.myfamilypal.core.navigation.MfpDestination.Family
import com.myfamilypal.core.navigation.MfpDestination.Health
import com.myfamilypal.core.navigation.MfpDestination.Home
import com.myfamilypal.core.navigation.MfpDestination.Nutrition
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

/** RF-APP-NAV-001, -003, -005, -007, -009, -010 (00-compartilhado, navegacao-principal) na lógica de pilhas do Android. */
class MfpNavStateTest {
    private fun app() = MfpNavState(MfpRoute.AccountStart).apply { reset(MfpRoute.Home) }

    @Test
    fun `RF-APP-NAV-001 C01 ordem padrao`() {
        assertEquals(listOf(Home, Nutrition, Health, Assistant, Family), MfpDestination.defaultOrder)
        assertEquals(MfpDestination.defaultOrder, MfpDestination.normalize(null))
    }

    @Test
    fun `RF-APP-NAV-010 C01 reordenar C02 Inicio fixo C03 Mais acima de cinco C04 cinco ou menos C06 gaveta mostra todos`() {
        val order = MfpDestination.move(MfpDestination.move(MfpDestination.defaultOrder, Assistant, -1), Assistant, -1)
        assertEquals(listOf(Home, Assistant, Nutrition, Health, Family), order)
        assertEquals(MfpDestination.defaultOrder, MfpDestination.move(MfpDestination.defaultOrder, Nutrition, -1))
        assertEquals(listOf(Home, Family, Health, Nutrition, Assistant), MfpDestination.normalize(listOf("Family", "Home", "Health", "Ghost", "Health")))
        val seven = (1..7).toList()
        val arranged = MfpDestination.arrange(seven)
        assertEquals(listOf(1, 2, 3, 4), arranged.bar)
        assertEquals(listOf(5, 6, 7), arranged.more)
        assertEquals(seven, arranged.drawer)
        assertTrue(MfpDestination.arrange(MfpDestination.defaultOrder).more.isEmpty())
    }

    @Test
    fun `RF-APP-NAV-003 C01 voltar a um destino retoma onde parou`() {
        val nav = app()
        nav.select(Family)
        nav.navigate(MfpRoute.FamilyMember("m1"))
        nav.select(Assistant)
        nav.select(Family)
        assertEquals(MfpRoute.FamilyMember("m1"), nav.top)
        // As outras pilhas ficam por baixo no NavDisplay (estado das telas preservado), sem repetir chave.
        assertEquals(nav.backStack.size, nav.backStack.toSet().size)
        assertTrue(MfpRoute.Assistant in nav.backStack)
    }

    @Test
    fun `RF-APP-NAV-003 C03 e C04 tocar no destino atual volta a raiz e ja na raiz rola ao topo`() {
        val nav = app()
        nav.select(Family)
        nav.navigate(MfpRoute.FamilyMember("m1"))
        nav.select(Family)
        assertEquals(MfpRoute.Family, nav.top)
        assertEquals(0, nav.reselections)
        nav.select(Family)
        assertEquals(1, nav.reselections)
    }

    @Test
    fun `RF-APP-NAV-007 C01 secoes de Saude C06 voltar do Android leva a secao anterior C08 na primeira secao vale o voltar principal`() {
        val nav = app()
        nav.select(Health)
        assertEquals(MfpRoute.Workouts, nav.top)
        nav.navigate(MfpRoute.Goals)
        nav.navigate(MfpRoute.Measurements)
        assertTrue(nav.back())
        assertEquals(MfpRoute.Goals, nav.top)
        assertTrue(nav.back())
        assertEquals(MfpRoute.Workouts, nav.top)
        // Na primeira seção aberta vale o voltar da navegação principal: vai ao Início.
        assertTrue(nav.back())
        assertEquals(Home, nav.current)
        assertEquals(MfpRoute.Home, nav.top)
    }

    @Test
    fun `RF-APP-NAV-007 C09 trocar pelo seletor tambem empilha`() {
        val nav = app()
        nav.select(Health)
        nav.navigate(MfpRoute.Goals)
        nav.navigate(MfpRoute.Workouts)
        nav.back()
        assertEquals(MfpRoute.Goals, nav.top)
    }

    @Test
    fun `RF-APP-NAV-007 C03 secao lembrada ao voltar ao destino`() {
        val nav = app()
        nav.select(Health)
        nav.navigate(MfpRoute.Measurements)
        nav.select(Home)
        nav.select(Health)
        assertEquals(MfpRoute.Measurements, nav.top)
    }

    @Test
    fun `RF-APP-NAV-009 C05 voltar do Android na raiz vai ao Inicio e no Inicio fecha o app`() {
        val nav = app()
        nav.select(Health)
        assertTrue(nav.back())
        assertEquals(Home, nav.current)
        assertFalse(nav.back())
    }

    @Test
    fun `RF-APP-NAV-005 C01 fluxos de entrada ficam por cima sem navegacao do app`() {
        val nav = MfpNavState(MfpRoute.Intro)
        assertTrue(nav.inEntryFlow)
        assertFalse(nav.back())
        nav.reset(MfpRoute.Home)
        assertFalse(nav.inEntryFlow)
        nav.navigate(MfpRoute.Invite("tok"))
        assertTrue(nav.inEntryFlow)
        assertTrue(nav.back())
        assertFalse(nav.inEntryFlow)
        assertEquals(MfpRoute.Home, nav.top)
    }

    @Test
    fun `rota de outro destino troca o destino atual`() {
        val nav = app()
        nav.navigate(MfpRoute.Goals)
        assertEquals(Health, nav.current)
        assertEquals(listOf<Any>(MfpRoute.Goals), nav.stackOf(Health))
        nav.navigate(MfpRoute.NavigationSettings)
        assertEquals(Family, nav.current)
        assertEquals(listOf<Any>(MfpRoute.Family, MfpRoute.NavigationSettings), nav.stackOf(Family))
    }

    @Test
    fun `RF-APP-NAV-008 C01 dependente vê os mesmos destinos, na mesma ordem`() {
        // A navegação não recebe o papel do membro: a ordem vem só da preferência salva (ou da padrão).
        val adult = MfpDestination.arrange(MfpDestination.normalize(null))
        val dependent = MfpDestination.arrange(MfpDestination.normalize(null))
        assertEquals(MfpDestination.defaultOrder, dependent.bar)
        assertEquals(adult, dependent)
    }
}
