package com.myfamilypal.core.navigation

import com.myfamilypal.core.navigation.MfpDestination.Assistant
import com.myfamilypal.core.navigation.MfpDestination.Family
import com.myfamilypal.core.navigation.MfpDestination.Health
import com.myfamilypal.core.navigation.MfpDestination.Home
import com.myfamilypal.core.navigation.MfpDestination.Nutrition
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** Regras da navegação principal no Android que o `:app` aplica (RF-APP-NAV-001, -002, -003, -005, -007, -009, -010). */
class MfpNavigationRulesTest {
    private fun app() = MfpNavState(MfpRoute.AccountStart).apply { reset(MfpRoute.Home) }

    @Test
    fun `RF-APP-NAV-001 C02 mesma ordem em todas as formas`() {
        val arranged = MfpDestination.arrange(MfpDestination.normalize(null))
        // Barra e rail usam `bar`; a gaveta usa `drawer`: com cinco destinos, a mesma lista na mesma ordem.
        assertEquals(arranged.bar, arranged.drawer)
        assertEquals(listOf(Home, Nutrition, Health, Assistant, Family), arranged.drawer)
    }

    @Test
    fun `RF-APP-NAV-001 C03 modulo que ainda nao existe nao aparece`() {
        assertEquals(MfpDestination.defaultOrder, MfpDestination.normalize(listOf("Home", "Calendar", "Shopping")))
        assertFalse(MfpDestination.entries.any { it.name == "Calendar" })
    }

    @Test
    fun `RF-APP-NAV-001 C04 modulo novo entra no fim da ordem salva`() {
        // Ordem salva antes de Família existir: Família entra depois dos outros.
        assertEquals(listOf(Home, Assistant, Nutrition, Health, Family), MfpDestination.normalize(listOf("Home", "Assistant", "Nutrition", "Health")))
    }

    @Test
    fun `RF-APP-NAV-002 C05 mudar a largura nao perde o lugar`() {
        val nav = app()
        nav.select(Family)
        nav.navigate(MfpRoute.FamilyMember("m-lia"))
        // A forma (barra, rail, gaveta) só muda o desenho; o estado sobrevive à recriação (dobrar, girar).
        val saved = with(MfpNavState.Saver) { androidx.compose.runtime.saveable.SaverScope { true }.save(nav) }!!
        val restored = MfpNavState.Saver.restore(saved)!!
        assertEquals(Family, restored.current)
        assertEquals(MfpRoute.FamilyMember("m-lia"), restored.top)
    }

    @Test
    fun `RF-APP-NAV-003 C02 rascunho nao se perde ao trocar de destino`() {
        val nav = app()
        nav.select(Assistant)
        nav.select(Family)
        // A entrada do Assistente continua no NavDisplay (por baixo), com o estado salvo dela (o texto do campo).
        assertTrue(MfpRoute.Assistant in nav.backStack)
        nav.select(Assistant)
        assertEquals(MfpRoute.Assistant, nav.top)
    }

    @Test
    fun `RF-APP-NAV-005 C02 telas raiz com navegacao C03 tela interna no celular sem a barra`() {
        val nav = app()
        nav.select(Family)
        assertTrue(nav.showsTabBar(imeVisible = false))
        nav.navigate(MfpRoute.FamilyAdd)
        assertFalse(nav.showsTabBar(imeVisible = false))
    }

    @Test
    fun `RF-APP-NAV-005 C04 tela interna em tela larga mantem rail e gaveta`() {
        val nav = app()
        nav.select(Family)
        nav.navigate(MfpRoute.FamilyMember("m-lia"))
        // `visible` (rail e gaveta) depende só de não estar num fluxo de entrada; `showTabBar` vale só para a barra.
        assertFalse(nav.inEntryFlow)
        assertFalse(nav.showsTabBar(imeVisible = false))
    }

    @Test
    fun `RF-APP-NAV-005 C05 teclado aberto esconde a barra`() {
        val nav = app()
        assertTrue(nav.showsTabBar(imeVisible = false))
        assertFalse(nav.showsTabBar(imeVisible = true))
    }

    @Test
    fun `RF-APP-NAV-007 C04 secoes na gaveta abrem o destino na secao C05 secoes de Alimentacao`() {
        val nav = app()
        nav.select(Nutrition)
        assertEquals(listOf(MfpRoute.Menu, MfpRoute.Recipes, MfpRoute.Foods), Nutrition.sections)
        assertEquals(MfpRoute.Menu, nav.top)
        nav.select(Home)
        nav.navigate(MfpRoute.Goals) // toque na seção Objetivos, abaixo de Saúde na gaveta
        assertEquals(Health, nav.current)
        assertEquals(MfpRoute.Goals, nav.top)
    }

    @Test
    fun `RF-APP-NAV-009 C04 voltar do Android numa tela interna volta dentro do destino`() {
        val nav = app()
        nav.select(Family)
        nav.navigate(MfpRoute.FamilyMember("m-lia"))
        assertTrue(nav.back())
        assertEquals(Family, nav.current)
        assertEquals(MfpRoute.Family, nav.top)
    }

    @Test
    fun `RF-APP-NAV-010 C05 destino atual dentro de Mais marca Mais`() {
        val seven = listOf("Home", "Nutrition", "Health", "Assistant", "Family", "Calendar", "Shopping")
        assertNull(MfpDestination.barCurrent("Calendar", seven))
        assertEquals("Health", MfpDestination.barCurrent("Health", seven))
    }

    @Test
    fun `RF-APP-NAV-010 C07 restaurar a ordem padrao`() {
        // "Restaurar padrão" salva `null`; a ordem lida volta à padrão.
        assertEquals(MfpDestination.defaultOrder, MfpDestination.normalize(null))
    }

    @Test
    fun `RF-APP-NAV-010 C08 a ordem e de cada membro`() = kotlinx.coroutines.runBlocking {
        val store = object : NavigationOrderStore {
            override val order = kotlinx.coroutines.flow.MutableStateFlow<List<String>?>(null)
            override suspend fun save(order: List<String>?) { this.order.value = order }
        }
        store.save(listOf("Home", "Assistant", "Nutrition", "Health", "Family")) // Guilherme
        store.onSessionChange(signedIn = false) // ele sai; a Jessica entra no mesmo aparelho
        assertEquals(MfpDestination.defaultOrder, MfpDestination.normalize(store.order.value))
    }
}
