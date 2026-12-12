package com.myfamilypal.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

/** Splash padrão do sistema, sem tela de abertura própria (RF-IDF-AUTH-001). */
class SplashTest {
    private val main = File(System.getProperty("user.dir"), "src/main")

    @Test
    fun `(RF-IDF-AUTH-001) C01 a splash é a padrão do sistema, com o ícone do app e sem tela de abertura própria`() {
        val manifest = File(main, "AndroidManifest.xml").readText()
        assertTrue("a Activity abre com o tema da SplashScreen API", manifest.contains("@style/Theme.MyFamilyPal.Splash"))
        val themes = File(main, "res/values/themes.xml").readText()
        val splash = Regex("""<style name="Theme\.MyFamilyPal\.Splash" parent="([^"]+)">(.*?)</style>""", RegexOption.DOT_MATCHES_ALL).find(themes)!!
        assertEquals("Theme.SplashScreen", splash.groupValues[1])
        assertTrue(splash.groupValues[2].contains("windowSplashScreenAnimatedIcon\">@drawable/ic_launcher_foreground"))
        // Nenhuma Activity ou layout de abertura desenhado pelo app.
        assertFalse(manifest.contains("SplashActivity"))
        assertFalse(File(main, "res/layout").listFiles().orEmpty().any { it.name.contains("splash") })
    }
}
