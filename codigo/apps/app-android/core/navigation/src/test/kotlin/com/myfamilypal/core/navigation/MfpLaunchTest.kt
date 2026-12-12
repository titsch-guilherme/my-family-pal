package com.myfamilypal.core.navigation

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

/** Abertura do app depois da splash (RF-IDF-AUTH-001) e sessão entre aberturas (RF-IDF-AUTH-006). */
class MfpLaunchTest {
    @Test
    fun `(RF-IDF-AUTH-001) C02 fim da splash sem sessão mostra a introdução`() {
        assertEquals(MfpRoute.Intro, MfpLaunch.start(signedIn = false))
    }

    @Test
    fun `(RF-IDF-AUTH-001, RF-IDF-AUTH-006) C03-C01 com sessão válida vai ao destino da conta sem a introdução`() {
        assertEquals(MfpRoute.AccountStart, MfpLaunch.start(signedIn = true))
    }

    @Test
    fun `(RF-IDF-AUTH-006) C02 sessão expirada ou revogada volta à introdução e, após novo login, ao destino da conta`() {
        assertEquals(MfpRoute.Intro, MfpLaunch.afterSessionChange(signedIn = false, top = MfpRoute.Home))
        assertNull(MfpLaunch.afterSessionChange(signedIn = false, top = MfpRoute.Intro))
        assertNull(MfpLaunch.afterSessionChange(signedIn = false, top = MfpRoute.Invite("t")))
        assertNull(MfpLaunch.afterSessionChange(signedIn = true, top = MfpRoute.Home))
        assertEquals(MfpRoute.AccountStart, MfpLaunch.start(signedIn = true))
    }

    @Test
    fun `(RF-IDF-CONVITE-009) aberto por um link de convite começa na tela do convite`() {
        assertEquals(MfpRoute.Invite("t"), MfpLaunch.start(signedIn = false, deepLink = MfpRoute.Invite("t")))
        assertEquals(MfpRoute.Invite("t"), MfpLaunch.start(signedIn = true, deepLink = MfpRoute.Invite("t")))
    }
}
