package com.myfamilypal.core.navigation

/**
 * Where the app opens and where it returns when the session changes (RF-IDF-AUTH-001, RF-IDF-AUTH-006). The splash is the system's
 * (`Theme.MyFamilyPal.Splash` theme); after it:
 * - without a session, the intro;
 * - with a session, "AccountStart", which decides terms, create family or Home (RF-IDF-AUTH-005);
 * - with the account blocked, the blocked screen, over everything else (RF-IDF-AUTH-012);
 * - opened from an invite link, the invite screen, which handles login, terms and destination (RF-IDF-CONVITE-009).
 */
object MfpLaunch {
    fun start(signedIn: Boolean, deepLink: MfpRoute? = null, blocked: Boolean = false): MfpRoute =
        if (blocked) MfpRoute.AccountBlocked else deepLink as? MfpRoute.Invite ?: if (signedIn) MfpRoute.AccountStart else MfpRoute.Intro

    /**
     * Session ended (sign out, delete account, expired or revoked session): back to the intro, except on the invite screen and
     * on those of a new account or password. "Esqueci minha senha" opened over the profile (RF-IDF-AUTH-010 C05) also closes:
     * there is no entry screen below it, only the profile of who is no longer signed in.
     */
    fun afterSessionChange(signedIn: Boolean, backStack: List<Any>, blocked: Boolean = false): MfpRoute? {
        val top = backStack.lastOrNull()
        val fromEntry = backStack.any { it == MfpRoute.Intro || it is MfpRoute.InviteSignIn }
        return when {
            blocked -> MfpRoute.AccountBlocked.takeIf { top != it }
            signedIn || top is MfpRoute.Invite || top is MfpRoute.InviteSignIn || (top in MfpRoute.signedOut && fromEntry) -> null
            else -> MfpRoute.Intro
        }
    }
}
