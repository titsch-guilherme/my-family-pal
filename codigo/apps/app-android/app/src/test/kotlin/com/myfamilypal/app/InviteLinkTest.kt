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
 * Link de convite `{domínio do ambiente}/invite/{token}` como App Link verificado (RF-IDF-CONVITE-004, ADR-0023):
 * o filtro do manifesto, o host de cada flavor e a rota que o app abre.
 */
class InviteLinkTest {
    private val root = File(System.getProperty("user.dir"))
    private val manifest = File(root, "src/main/AndroidManifest.xml").readText()
    private val gradle = File(root, "build.gradle.kts").readText()

    /** O `<intent-filter>` que trata `/invite/`. */
    private val inviteFilter = Regex("""<intent-filter[^>]*>(?:(?!</intent-filter>).)*?/invite/(?:(?!</intent-filter>).)*?</intent-filter>""", RegexOption.DOT_MATCHES_ALL)
        .findAll(manifest).map { it.value }.toList()

    /** `inviteHost` de cada flavor, na ordem em que aparecem (dev, prod). */
    private fun hostOf(flavor: String): String {
        val block = Regex("""create\("$flavor"\)\s*\{(.*?)\n        \}""", RegexOption.DOT_MATCHES_ALL).find(gradle)!!.groupValues[1]
        return Regex("""manifestPlaceholders\["inviteHost"] = "([^"]+)"""").find(block)!!.groupValues[1]
    }

    @Test
    fun `(RF-IDF-CONVITE-004) C01 com o app instalado, o link abre direto na tela de aceite`() {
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
    fun `(RF-IDF-CONVITE-004) C03 aberto com o convite recuperado vai à tela de aceite, sem ele à introdução`() {
        // Quando a plataforma entrega o link (App Link) na primeira abertura, o app abre o aceite em vez da introdução.
        assertEquals(MfpRoute.Invite("abc12345"), MfpLaunch.start(signedIn = false, deepLink = MfpDeepLinks.parse("https://my-family-pal.com/invite/abc12345")))
        // Sem o link, a introdução (que orienta a abrir o link recebido de novo).
        assertEquals(MfpRoute.Intro, MfpLaunch.start(signedIn = false, deepLink = null))
        // Voltar do login sem deep link não apaga o convite pendente.
        assertTrue(File(root, "src/main/kotlin/com/myfamilypal/app/MainActivity.kt").readText().contains("parseDeepLink(intent)?.let { pendingDeepLink = it }"))
    }

    @Test
    fun `(RF-IDF-CONVITE-004) C04 o link de cada ambiente abre o app do mesmo ambiente`() {
        assertEquals("my-family-pal.com", hostOf("prod"))
        assertEquals("dev.my-family-pal.com", hostOf("dev"))
        assertEquals(MfpRoute.Invite("tok12345"), MfpDeepLinks.parse("https://my-family-pal.com/invite/tok12345"))
        assertEquals(MfpRoute.Invite("tok12345"), MfpDeepLinks.parse("https://dev.my-family-pal.com/invite/tok12345"))
        // O app de cada ambiente fala com a API do mesmo domínio, onde o convite foi criado.
        assertTrue(gradle.contains("""buildConfigField("String", "API_BASE_URL", "\"https://my-family-pal.com\"")"""))
        assertTrue(gradle.contains("""?: "https://dev.my-family-pal.com""""))
    }

    @Test
    fun `(RF-IDF-CONVITE-004) C05 o app de um ambiente não abre o link de outro ambiente`() {
        // Um único host por flavor: o app de produção não declara dev.my-family-pal.com, e vice-versa.
        assertNotEquals(hostOf("dev"), hostOf("prod"))
        assertEquals(1, Regex("""android:host=""").findAll(inviteFilter.single()).count())
        assertTrue(!manifest.contains("android:host=\"dev.my-family-pal.com\"") && !manifest.contains("android:host=\"my-family-pal.com\""))
        // Ids de aplicativo distintos: os dois podem estar instalados, cada um com o próprio link verificado.
        assertTrue(gradle.contains("applicationIdSuffix = \".dev\""))
    }
}
