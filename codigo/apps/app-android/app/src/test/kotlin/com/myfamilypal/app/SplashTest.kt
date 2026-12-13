package com.myfamilypal.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

/** Default system splash, without a custom opening screen (RF-IDF-AUTH-001). */
class SplashTest {
    private val main = File(System.getProperty("user.dir"), "src/main")

    @Test
    fun `(RF-IDF-AUTH-001) C01 the splash is the system default, with the app icon and no custom opening screen`() {
        val manifest = File(main, "AndroidManifest.xml").readText()
        assertTrue("the Activity opens with the SplashScreen API theme", manifest.contains("@style/Theme.MyFamilyPal.Splash"))
        val themes = File(main, "res/values/themes.xml").readText()
        val splash = Regex("""<style name="Theme\.MyFamilyPal\.Splash" parent="([^"]+)">(.*?)</style>""", RegexOption.DOT_MATCHES_ALL).find(themes)!!
        assertEquals("Theme.SplashScreen", splash.groupValues[1])
        assertTrue(splash.groupValues[2].contains("windowSplashScreenAnimatedIcon\">@drawable/ic_launcher_foreground"))
        // No opening Activity or layout drawn by the app.
        assertFalse(manifest.contains("SplashActivity"))
        assertFalse(File(main, "res/layout").listFiles().orEmpty().any { it.name.contains("splash") })
    }
}
