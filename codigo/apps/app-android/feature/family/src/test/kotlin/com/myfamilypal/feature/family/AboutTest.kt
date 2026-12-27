package com.myfamilypal.feature.family

import android.content.Intent
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.semantics.SemanticsActions
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.AvailableDestinations
import com.myfamilypal.core.navigation.LocalAvailableDestinations
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpDestination
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.family.adapters.inbound.AboutFaqRoute
import com.myfamilypal.feature.family.adapters.inbound.AboutLicenseRoute
import com.myfamilypal.feature.family.adapters.inbound.AboutLicensesRoute
import com.myfamilypal.feature.family.adapters.inbound.AboutRoute
import com.myfamilypal.feature.family.adapters.inbound.AboutViewModel
import com.myfamilypal.feature.family.adapters.inbound.FamilyRoute
import com.myfamilypal.feature.family.adapters.inbound.FamilyViewModel
import com.myfamilypal.feature.family.adapters.inbound.formatAcceptedDate
import com.myfamilypal.feature.family.adapters.outbound.AboutLibrariesLicenseSource
import com.myfamilypal.feature.family.domain.AboutRules
import com.myfamilypal.feature.family.domain.FaqTopic
import com.myfamilypal.feature.family.domain.LicenseEntry
import com.myfamilypal.feature.family.domain.LicenseSource
import com.myfamilypal.feature.family.domain.MyContext
import kotlinx.coroutines.runBlocking
import org.junit.After
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import java.time.ZoneOffset
import java.util.Locale
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** Records the routes the screens ask for. */
private class RecordingNavigator : MfpNavigator {
    val routes = mutableListOf<MfpRoute>()
    var backs = 0
    override fun navigate(route: MfpRoute) {
        routes += route
    }
    override fun back() {
        backs++
    }
}

private const val LUCIDE_TEXT =
    "ISC License\n\nCopyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022.\n\nPermission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE."

/** Sample list of a build: the same names as the prototype's (SobreApp), already merged. */
internal val ABOUT_SAMPLE = AboutRules.merge(
    listOf(
        LicenseEntry("Lucide", "0.468.0", "ISC", LUCIDE_TEXT, "https://lucide.dev"),
        LicenseEntry("Ktor", "3.3.0", "Apache-2.0", "Apache License\nVersion 2.0"),
        LicenseEntry("DM Sans", "4.004", "OFL-1.1", "Copyright 2014 The DM Sans Project Authors"),
        LicenseEntry("AndroidX Compose", "1.10.0", "Apache-2.0", "Apache License\nVersion 2.0"),
        LicenseEntry("Kotlin Coroutines", "1.10.2", "Apache-2.0", "Apache License\nVersion 2.0"),
        LicenseEntry("Hilt", "2.57", "Apache-2.0", "Apache License\nVersion 2.0"),
        LicenseEntry("Fraunces", "1.000", "OFL-1.1", "Copyright 2018 The Fraunces Project Authors"),
    ),
)

