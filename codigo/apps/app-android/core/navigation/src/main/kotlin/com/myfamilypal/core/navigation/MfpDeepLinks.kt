package com.myfamilypal.core.navigation

/**
 * HTTPS deep links (App Links, ADR-0023). Pure parser (no `android.net.Uri`) to be testable on the JVM.
 * Supported: `https://<host>/invite/{token}` with host `my-family-pal.com` or `dev.my-family-pal.com`. Any token opens
 * the invite: the Família module says which ones have the format of an invite and shows the others as unavailable
 * (RF-IDF-CONVITE-011).
 */
object MfpDeepLinks {
    private val hosts = setOf("my-family-pal.com", "dev.my-family-pal.com")

    fun parse(url: String?): MfpRoute? {
        if (url == null) return null
        val match = Regex("^https://([^/?#]+)(/[^?#]*)?").find(url) ?: return null
        val host = match.groupValues[1].lowercase()
        if (host !in hosts) return null
        val segments = match.groupValues[2].split('/').filter { it.isNotEmpty() }
        if (segments.size == 2 && segments[0] == "invite") {
            return MfpRoute.Invite(segments[1])
        }
        return null
    }
}
