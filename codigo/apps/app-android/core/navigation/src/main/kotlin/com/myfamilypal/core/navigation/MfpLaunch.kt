package com.myfamilypal.core.navigation

/**
 * Where the app opens and where it returns when the session changes (RF-IDF-AUTH-001, RF-IDF-AUTH-006). The splash is the system's
 * (`Theme.MyFamilyPal.Splash` theme); after it:
 * - without a session, the intro;
 * - with a session, "AccountStart", which decides terms, create family or Home (RF-IDF-AUTH-005);
 * - opened from an invite link, the invite screen, which handles login, terms and destination (RF-IDF-CONVITE-009).
 */
object MfpLaunch {
    fun start(signedIn: Boolean, deepLink: MfpRoute? = null): MfpRoute =
        deepLink as? MfpRoute.Invite ?: if (signedIn) MfpRoute.AccountStart else MfpRoute.Intro

    /** Session ended (sign out, delete account, expired or revoked session): back to the intro, except on the invite screen. */
    fun afterSessionChange(signedIn: Boolean, top: Any?): MfpRoute? =
        if (!signedIn && top !is MfpRoute.Invite && top != MfpRoute.Intro) MfpRoute.Intro else null
}
