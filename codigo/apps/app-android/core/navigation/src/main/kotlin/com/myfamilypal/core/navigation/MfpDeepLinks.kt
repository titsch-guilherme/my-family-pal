package com.myfamilypal.core.navigation

/**
 * HTTPS deep links (App Links, ADR-0023). Pure parser (no `android.net.Uri`) to be testable on the JVM.
 * Supported: `https://<host>/invite/{token}` with host `my-family-pal.com` or `dev.my-family-pal.com`.
 */
object MfpDeepLinks {
    private val hosts = setOf("my-family-pal.com", "dev.my-family-pal.com")
    private val tokenFormat = Regex("^[A-Za-z0-9_-]{8,128}$")

    fun parse(url: String?): MfpRoute? {
        if (url == null) return null
        val match = Regex("^https://([^/?#]+)(/[^?#]*)?").find(url) ?: return null
        val host = match.groupValues[1].lowercase()
        if (host !in hosts) return null
        val segments = match.groupValues[2].split('/').filter { it.isNotEmpty() }
        if (segments.size == 2 && segments[0] == "invite" && tokenFormat.matches(segments[1])) {
            return MfpRoute.Invite(segments[1])
        }
        return null
    }
}
