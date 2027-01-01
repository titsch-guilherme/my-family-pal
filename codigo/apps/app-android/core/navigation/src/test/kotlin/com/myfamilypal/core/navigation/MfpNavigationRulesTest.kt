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

/** Main navigation rules on Android that `:app` applies (RF-APP-NAV-001, -002, -003, -005, -007, -009, -010). */
class MfpNavigationRulesTest {
    private fun app() = MfpNavState(MfpRoute.AccountStart).apply { reset(MfpRoute.Home) }

    @Test
    fun `RF-APP-NAV-001 C02 mesma ordem em todas as formas`() {
        val arranged = MfpDestination.arrange(MfpDestination.normalize(null))
        // Bar and rail use `bar`; the drawer uses `drawer`: with five destinations, the same list in the same order.
        assertEquals(arranged.bar, arranged.drawer)
        assertEquals(listOf(Home, Nutrition, Health, Assistant, Family), arranged.drawer)
    }

    @Test
    fun `RF-APP-NAV-001 C03 a module that does not exist yet does not show`() {
        assertEquals(MfpDestination.defaultOrder, MfpDestination.normalize(listOf("Home", "Calendar", "Shopping")))
        assertFalse(MfpDestination.entries.any { it.name == "Calendar" })
    }

    @Test
    fun `RF-APP-NAV-001 C04 a new module goes at the end of the saved order`() {
        // Order saved before Family existed: Family comes after the others.
        assertEquals(listOf(Home, Assistant, Nutrition, Health, Family), MfpDestination.normalize(listOf("Home", "Assistant", "Nutrition", "Health")))
    }

    @Test
    fun `RF-APP-NAV-002 C05 mudar a largura nao perde o lugar`() {
        val nav = app()
        nav.select(Family)
        nav.navigate(MfpRoute.FamilyMember("m-lia"))
        // The form (bar, rail, drawer) only changes the drawing; the state survives recreation (fold, rotate).
        val saved = with(MfpNavState.Saver) { androidx.compose.runtime.saveable.SaverScope { true }.save(nav) }!!
        val restored = MfpNavState.Saver.restore(saved)!!
        assertEquals(Family, restored.current)
        assertEquals(MfpRoute.FamilyMember("m-lia"), restored.top)
    }

    @Test
    fun `RF-APP-NAV-003 C02 a draft is not lost when switching destination`() {
        val nav = app()
        nav.select(Assistant)
        nav.select(Family)
        // The Assistant entry stays in the NavDisplay (below), with its saved state (the field text).
        assertTrue(MfpRoute.Assistant in nav.backStack)
        nav.select(Assistant)
        assertEquals(MfpRoute.Assistant, nav.top)
    }

