package com.myfamilypal.app

import com.myfamilypal.core.navigation.MfpDeepLinks
import com.myfamilypal.core.navigation.MfpLaunch
import com.myfamilypal.core.navigation.MfpRoute
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

/**
 * Invite link `{environment domain}/invite/{token}` as a verified App Link (RF-IDF-CONVITE-004, ADR-0023):
 * the manifest filter, the host of each flavor and the route the app opens.
 */
class InviteLinkTest {
    private val root = File(System.getProperty("user.dir"))
    private val manifest = File(root, "src/main/AndroidManifest.xml").readText()
    private val gradle = File(root, "build.gradle.kts").readText()

    /** The `<intent-filter>` that handles `/invite/`. */
    private val inviteFilter = Regex("""<intent-filter[^>]*>(?:(?!</intent-filter>).)*?/invite/(?:(?!</intent-filter>).)*?</intent-filter>""", RegexOption.DOT_MATCHES_ALL)
        .findAll(manifest).map { it.value }.toList()

    /** `inviteHost` of each flavor, in the order they appear (dev, prod). */
    private fun hostOf(flavor: String): String {
        val block = Regex("""create\("$flavor"\)\s*\{(.*?)\n        \}""", RegexOption.DOT_MATCHES_ALL).find(gradle)!!.groupValues[1]
        return Regex("""manifestPlaceholders\["inviteHost"] = "([^"]+)"""").find(block)!!.groupValues[1]
    }

    @Test
    fun `(RF-IDF-CONVITE-004) C01 with the app installed, the link opens straight on the acceptance screen`() {
        assertEquals(1, inviteFilter.size)
        val filter = inviteFilter.single()
        assertTrue(filter.contains("android:autoVerify=\"true\""))
        assertTrue(filter.contains("android.intent.action.VIEW"))
        assertTrue(filter.contains("android.intent.category.BROWSABLE"))
        assertTrue(filter.contains("android:scheme=\"https\""))
        assertTrue(filter.contains("android:host=\"\${inviteHost}\""))
        assertTrue(filter.contains("android:pathPrefix=\"/invite/\""))
        val route = MfpDeepLinks.parse("https://my-family-pal.com/invite/abc12345")
        assertEquals(MfpRoute.Invite("abc12345"), route)
        assertEquals(MfpRoute.Invite("abc12345"), MfpLaunch.start(signedIn = false, deepLink = route))
        assertEquals(MfpRoute.Invite("abc12345"), MfpLaunch.start(signedIn = true, deepLink = route))
    }

    @Test
    fun `(RF-IDF-CONVITE-004) C03 opened with the recovered invite goes to the acceptance screen, without it to the intro`() {
        // When the platform delivers the link (App Link) on the first launch, the app opens the acceptance instead of the intro.
        assertEquals(MfpRoute.Invite("abc12345"), MfpLaunch.start(signedIn = false, deepLink = MfpDeepLinks.parse("https://my-family-pal.com/invite/abc12345")))
        // Without the link, the intro (which guides to open the received link again).
        assertEquals(MfpRoute.Intro, MfpLaunch.start(signedIn = false, deepLink = null))
        // Returning from login without a deep link does not clear the pending invite.
        assertTrue(File(root, "src/main/kotlin/com/myfamilypal/app/MainActivity.kt").readText().contains("parseDeepLink(intent)?.let { pendingDeepLink = it }"))
    }

    @Test
    fun `(RF-IDF-CONVITE-004) C04 the link of each environment opens the app of the same environment`() {
        assertEquals("my-family-pal.com", hostOf("prod"))
        assertEquals("dev.my-family-pal.com", hostOf("dev"))
        assertEquals(MfpRoute.Invite("tok12345"), MfpDeepLinks.parse("https://my-family-pal.com/invite/tok12345"))
        assertEquals(MfpRoute.Invite("tok12345"), MfpDeepLinks.parse("https://dev.my-family-pal.com/invite/tok12345"))
        // The app of each environment talks to the API of the same domain, where the invite was created.
        assertTrue(gradle.contains("""buildConfigField("String", "API_BASE_URL", "\"https://my-family-pal.com\"")"""))
        assertTrue(gradle.contains("""?: "https://dev.my-family-pal.com""""))
    }

    @Test
    fun `(RF-IDF-CONVITE-004) C05 the app of one environment does not open the link of another environment`() {
        // A single host per flavor: the production app does not declare dev.my-family-pal.com, and vice versa.
        assertNotEquals(hostOf("dev"), hostOf("prod"))
        assertEquals(1, Regex("""android:host=""").findAll(inviteFilter.single()).count())
        assertTrue(!manifest.contains("android:host=\"dev.my-family-pal.com\"") && !manifest.contains("android:host=\"my-family-pal.com\""))
        // Distinct application ids: both can be installed, each with its own verified link.
        assertTrue(gradle.contains("applicationIdSuffix = \".dev\""))
    }

    @Test
    fun `(RF-IDF-CONVITE-004) C01 the link already opened is not opened again when the activity is recreated`() {
        val link = "https://my-family-pal.com/invite/abc12345"
        assertTrue(linkIsNew(link, opened = null))
        assertEquals(false, linkIsNew(link, opened = link))
        assertTrue(linkIsNew("https://my-family-pal.com/invite/other678", opened = link))
        assertEquals(false, linkIsNew(null, opened = null))
    }
}