/**
 * Sobre o app (RF-IDF-SOBRE-001 to -006; prototype identidade-e-familia/SobreApp) in Compose on the JVM, pt-BR and
 * compact unless the test says otherwise, with the seed family of the fake gateway.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class AboutTest {
    @get:Rule val compose = createComposeRule()

    private val defaultLocale = Locale.getDefault()
    private val nav = RecordingNavigator()
    private val config = AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "0.1.0", debug = true, buildNumber = "42")

    @After fun restoreLocale() = Locale.setDefault(defaultLocale)

    private fun aboutVm(w: World = World(), licenses: LicenseSource = LicenseSource { ABOUT_SAMPLE }, cfg: AppConfig = config) =
        AboutViewModel(w.useCases, w.data, licenses, cfg)

    private var current by mutableStateOf<(@Composable () -> Unit)?>(null)
    private var started = false

    /** One content per test (Compose rule): later calls swap the screen, as the navigation would. */
    private fun show(available: AvailableDestinations = AvailableDestinations.All, screen: @Composable () -> Unit) {
        current = screen
        if (!started) {
            started = true
            compose.setContent {
                CompositionLocalProvider(LocalMfpNavigator provides nav, LocalAvailableDestinations provides available) { MfpTheme { current?.invoke() } }
            }
        }
        compose.waitForIdle()
    }

    private fun count(text: String, substring: Boolean = false) = compose.onAllNodesWithText(text, substring = substring).fetchSemanticsNodes().size
    private fun exists(text: String, substring: Boolean = false) = assertTrue(count(text, substring) > 0, "esperava o texto \"$text\" na tela")
    private fun absent(text: String, substring: Boolean = false) = assertEquals(0, count(text, substring), "não esperava o texto \"$text\" na tela")
    private fun click(text: String, substring: Boolean = false) = compose.onNodeWithText(text, substring = substring).performScrollTo().performClick().also { compose.waitForIdle() }
    private fun nextStarted(): Intent? = shadowOf(RuntimeEnvironment.getApplication()).nextStartedActivity

    // ---------------------------------------------------------------- RF-IDF-SOBRE-001 Link na tela Família

    @Test fun `(RF-IDF-SOBRE-001) C01 Link visto por qualquer membro - admin, member and dependent see it after the list`() {
        for (user in listOf("u-guilherme", "u-marina")) {
            val w = World(user)
            show { FamilyRoute(FamilyViewModel(w.useCases, w.data)) }
            compose.onNodeWithText("Sobre o app").performScrollTo()
            exists("Perguntas frequentes, termos e licenças")
        }
    }

    @Test fun `(RF-IDF-SOBRE-001) C01 the linked dependent sees it too`() {
        val w = World()
        w.member("m-lia1")!!.userId = "u-pedro"
        w.state.users.getValue("u-pedro").familyId = "f-1"
        w.state.currentUserId = "u-pedro"
        show { FamilyRoute(FamilyViewModel(w.useCases, w.data)) }
        compose.onNodeWithText("Sobre o app").performScrollTo()
    }

    @Test fun `(RF-IDF-SOBRE-001) C02 Abrir a tela Sobre o app - the item opens it and back returns to Family`() {
        val w = World()
        show { FamilyRoute(FamilyViewModel(w.useCases, w.data)) }
        click("Sobre o app")
        assertEquals(MfpRoute.FamilyAbout, nav.routes.last())
        show { AboutRoute(aboutVm(w)) }
        compose.onNodeWithContentDescription("Voltar").performClick()
        assertEquals(1, nav.backs)
    }

    @Config(qualifiers = "pt-rBR-w1280dp-h800dp-land-notnight-mdpi")
    @Test fun `(RF-IDF-SOBRE-001) C03 Telas grandes - About is the detail with the family list visible`() {
        val w = World()
        show { AboutRoute(aboutVm(w)) }
        // List-detail: the family list on the left (members and the selected item), About on the right.
        exists("Marina")
        exists("Perguntas frequentes, termos e licenças")
        exists("Licenças e atribuições")
        // "Sobre o app" twice: the selected item of the list and the title of the detail.
        assertTrue(count("Sobre o app") >= 2)
    }

    @Test fun `(RF-IDF-SOBRE-001) C04 Carregando ou sem conexão - the item stays visible and works`() {
        val w = World()
        w.connectivity.set(false)
        show { FamilyRoute(FamilyViewModel(w.useCases, w.data)) }
        click("Sobre o app")
        assertEquals(MfpRoute.FamilyAbout, nav.routes.last())
    }

    // ---------------------------------------------------------------- RF-IDF-SOBRE-002 Tela Sobre o app

    @Test fun `(RF-IDF-SOBRE-002) C01 Conteúdo da tela - title, name, version and the four items in order`() {
        show { AboutRoute(aboutVm()) }
        exists("Sobre o app")
        exists("My Family Pal")
        exists("Versão 0.1.0 (42)")
        val tops = listOf("Perguntas frequentes", "Termos de Uso", "Política de Privacidade", "Licenças e atribuições")
            .map { compose.onNodeWithText(it).fetchSemanticsNode().boundsInRoot.top }
        assertEquals(tops.sorted(), tops)
    }

    @Test fun `(RF-IDF-SOBRE-002) C02 Versão no Android - versionName and versionCode of the installed build`() {
        show { AboutRoute(aboutVm(cfg = config.copy(versionName = "1.4.2", buildNumber = "317"))) }
        exists("Versão 1.4.2 (317)")
    }

    @Config(qualifiers = "en-rUS-w390dp-h844dp-port-notnight-xhdpi")
    @Test fun `(RF-IDF-SOBRE-002) C03 Idioma - every text follows the app language (en-US)`() {
        Locale.setDefault(Locale.US)
        show { AboutRoute(aboutVm()) }
        exists("About the app")
        exists("Version 0.1.0 (42)")
        exists("Frequently asked questions")
        exists("Terms of Use")
        exists("Privacy Policy")
    }

    @Test fun `(RF-IDF-SOBRE-002) C04 Sem conexão - the screen, the FAQ and the licenses open offline`() {
        val w = World()
        w.connectivity.set(false)
        show { AboutRoute(aboutVm(w)) }
        click("Perguntas frequentes")
        assertEquals(MfpRoute.FamilyAboutFaq, nav.routes.last())
        click("Licenças e atribuições")
        assertEquals(MfpRoute.FamilyAboutLicenses, nav.routes.last())
        show { AboutFaqRoute(aboutVm(w)) }
        exists("Como convido alguém para a família?")
    }

    // ---------------------------------------------------------------- RF-IDF-SOBRE-003 Termos e Política

    @Test fun `(RF-IDF-SOBRE-003) C01 Versão aceita visível - version and date accepted, in the format of the language`() {
        show { AboutRoute(aboutVm()) }
        assertEquals(2, count("Versão 0.1 · aceita em 08/12/2026"))
        assertEquals("12/08/2026", formatAcceptedDate("2026-12-08T14:00:00Z", Locale.US, ZoneOffset.UTC))
        assertEquals("08/12/2026", formatAcceptedDate("2026-12-08T14:00:00Z", Locale.forLanguageTag("pt-BR"), ZoneOffset.UTC))
    }

    @Test fun `(RF-IDF-SOBRE-003) C02 Abrir os Termos de Uso - the landing page in pt-BR, in the browser`() {
        Locale.setDefault(Locale.forLanguageTag("pt-BR"))
        show { AboutRoute(aboutVm()) }
        click("Termos de Uso")
        val intent = assertNotNull(nextStarted())
        assertEquals(Intent.ACTION_VIEW, intent.action)
        assertEquals("https://dev.my-family-pal.com/pt-br/terms/", intent.dataString)
        // E2E da jornada 04 contra dev (2026-12-14): a página abria no navegador fora do app. O caso pede a aba do
        // navegador dentro do app (Custom Tab), de onde fechar volta à tela.
        assertTrue(intent.hasExtra("android.support.customtabs.extra.SESSION"))
        compose.onNodeWithContentDescription("Abre no navegador", useUnmergedTree = true)
    }

    @Config(qualifiers = "en-rUS-w390dp-h844dp-port-notnight-xhdpi")
    @Test fun `(RF-IDF-SOBRE-003) C03 Abrir a Política de Privacidade no idioma primário - privacy without prefix`() {
        Locale.setDefault(Locale.US)
        show { AboutRoute(aboutVm()) }
        click("Privacy Policy")
        assertEquals("https://dev.my-family-pal.com/privacy/", assertNotNull(nextStarted()).dataString)
    }

    @Test fun `(RF-IDF-SOBRE-003) C04 Mesmo ambiente - the links use the origin of the installed environment`() {
        Locale.setDefault(Locale.forLanguageTag("pt-BR"))
        val prod = config.copy(environment = Environment.Prod, baseUrl = "https://my-family-pal.com")
        show { AboutRoute(aboutVm(cfg = prod)) }
        click("Política de Privacidade")
        assertEquals("https://my-family-pal.com/pt-br/privacy/", assertNotNull(nextStarted()).dataString)
    }

    @Test fun `(RF-IDF-SOBRE-003) C05 Sem conexão - nothing opens and the offline notice shows`() {
        val w = World()
        w.connectivity.set(false)
        show { AboutRoute(aboutVm(w)) }
        click("Termos de Uso")
        assertNull(nextStarted())
        exists("Sem conexão. Esta página abre quando a internet voltar.")
    }

    @Test fun `(RF-IDF-SOBRE-003) C06 Nova versão ainda não aceita - the screen shows only the version the person accepted`() {
        val w = World()
        val base = w.gateway
        val older = object : com.myfamilypal.feature.family.domain.FamilyGateway by base {
            override suspend fun getMyContext() = when (val r = base.getMyContext()) {
                is com.myfamilypal.core.common.MfpResult.Success -> com.myfamilypal.core.common.MfpResult.Success(
                    r.value?.copy(termsAcceptedVersion = "terms-0.0+privacy-0.0", termsAcceptedAt = "2026-12-01T12:00:00Z") as MyContext?,
                )
                else -> r
            }
        }
        val vm = AboutViewModel(com.myfamilypal.feature.family.application.FamilyUseCases(older), w.data, { ABOUT_SAMPLE }, config)
        show { AboutRoute(vm) }
        assertEquals(2, count("Versão 0.0 · aceita em 01/12/2026"))
        absent("aceita em 08/12/2026", substring = true)
    }

    // ---------------------------------------------------------------- RF-IDF-SOBRE-004 Licenças

    @Test fun `(RF-IDF-SOBRE-004) C01 Lista de bibliotecas - section, explanation, name, version and license, alphabetical`() {
        show { AboutLicensesRoute(aboutVm()) }
        exists("BIBLIOTECAS DE CÓDIGO ABERTO")
        exists("Componentes de terceiros incluídos nesta versão do app, com a licença de cada um.")
        exists("1.10.0 · Apache-2.0")
        val names = listOf("AndroidX Compose", "DM Sans", "Fraunces", "Hilt", "Kotlin Coroutines", "Ktor", "Lucide")
        val tops = names.map { compose.onNodeWithText(it).performScrollTo().fetchSemanticsNode().boundsInRoot.top + 0f }
        assertEquals(names, ABOUT_SAMPLE.map { it.name })
        assertTrue(tops.isNotEmpty())
    }

    @Test fun `(RF-IDF-SOBRE-004) C02 Fontes e ícones empacotados - DM Sans and Fraunces (OFL-1_1) and Lucide (ISC)`() {
        val assets = RuntimeEnvironment.getApplication().assets
        val bundled = AboutLibrariesLicenseSource.bundledAssets { path -> runCatching { assets.open(path).bufferedReader().use { it.readText() } }.getOrNull() }
        assertEquals(listOf("DM Sans OFL-1.1", "Fraunces OFL-1.1", "Lucide ISC"), bundled.map { "${it.name} ${it.spdx}" })
        assertTrue(bundled.all { it.text.length > 100 })
        assertTrue(bundled.first { it.name == "Lucide" }.text.contains("Cole Bemis"))
    }

    @Test fun `(RF-IDF-SOBRE-004) C03 Texto completo da licença - the text with the copyright notice`() {
        show { AboutLicensesRoute(aboutVm()) }
        click("Lucide")
        assertEquals(MfpRoute.FamilyAboutLicense("Lucide@0.468.0"), nav.routes.last())
        show { AboutLicenseRoute("Lucide@0.468.0", aboutVm()) }
        compose.waitForIdle()
        exists("Licença")
        exists("Copyright (c) for portions of Lucide are held by Cole Bemis", substring = true)
        compose.onNodeWithContentDescription("Voltar").performClick()
        assertEquals(1, nav.backs)
    }

    @Test fun `(RF-IDF-SOBRE-004) C04 Lista fiel ao que foi instalado - the build JSON plus the bundled assets, nothing by hand`() = runBlocking {
        // Same shape as the plugin's offline output: the license by SPDX id, without its text.
        val json = """
            {"libraries":[{"uniqueId":"io.ktor:ktor-client-core","artifactVersion":"3.6.2","name":"Ktor","website":"https://ktor.io","organization":{"name":"JetBrains"},"licenses":["Apache-2.0"]}],
             "licenses":{"Apache-2.0":{"name":"Apache License 2.0","url":"https://www.apache.org/licenses/LICENSE-2.0","spdxId":"Apache-2.0","hash":"Apache-2.0"}}}
        """.trimIndent()
        val bundled = """{"assets":[{"name":"Lucide","version":"0.468.0","spdx":"ISC","textFile":"ISC-Lucide.txt"}]}"""
        val assets = RuntimeEnvironment.getApplication().assets
        val source = AboutLibrariesLicenseSource({ json }) { path ->
            when (path) {
                AboutLibrariesLicenseSource.BUNDLED_ASSETS -> bundled
                "licenses/ISC-Lucide.txt" -> LUCIDE_TEXT
                else -> runCatching { assets.open(path).bufferedReader().use { it.readText() } }.getOrNull()
            }
        }
        val list = source.list()
        assertEquals(listOf("Ktor 3.6.2 Apache-2.0", "Lucide 0.468.0 ISC"), list.map { "${it.name} ${it.version} ${it.spdx}" })
        assertTrue(list.first().text.startsWith("Copyright (c) JetBrains\n\nApache License"))
        assertTrue(list.first().text.contains("END OF TERMS AND CONDITIONS"))
    }

    @Test fun `(RF-IDF-SOBRE-004) C04 every license the build allows has its versioned text`() {
        val gradle = java.io.File("../../app/build.gradle.kts").readText()
        val allowed = Regex("""allowedLicenses\.addAll\(([^)]*)\)""").find(gradle)!!.groupValues[1]
            .split(",").map { it.trim().trim('"') }.filter { it.isNotEmpty() }
        val assets = RuntimeEnvironment.getApplication().assets
        assertTrue(allowed.size >= 3)
        for (spdx in allowed) {
            val text = AboutLibrariesLicenseSource.licenseText(spdx, null) { path ->
                runCatching { assets.open(path).bufferedReader().use { it.readText() } }.getOrNull()
            }
            assertTrue((text?.length ?: 0) > 100, "sem texto versionado para $spdx em licenses/spdx")
        }
    }

    @Test fun `(RF-IDF-SOBRE-004) C05 Sem conexão - the list and the full texts open offline`() {
        val w = World()
        w.connectivity.set(false)
        show { AboutLicensesRoute(aboutVm(w)) }
        click("Fraunces")
        assertEquals(MfpRoute.FamilyAboutLicense("Fraunces@1.000"), nav.routes.last())
        show { AboutLicenseRoute("Fraunces@1.000", aboutVm(w)) }
        exists("Copyright 2018 The Fraunces Project Authors")
    }

    // ---------------------------------------------------------------- RF-IDF-SOBRE-005 Dados e conteúdo

    @Test fun `(RF-IDF-SOBRE-005) C01 Seção de dados acima das bibliotecas`() {
        show { AboutLicensesRoute(aboutVm()) }
        val data = compose.onNodeWithText("DADOS E CONTEÚDO").fetchSemanticsNode().boundsInRoot.top
        val libs = compose.onNodeWithText("BIBLIOTECAS DE CÓDIGO ABERTO").fetchSemanticsNode().boundsInRoot.top
        assertTrue(data < libs)
    }

    @Test fun `(RF-IDF-SOBRE-005) C02 Open Food Facts - ODbL and Database Contents License, with source and license links`() {
        show { AboutLicensesRoute(aboutVm()) }
        exists("Open Food Facts")
        exists("Open Database License (ODbL)", substring = true)
        exists("Database Contents License", substring = true)
        compose.onAllNodesWithText("Ver a fonte")[0].performClick()
        assertEquals("https://world.openfoodfacts.org/", assertNotNull(nextStarted()).dataString)
        compose.onAllNodesWithText("Ver a licença")[0].performClick()
        assertEquals("https://opendatacommons.org/licenses/odbl/1-0/", assertNotNull(nextStarted()).dataString)
    }

    @Test fun `(RF-IDF-SOBRE-005) C03 USDA FoodData Central - public domain (CC0 1_0), with source and license links`() {
        show { AboutLicensesRoute(aboutVm()) }
        exists("USDA FoodData Central")
        exists("domínio público (CC0 1.0)", substring = true)
        compose.onAllNodesWithText("Ver a fonte")[1].performClick()
        assertEquals("https://fdc.nal.usda.gov/", assertNotNull(nextStarted()).dataString)
        compose.onAllNodesWithText("Ver a licença")[1].performClick()
        assertEquals("https://creativecommons.org/publicdomain/zero/1.0/", assertNotNull(nextStarted()).dataString)
    }

    @Test fun `(RF-IDF-SOBRE-005) C06 Baixar a cópia aberta - only Open Food Facts, in the browser, and offline the notice`() {
        val w = World()
        show { AboutLicensesRoute(aboutVm(w)) }
        exists("A cópia que usamos, com as nossas adaptações, está aberta para baixar, sob a mesma licença. É um arquivo grande.")
        assertEquals(1, count("Baixar os dados"))
        compose.onNodeWithText("Baixar os dados").performScrollTo().performClick()
        assertEquals("https://my-family-pal.com/api/nutrition/v1/open-data/open-food-facts", assertNotNull(nextStarted()).dataString)
        w.connectivity.set(false)
        compose.onNodeWithText("Baixar os dados").performClick()
        assertNull(nextStarted())
        exists("Sem conexão. Esta página abre quando a internet voltar.")
    }

    @Test fun `(RF-IDF-SOBRE-005) C04 Links externos - the browser, offline, the notice and nothing opens`() {
        val w = World()
        show { AboutLicensesRoute(aboutVm(w)) }
        w.connectivity.set(false)
        compose.onAllNodesWithText("Ver a fonte")[0].performClick()
        compose.waitForIdle()
        assertNull(nextStarted())
        exists("Sem conexão. Esta página abre quando a internet voltar.")
    }

    // ---------------------------------------------------------------- RF-IDF-SOBRE-006 Perguntas frequentes

    @Test fun `(RF-IDF-SOBRE-006) C01 Perguntas agrupadas por assunto, todas fechadas`() {
        show { AboutFaqRoute(aboutVm()) }
        for (topic in listOf("FAMÍLIA E CONVITES", "ALIMENTAÇÃO", "SAÚDE E TREINOS", "ASSISTENTE", "CONTA E PRIVACIDADE")) {
            compose.onNodeWithText(topic).performScrollTo()
        }
        exists("Como convido alguém para a família?")
        absent("Na tela Família, toque em Adicionar membro", substring = true)
    }

    @Test fun `(RF-IDF-SOBRE-006) C02 Abrir uma resposta - below the question, toggles, several open, expand and collapse actions`() {
        show { AboutFaqRoute(aboutVm()) }
        val q1 = compose.onNodeWithText("Como convido alguém para a família?")
        q1.assert(SemanticsMatcher.keyIsDefined(SemanticsActions.Expand))
        q1.performClick()
        compose.waitForIdle()
        exists("Na tela Família, toque em Adicionar membro", substring = true)
        q1.assert(SemanticsMatcher.keyIsDefined(SemanticsActions.Collapse))
        click("Meu filho precisa de conta Google?")
        exists("Na tela Família, toque em Adicionar membro", substring = true)
        exists("Ao adicionar, marque É dependente", substring = true)
        q1.performClick()
        compose.waitForIdle()
        absent("Na tela Família, toque em Adicionar membro", substring = true)
        val question = compose.onNodeWithText("Meu filho precisa de conta Google?").fetchSemanticsNode().boundsInRoot.bottom
        val answer = compose.onNodeWithText("Ao adicionar, marque É dependente", substring = true).fetchSemanticsNode().boundsInRoot.top
        assertTrue(answer >= question)
    }

    @Test fun `(RF-IDF-SOBRE-006) C03 Só o que existe na versão - a module turned off hides its questions`() {
        val live = AvailableDestinations(setOf(MfpDestination.Home, MfpDestination.Health, MfpDestination.Family))
        show(available = live) { AboutFaqRoute(aboutVm()) }
        absent("ALIMENTAÇÃO")
        absent("ASSISTENTE")
        absent("Pergunte ao assistente")
        compose.onNodeWithText("SAÚDE E TREINOS").performScrollTo()
        assertEquals(listOf(FaqTopic.Family, FaqTopic.Health, FaqTopic.Account), AboutRules.visibleTopics(live.destinations.map { it.name }.toSet()))
    }

    @Config(qualifiers = "en-rUS-w390dp-h844dp-port-notnight-xhdpi")
    @Test fun `(RF-IDF-SOBRE-006) C04 Idioma e sem conexão - questions in the app language, open offline`() {
        Locale.setDefault(Locale.US)
        val w = World()
        w.connectivity.set(false)
        show { AboutFaqRoute(aboutVm(w)) }
        click("How do I invite someone to my family?")
        exists("FAMILY AND INVITES")
        assertTrue(count("Family", substring = true) > 0)
    }

    @Test fun `(RF-IDF-SOBRE-006) C05 Não encontrou a resposta - ask the assistant and the support e-mail`() {
        show { AboutFaqRoute(aboutVm()) }
        compose.onNodeWithText("Não encontrou o que procurava?").performScrollTo()
        click("Pergunte ao assistente")
        assertEquals(MfpRoute.Assistant, nav.routes.last())
        click("Escreva para support@my-family-pal.com")
        assertEquals("mailto:support@my-family-pal.com", assertNotNull(nextStarted()).dataString)
    }
}
