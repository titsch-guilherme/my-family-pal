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

/** RF-APP-NAV-001, -003, -005, -007, -009, -010 (00-compartilhado, navegacao-principal) in the Android stack logic. */
class MfpNavStateTest {
    private fun app() = MfpNavState(MfpRoute.AccountStart).apply { reset(MfpRoute.Home) }

    @Test
    fun `RF-APP-NAV-001 C01 ordem padrao`() {
        assertEquals(listOf(Home, Nutrition, Health, Assistant, Family), MfpDestination.defaultOrder)
        assertEquals(MfpDestination.defaultOrder, MfpDestination.normalize(null))
    }

    @Test
    fun `RF-APP-NAV-010 C01 reorder C02 Home fixed C03 More above five C04 five or fewer C06 drawer shows all`() {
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
        // The other stacks stay below in the NavDisplay (screen state preserved), without repeating a key.
        assertEquals(nav.backStack.size, nav.backStack.toSet().size)
        assertTrue(MfpRoute.Assistant in nav.backStack)
    }

    @Test
    fun `RF-APP-NAV-003 C03 and C04 tapping the current destination goes back to the root and at the root scrolls to the top`() {
        val nav = app()
        nav.select(Family)
        nav.navigate(MfpRoute.FamilyMember("m1"))
        nav.select(Family)
        assertEquals(MfpRoute.Family, nav.top)
        assertEquals(0, nav.reselections)
        nav.select(Family)
        assertEquals(1, nav.reselections)
    }

    // cr01 CMP-008: each destination counts its own taps, so a root screen never scrolls for a tap on another one.
    @Test
    fun `RF-APP-NAV-003 C04 the scroll-to-top count is per destination`() {
        val nav = app()
        nav.select(Family)
        nav.select(Family)
        nav.select(Family)
        assertEquals(2, nav.reselectionsOf(Family))
        nav.select(Health)
        assertEquals(0, nav.reselectionsOf(Health))
        nav.select(Health)
        assertEquals(1, nav.reselectionsOf(Health))
        assertEquals(2, nav.reselectionsOf(Family))
    }

    @Test
    fun `RF-APP-NAV-007 C01 Health sections C06 Android back goes to the previous section C08 on the first section the main back applies`() {
        val nav = app()
        nav.select(Health)
        assertEquals(MfpRoute.Workouts, nav.top)
        nav.navigate(MfpRoute.Goals)
        nav.navigate(MfpRoute.Measurements)
        assertTrue(nav.back())
        assertEquals(MfpRoute.Goals, nav.top)
        assertTrue(nav.back())
        assertEquals(MfpRoute.Workouts, nav.top)
        // On the first section opened the main navigation back applies: goes to Home.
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
    fun `RF-APP-NAV-007 C03 section remembered when coming back to the destination`() {
        val nav = app()
        nav.select(Health)
        nav.navigate(MfpRoute.Measurements)
        nav.select(Home)
        nav.select(Health)
        assertEquals(MfpRoute.Measurements, nav.top)
    }

    @Test
    fun `RF-APP-NAV-009 C05 Android back at the root goes to Home and on Home closes the app`() {
        val nav = app()
        nav.select(Health)
        assertTrue(nav.back())
        assertEquals(Home, nav.current)
        assertFalse(nav.back())
    }

    @Test
    fun `RF-APP-NAV-005 C01 entry flows stay on top without app navigation`() {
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
    fun `(RN-IDF-AUTH-007) another account under the invite finds no screen of the one before`() {
        val nav = app()
        nav.navigate(MfpRoute.Assistant)
        nav.navigate(MfpRoute.Invite("tok"))
        nav.accountChanged()
        assertEquals(listOf<Any>(MfpRoute.Invite("tok")), nav.backStack)
        assertFalse(nav.back())
    }

    @Test
    fun `(RN-IDF-AUTH-007) another account under the invite finds no entry screen of the one before either`() {
        val nav = app()
        nav.navigate(MfpRoute.AccountPassword)
        nav.navigate(MfpRoute.Invite("first"))
        nav.navigate(MfpRoute.Invite("tok"))
        nav.accountChanged()
        assertEquals(listOf<Any>(MfpRoute.Invite("tok")), nav.backStack)
        assertFalse(nav.back())
    }

    @Test
    fun `(RN-IDF-AUTH-007) another account over the app starts as a sign-in does`() {
        val nav = app()
        nav.navigate(MfpRoute.Assistant)
        nav.accountChanged()
        assertEquals(listOf<Any>(MfpRoute.AccountStart), nav.backStack)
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
        // The navigation does not receive the member role: the order comes only from the saved preference (or the default).
        val adult = MfpDestination.arrange(MfpDestination.normalize(null))
        val dependent = MfpDestination.arrange(MfpDestination.normalize(null))
        assertEquals(MfpDestination.defaultOrder, dependent.bar)
        assertEquals(adult, dependent)
    }

    @Test
    fun `(RF-IDF-SENHA-003) C07 from the invite to the entry screen, and back to the same invite once signed in`() {
        val signIn = MfpRoute.InviteSignIn("tok", "Guilherme")
        val nav = MfpNavState(MfpRoute.Invite("tok"))
        nav.navigate(signIn)
        assertTrue(nav.inEntryFlow)
        assertTrue(nav.back())
        assertEquals(MfpRoute.Invite("tok"), nav.top)

        nav.navigate(signIn)
        nav.navigate(MfpRoute.PasswordForgot)
        nav.reset(MfpRoute.Intro)
        assertEquals(listOf(MfpRoute.Invite("tok"), signIn), nav.backStack)

        nav.navigate(MfpRoute.PasswordCreateAccount)
        nav.reset(MfpRoute.AccountStart)
        assertEquals(listOf<Any>(MfpRoute.Invite("tok", accepts = true)), nav.backStack)
        // The next sign-in is an ordinary one.
        nav.reset(MfpRoute.Intro)
        assertEquals(MfpRoute.Intro, nav.top)
        nav.reset(MfpRoute.AccountStart)
        assertEquals(MfpRoute.AccountStart, nav.top)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-015) C01 Continuar não deixa duas execuções do mesmo treino na pilha`() {
        val nav = app()
        nav.navigate(MfpRoute.Workouts)
        nav.navigate(MfpRoute.WorkoutSession(workoutId = "w-1", memberId = "m-1"))
        nav.navigate(MfpRoute.WorkoutSummary("s-1"))
        nav.select(Family)
        nav.navigate(MfpRoute.WorkoutSession(memberId = "m-1"))
        assertEquals(listOf<Any>(MfpRoute.Workouts, MfpRoute.WorkoutSession(memberId = "m-1")), nav.stackOf(Health))
    }

    @Test
    fun `(RF-SAU-EXECUCAO-015) C01 Voltar ao treino do Início não deixa duas execuções do mesmo treino na pilha`() {
        val nav = app()
        nav.navigate(MfpRoute.Workouts)
        nav.navigate(MfpRoute.WorkoutSession(workoutId = "w-1", memberId = "m-1"))
        nav.select(Home)
        nav.navigate(MfpRoute.WorkoutSession(workoutId = "w-1"))
        assertEquals(listOf<Any>(MfpRoute.Workouts, MfpRoute.WorkoutSession(workoutId = "w-1")), nav.stackOf(Health))
    }
}
