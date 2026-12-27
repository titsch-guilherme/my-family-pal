package com.myfamilypal.core.navigation

import kotlin.test.assertTrue
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

/** App launch after the splash (RF-IDF-AUTH-001) and session between launches (RF-IDF-AUTH-006). */
class MfpLaunchTest {
    @Test
    fun `(RF-IDF-AUTH-001) C02 end of the splash without a session shows the intro`() {
        assertEquals(MfpRoute.Intro, MfpLaunch.start(signedIn = false))
    }

    @Test
    fun `(RF-IDF-AUTH-001, RF-IDF-AUTH-006) C03-C01 with a valid session goes to the account destination without the intro`() {
        assertEquals(MfpRoute.AccountStart, MfpLaunch.start(signedIn = true))
    }

    @Test
    fun `(RF-IDF-AUTH-006) C02 an expired or revoked session goes back to the intro and, after a new login, to the account destination`() {
        assertEquals(MfpRoute.Intro, MfpLaunch.afterSessionChange(signedIn = false, backStack = listOf(MfpRoute.Home)))
        assertNull(MfpLaunch.afterSessionChange(signedIn = false, backStack = listOf(MfpRoute.Intro)))
        assertNull(MfpLaunch.afterSessionChange(signedIn = false, backStack = listOf(MfpRoute.Invite("t"))))
        assertNull(MfpLaunch.afterSessionChange(signedIn = false, backStack = listOf(MfpRoute.InviteSignIn("t", "Guilherme"))))
        assertNull(MfpLaunch.afterSessionChange(signedIn = true, backStack = listOf(MfpRoute.Home)))
        assertEquals(MfpRoute.AccountStart, MfpLaunch.start(signedIn = true))
    }

    @Test
    fun `(RF-IDF-SENHA-001, RF-IDF-SENHA-004) the screens of a new account and of a new password stay open without a session`() {
        for (route in listOf(MfpRoute.PasswordCreateAccount, MfpRoute.PasswordConfirmEmail, MfpRoute.PasswordForgot, MfpRoute.PasswordNew)) {
            assertNull(MfpLaunch.afterSessionChange(signedIn = false, backStack = listOf(MfpRoute.Intro, route)))
            assertEquals(MfpRoute.AccountBlocked, MfpLaunch.afterSessionChange(signedIn = false, backStack = listOf(MfpRoute.Intro, route), blocked = true))
            assertTrue(MfpRoute.isBare(route), "no app navigation")
        }
    }

    @Test
    fun `(RF-IDF-CONVITE-009) opened from an invite link starts on the invite screen`() {
        assertEquals(MfpRoute.Invite("t"), MfpLaunch.start(signedIn = false, deepLink = MfpRoute.Invite("t")))
        assertEquals(MfpRoute.Invite("t"), MfpLaunch.start(signedIn = true, deepLink = MfpRoute.Invite("t")))
    }

    @Test
    fun `(RF-IDF-AUTH-012) C01 the blocked account takes the place of any screen, also of an invite, and leaves to the intro`() {
        for (top in listOf(MfpRoute.Home, MfpRoute.Invite("t"), MfpRoute.Intro, MfpRoute.Assistant)) {
            assertEquals(MfpRoute.AccountBlocked, MfpLaunch.afterSessionChange(signedIn = false, backStack = listOf(top), blocked = true))
        }
        assertNull(MfpLaunch.afterSessionChange(signedIn = false, backStack = listOf(MfpRoute.AccountBlocked), blocked = true))
        assertEquals(MfpRoute.AccountBlocked, MfpLaunch.start(signedIn = false, deepLink = MfpRoute.Invite("t"), blocked = true))
        assertEquals(MfpRoute.Intro, MfpLaunch.afterSessionChange(signedIn = false, backStack = listOf(MfpRoute.AccountBlocked)))
        assertTrue(MfpRoute.isBare(MfpRoute.AccountBlocked), "no app navigation")
    }

    @Test
    fun `(RF-IDF-SENHA-007) C01 Trocar senha has no app navigation and closes when the session ends`() {
        assertTrue(MfpRoute.isBare(MfpRoute.AccountPassword), "no app navigation")
        assertEquals(MfpRoute.Intro, MfpLaunch.afterSessionChange(signedIn = false, backStack = listOf(MfpRoute.AccountPassword)))
        assertNull(MfpLaunch.afterSessionChange(signedIn = true, backStack = listOf(MfpRoute.AccountPassword)))
    }

    @Test
    fun `(RF-IDF-AUTH-010) C05 Esqueci minha senha over the profile closes when the session ends`() {
        for (route in listOf(MfpRoute.PasswordForgot, MfpRoute.PasswordNew)) {
            val nav = MfpNavState(MfpRoute.Home)
            nav.navigate(MfpRoute.FamilyMember("m1"))
            nav.navigate(MfpRoute.PasswordForgot)
            nav.navigate(route)
            MfpLaunch.afterSessionChange(signedIn = false, backStack = nav.backStack)?.let(nav::reset)
            assertEquals(listOf<Any>(MfpRoute.Intro), nav.backStack)
        }
    }
}
