package com.myfamilypal.feature.family

import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.config.LegalPage
import com.myfamilypal.feature.family.adapters.outbound.AboutLibrariesLicenseSource
import com.myfamilypal.feature.family.domain.AboutRules
import com.myfamilypal.feature.family.domain.DataSource
import com.myfamilypal.feature.family.domain.FaqTopic
import com.myfamilypal.feature.family.domain.LicenseEntry
import org.junit.Test
import java.io.File
import java.net.URI
import java.util.Locale
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertNotEquals
import kotlin.test.assertTrue

/**
 * About the app (RF-IDF-SOBRE-002 to -006), unit layer: rules, links, texts and the license list, on the plain JVM.
 * No screen is drawn here; the screen is in AboutTest (mocked layer, Robolectric Compose) and in the captures.
 */
class AboutRulesTest {
    private val dev = AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "0.1.0", debug = true, buildNumber = "42")
    private val prod = dev.copy(environment = Environment.Prod, baseUrl = "https://my-family-pal.com", debug = false)

    /** `about_*` resources of one language, by name (strings and string arrays). */
    private fun aboutTexts(folder: String): Map<String, String> {
        val xml = File("src/main/res/$folder/strings.xml").readText()
        return Regex("""<(string|string-array) name="(about_[a-z_]+)"[^>]*>([\s\S]*?)</\1>""").findAll(xml)
            .associate { it.groupValues[2] to it.groupValues[3].trim() }
    }

    @Test fun `(RF-IDF-SOBRE-002) C03 Idioma - every about text exists in en-US and pt-BR, none empty`() {
        val en = aboutTexts("values")
        val pt = aboutTexts("values-pt")
        assertTrue(en.size > 20)
        assertEquals(en.keys, pt.keys)
        (en + pt.mapKeys { "pt:${it.key}" }).forEach { (key, value) -> assertTrue(value.isNotBlank(), key) }
        assertNotEquals(en["about_title"], pt["about_title"])
    }

    @Test fun `(RF-IDF-SOBRE-003) C03 Abrir a Política de Privacidade no idioma primário - en-US has no prefix`() {
        assertEquals("https://dev.my-family-pal.com/privacy/", dev.legalUrl(LegalPage.Privacy, locale = Locale.US))
        assertEquals("https://dev.my-family-pal.com/pt-br/privacy/", dev.legalUrl(LegalPage.Privacy, locale = Locale.forLanguageTag("pt-BR")))
    }

    @Test fun `(RF-IDF-SOBRE-003) C04 Mesmo ambiente - the links use the origin of the installed environment, never another`() {
        for (page in listOf(LegalPage.Terms, LegalPage.Privacy)) {
            for (locale in listOf(Locale.US, Locale.forLanguageTag("pt-BR"))) {
                assertEquals("dev.my-family-pal.com", URI(dev.legalUrl(page, locale = locale)).host)
                assertEquals("my-family-pal.com", URI(prod.legalUrl(page, locale = locale)).host)
            }
        }
    }

    @Test fun `(RF-IDF-SOBRE-004) C04 Lista fiel ao que foi instalado - the list is the build lists plus the bundled assets`() {
        // The JSON of the AboutLibraries plugin is parsed with org.json, which the plain JVM only has as a stub; that
        // part runs in AboutTest (Robolectric). Here: the bundled assets file, the versioned texts and the merge.
        val files = mapOf(
            AboutLibrariesLicenseSource.BUNDLED_ASSETS to """{"assets":[{"name":"Lucide","version":"0.468.0","spdx":"ISC","textFile":"ISC-Lucide.txt"},""" +
                """{"name":"DM Sans","version":"4.004","spdx":"OFL-1.1","textFile":"OFL-DM-Sans.txt"}]}""",
            "licenses/ISC-Lucide.txt" to "ISC License",
            "licenses/OFL-DM-Sans.txt" to "SIL Open Font License",
            "${AboutLibrariesLicenseSource.SPDX_TEXTS}/Apache-2.0.txt" to "Apache License Version 2.0",
        )
        val assets = AboutLibrariesLicenseSource.bundledAssets(files::get)
        assertEquals(listOf("Lucide 0.468.0 ISC", "DM Sans 4.004 OFL-1.1"), assets.map { "${it.name} ${it.version} ${it.spdx}" })
        assertEquals("Copyright (c) JetBrains\n\nApache License Version 2.0", AboutLibrariesLicenseSource.licenseText("Apache-2.0", "JetBrains", files::get))
        val gradle = listOf(
            LicenseEntry("Ktor", "3.6.2", "Apache-2.0", "text"),
            LicenseEntry("androidx.core", "1.17.0", "Apache-2.0", "text"),
        )
        // One entry per name and version, alphabetical without case: whatever the build includes, nothing by hand.
        assertEquals(
            listOf("androidx.core", "DM Sans", "Ktor", "Lucide"),
            AboutRules.merge(gradle, assets, gradle.take(1)).map { it.name },
        )
        // A bundled asset without its text fails instead of showing an empty license.
        assertFailsWith<IllegalStateException> { AboutLibrariesLicenseSource.bundledAssets((files - "licenses/ISC-Lucide.txt")::get) }
    }

    @Test fun `(RF-IDF-SOBRE-005) C05 Nova fonte de dados - every source has its name and text in both languages and https links`() {
        val en = aboutTexts("values")
        val pt = aboutTexts("values-pt")
        val keys = mapOf(DataSource.OpenFoodFacts to "off", DataSource.Usda to "usda")
        assertEquals(DataSource.entries.toSet(), keys.keys)
        for (source in DataSource.entries) {
            for (texts in listOf(en, pt)) {
                assertTrue(texts["about_${keys[source]}_name"].orEmpty().isNotBlank(), source.name)
                assertTrue(texts["about_${keys[source]}_body"].orEmpty().isNotBlank(), source.name)
            }
            assertEquals("https", URI(source.source).scheme)
            assertEquals("https", URI(source.license).scheme)
        }
    }

    @Test fun `(RF-IDF-SOBRE-006) C03 Só o que existe na versão - a topic about a module shows only when the module is available`() {
        assertEquals(listOf(FaqTopic.Family, FaqTopic.Account), AboutRules.visibleTopics(emptySet()))
        assertEquals(listOf(FaqTopic.Family, FaqTopic.Health, FaqTopic.Account), AboutRules.visibleTopics(setOf("Health", "Family")))
        assertEquals(FaqTopic.entries, AboutRules.visibleTopics(setOf("Nutrition", "Health", "Assistant")))
    }
}
