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
        assertTrue(splash.groupValues[2].contains("windowSplashScreenAnimatedIcon\">@drawable/ic_splash"))
        // No opening Activity or layout drawn by the app.
        assertFalse(manifest.contains("SplashActivity"))
        assertFalse(File(main, "res/layout").listFiles().orEmpty().any { it.name.contains("splash") })
    }

    @Test
    fun `(ADR-0080) the launcher icon has the four blocks on cream, inside the safe area, and a one colour layer`() {
        val icon = File(main, "res/mipmap-anydpi-v26/ic_launcher.xml").readText()
        assertTrue(icon.contains("<monochrome android:drawable=\"@drawable/ic_launcher_monochrome\""))
        assertTrue(File(main, "res/values/colors.xml").readText().contains("\"ic_launcher_background\">#F8F5EE<"))
        assertEquals(listOf("#4A5539", "#C58680", "#437158", "#8D6D52"), colors("ic_launcher_foreground"))
        assertEquals(List(4) { "#FF000000" }, colors("ic_launcher_monochrome"))
        // The symbol fills 36 of its 48 units; its farthest corner must stay within 33 dp of the centre of the icon.
        val scale = Regex("scaleX=\"([0-9.]+)\"").find(File(main, "res/drawable/ic_launcher_foreground.xml").readText())!!.groupValues[1].toDouble()
        assertTrue(scale * ((18 - 4.5) * Math.sqrt(2.0) + 4.5) <= 33)
    }

    private fun colors(name: String, folder: String = "drawable") =
        Regex("fillColor=\"([^\"]+)\"").findAll(File(main, "res/$folder/$name.xml").readText()).map { it.groupValues[1] }.toList()

    @Test
    fun `(ADR-0080) in the dark theme the launcher icon has the dark colours on the dark background`() {
        assertTrue(File(main, "res/values-night/colors.xml").readText().contains("\"ic_launcher_background\">#1F241A<"))
        assertEquals(listOf("#8B966C", "#D9A39B", "#7FA78F", "#C0A084"), colors("ic_launcher_foreground", "drawable-night"))
    }

    @Test
    fun `(ADR-0080) the dark splash keeps the same icon, on a cream disc`() {
        val splash = File(main, "res/values-night/themes.xml").readText()
        assertTrue(splash.contains("windowSplashScreenIconBackgroundColor\">@color/splash_disc"))
        assertEquals("the light symbol in both themes", listOf("#4A5539", "#C58680", "#437158", "#8D6D52"), colors("ic_splash"))
        assertFalse(File(main, "res/drawable-night/ic_splash.xml").exists())
        assertTrue(splash.contains("windowSplashScreenAnimatedIcon\">@drawable/ic_splash"))
    }
}