    @Test
    fun `RF-APP-NAV-005 C02 root screens with navigation C03 inner screen on the phone without the bar`() {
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
        // `visible` (rail and drawer) depends only on not being in an entry flow; `showTabBar` applies only to the bar.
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
    fun `RF-APP-NAV-007 C04 sections in the drawer open the destination on the section C05 Food sections`() {
        val nav = app()
        nav.select(Nutrition)
        assertEquals(listOf(MfpRoute.Diary(), MfpRoute.Menu, MfpRoute.Recipes(), MfpRoute.Foods), Nutrition.sections)
        assertEquals(MfpRoute.Diary(), nav.top)
        nav.select(Home)
        nav.navigate(MfpRoute.Goals) // tap on the Goals section, below Health in the drawer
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
        // "Restaurar padrão" saves `null`; the order read goes back to the default.
        assertEquals(MfpDestination.defaultOrder, MfpDestination.normalize(null))
    }

    @Test
    fun `RF-APP-NAV-010 C08 the order belongs to each member`() = kotlinx.coroutines.runBlocking {
        val store = object : NavigationOrderStore {
            override val order = kotlinx.coroutines.flow.MutableStateFlow<List<String>?>(null)
            override suspend fun save(order: List<String>?) { this.order.value = order }
        }
        store.save(listOf("Home", "Assistant", "Nutrition", "Health", "Family")) // Guilherme
        store.onSessionChange(signedIn = false) // he signs out; Jessica signs in on the same device
        assertEquals(MfpDestination.defaultOrder, MfpDestination.normalize(store.order.value))
    }

    @Test
    fun `RF-ALI-CARDAPIO-013 C02 Receitas on a meal group is still the Receitas section`() {
        val nav = app()
        nav.select(Nutrition)
        nav.navigate(MfpRoute.Menu)
        nav.navigate(MfpRoute.Recipes("snacks"))
        assertEquals(MfpRoute.Recipes("snacks"), nav.top)
        assertTrue(MfpDestination.isRoot(nav.top))
        nav.navigate(MfpRoute.Recipes())
        assertEquals(listOf(MfpRoute.Diary(), MfpRoute.Menu, MfpRoute.Recipes()), nav.stackOf(Nutrition))
    }

    @Test
    fun `(RF-INI-PASSOS-004) C04 criar um objetivo pelo Início abre em Saúde, na seção Objetivos`() {
        assertEquals(Health, MfpDestination.of(MfpRoute.GoalCreate))
        assertEquals(MfpRoute.Goals, MfpDestination.sectionOf(MfpRoute.GoalCreate))
        assertTrue(MfpDestination.isRoot(MfpRoute.GoalCreate))
    }

    /** DIV-1628: "Ver diário" opens the diary of whom the food was logged for, on that day, in the place of "Adicionar". */
    @Test
    fun `RF-APP-NAV-007 C05 the diary of another member or day is still the Diario section`() {
        val nav = app()
        val theo = MfpRoute.Diary("m-theo", "2026-12-24")
        nav.select(Nutrition)
        nav.navigate(MfpRoute.DiaryAdd("m-theo", "2026-12-24", "lunch"))
        nav.replace(theo)
        assertTrue(nav.showsTabBar(imeVisible = false))
        assertEquals(listOf<Any>(theo), nav.stackOf(Nutrition))
        // An inner screen hides the bar, and going back brings it again.
        nav.navigate(MfpRoute.MacroTargets("m-theo"))
        assertFalse(nav.showsTabBar(imeVisible = false))
        assertTrue(nav.back())
        assertEquals(theo, nav.top)
        assertTrue(nav.showsTabBar(imeVisible = false))
        // It took the place of the diary that was open: back goes to the Home (RN-APP-NAV-011).
        assertTrue(nav.back())
        assertEquals(Home, nav.current)
        // The Diário tab goes back to the user's own day.
        nav.select(Nutrition)
        nav.navigate(MfpRoute.Diary())
        assertEquals(listOf<Any>(MfpRoute.Diary()), nav.stackOf(Nutrition))
    }

    /** "Revisar" of the assistant opens the menu on the week it made. */
    @Test
    fun `RF-APP-NAV-007 C05 the menu of another week is still the Cardapio section`() {
        val nav = app()
        val next = MfpRoute.MenuWeek("2026-12-14")
        nav.navigate(next)
        assertEquals(Nutrition, nav.current)
        assertEquals(MfpRoute.Menu, MfpDestination.sectionOf(next))
        assertTrue(nav.showsTabBar(imeVisible = false))
        // The Cardápio tab goes back to the week of today, in its place.
        nav.navigate(MfpRoute.Menu)
        assertFalse(next in nav.stackOf(Nutrition))
    }

    @Test
    fun `RF-APP-NAV-009 C04 back after Ver diario from a recipe returns to the recipe`() {
        val nav = app()
        nav.select(Nutrition)
        nav.navigate(MfpRoute.Recipes())
        nav.navigate(MfpRoute.RecipeDetail("r-1"))
        nav.navigate(MfpRoute.DiaryAdd("m-theo", "2026-12-25", "lunch", recipeId = "r-1"))
        nav.replace(MfpRoute.Diary("m-theo"))
        assertEquals(listOf(MfpRoute.Recipes(), MfpRoute.RecipeDetail("r-1"), MfpRoute.Diary("m-theo")), nav.stackOf(Nutrition))
        assertTrue(nav.back())
        assertEquals(MfpRoute.RecipeDetail("r-1"), nav.top)
    }
}
