package com.myfamilypal.app.capturas

import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.AndroidComposeTestRule
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onLast
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipeDown
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.rules.ActivityScenarioRule
import com.github.takahirom.roborazzi.ExperimentalRoborazziApi
import com.github.takahirom.roborazzi.captureScreenRoboImage
import com.myfamilypal.app.MainActivity
import com.myfamilypal.app.di.MockLaunch
import com.myfamilypal.core.testing.SimulatedKeyboard
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.rules.TestRule
import org.junit.runner.Description
import org.junit.runner.RunWith
import org.junit.runners.model.Statement
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowLooper
import org.robolectric.shadows.ShadowNetworkCapabilities

private typealias App = AndroidComposeTestRule<ActivityScenarioRule<MainActivity>, MainActivity>

/** Screen sizes of the capture script (the widths `comparar-design.cjs` opens the prototype at), fixed density (2x). */
enum class Size(val qualifiers: String) {
    compact("w390dp-h844dp-port"),
    medium("w673dp-h841dp-port"),
    expanded("w1024dp-h768dp-land"),
    large("w1440dp-h900dp-land"),
}

/**
 * One screen state of `roteiro-de-captura.json` of 00-compartilhado (ADR-0044). The name cites the RFs, like the other
 * tests, so the audit links the result to the RF; `id` is the one in the script.
 */
class Case(val rfs: List<String>, val id: String, val size: Size = Size.compact, val persona: String = "admin", val fontScale: Float = 1f, val act: App.() -> Unit) {
    /** `<platform>-<id>-<size>`, the convention the audit imports. */
    val file get() = "and-$id-${size.name}"
    override fun toString() = rfs.joinToString("") { "[$it]" } + " $id ${size.name}"
}

/** Language, size, persona and network, before the Compose rule opens the Activity. */
private class LaunchRule(private val case: Case) : TestRule {
    override fun apply(base: Statement, description: Description) = object : Statement() {
        override fun evaluate() {
            RuntimeEnvironment.setQualifiers("pt-rBR-${case.size.qualifiers}-notnight-xhdpi")
            RuntimeEnvironment.setFontScale(case.fontScale)
            MockLaunch.persona = case.persona
            network(validated = true)
            try {
                base.evaluate()
            } finally {
                MockLaunch.persona = "admin"
                RuntimeEnvironment.setFontScale(1f)
            }
        }
    }
}

private fun manager() = ApplicationProvider.getApplicationContext<Context>().getSystemService(ConnectivityManager::class.java)

/** The system network the app reads (AndroidConnectivityMonitor): validated internet, or none. */
private fun network(validated: Boolean) {
    val manager = manager()
    val caps = ShadowNetworkCapabilities.newInstance()
    if (validated) {
        shadowOf(caps).addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
        shadowOf(caps).addCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)
    }
    shadowOf(manager).setNetworkCapabilities(manager.activeNetwork, caps)
}

/**
 * Native capture tests of the main navigation and of data and connection on Android (00-compartilhado, ADR-0044): the
 * whole app of the mock variant (in-memory adapters, the seed family of Guilherme) opened on the JVM, taken through
 * the same steps a person takes, in each state of the script. Writes build/outputs/roborazzi/and-<id>-<size>.png with
 * `-Proborazzi.test.record=true`. Design adherence compares these captures; the end-to-end journeys (Maestro, real
 * dev) prove the behaviour and are not compared with the prototype (ADR-0066).
 */
@OptIn(ExperimentalRoborazziApi::class, ExperimentalTestApi::class)
@RunWith(ParameterizedRobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36])
class NavigationScreenshotTest(private val case: Case) {
    private val app: App = createAndroidComposeRule<MainActivity>()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(LaunchRule(case)).around(app)

    @Test
    fun capture() {
        app.signIn()
        case.act(app)
        app.waitForIdle()
        repeat(4) {
            app.mainClock.advanceTimeBy(500)
            ShadowLooper.idleMainLooper()
        }
        captureScreenRoboImage("build/outputs/roborazzi/${case.file}.png")
    }

    companion object {
        private const val WAIT = 10_000L

        private fun App.see(text: String, substring: Boolean = false) = waitUntilAtLeastOneExists(hasText(text, substring = substring), WAIT)

        private fun App.tap(text: String) {
            see(text)
            onAllNodesWithText(text).onFirst().performClick()
        }

        private fun App.signIn() {
            tap("Continuar com Google")
            waitUntilDoesNotExist(hasText("Continuar com Google"), WAIT)
        }

        /** Família, the only area with data in the three apps (the example content of the script). */
        private fun App.family() {
            tap("Família")
            see("Adicionar membro")
        }

        /** Família with the data already read, and then the network drops. */
        private fun App.familyOffline() {
            family()
            // As in airplane mode: the system tells the app each network is lost.
            val manager = manager()
            network(validated = false)
            shadowOf(manager).networkCallbacks.forEach { it.onLost(manager.activeNetwork!!) }
            see("Sem conexão", substring = true)
        }

        private fun App.addMember() {
            family()
            tap("Adicionar membro")
            waitUntil(WAIT) { onAllNodes(hasSetTextAction()).fetchSemanticsNodes().isNotEmpty() }
        }

        /** Receitas → Frango ao curry com arroz → Mais ações. */
        private fun App.recipeActions() {
            tap("Alimentação")
            tap("Receitas")
            see("Frango ao curry com arroz")
            onAllNodesWithText("Frango ao curry com arroz").onFirst().performScrollTo().performClick()
            waitUntil(WAIT) { onAllNodesWithContentDescription("Mais ações").fetchSemanticsNodes().isNotEmpty() }
            onAllNodesWithContentDescription("Mais ações").onFirst().performClick()
            see("Marcar como favorita")
        }

        private fun App.ownProfile() {
            family()
            tap("Guilherme (você)")
            see("Preferências")
            onAllNodesWithText("Preferências").onLast().performScrollTo()
        }

        /** Seu perfil → Preferências: language, units and "Personalizar navegação" (r27, IDF-P-25). */
        private fun App.preferences() {
            ownProfile()
            onAllNodesWithText("Preferências").onLast().performClick()
            see("Idioma")
        }

        /** Personalizar navegação → Atalhos no Início, back at the top as the prototype shows it. */
        private fun App.chooseShortcuts(vararg names: String) {
            preferences()
            tap("Personalizar navegação")
            see("Atalhos no Início")
            names.forEach { onAllNodesWithText(it).onLast().performScrollTo().performClick() }
            onRoot().performTouchInput { swipeDown(startY = height * 0.3f, endY = height * 0.9f, durationMillis = 600) }
        }

        private fun wide(id: String, size: Size) = Case(listOf("RF-APP-NAV-001", "RF-APP-NAV-002", "RF-APP-NAV-004"), id, size) { family() }

        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0}")
        fun cases(): List<Case> = listOf(
            Case(listOf("RF-APP-NAV-001", "RF-APP-NAV-002", "RF-APP-NAV-004"), "nav-barra") { family() },
            wide("nav-rail", Size.medium),
            wide("nav-gaveta", Size.expanded),
            wide("nav-gaveta", Size.large),
            Case(listOf("RF-APP-NAV-004"), "nav-fonte-grande", fontScale = 2f) { family() },
            Case(listOf("RF-APP-NAV-005"), "nav-tela-interna") {
                family()
                tap("Marina")
            },
            Case(listOf("RF-APP-NAV-010"), "nav-personalizar") {
                preferences()
                tap("Personalizar navegação")
            },
            // Roteiro of 07-inicio: the Home shortcuts on the same screen, and the way from the Home to the assistant.
            Case(listOf("RF-INI-ATALHO-002"), "personalizar-atalhos") { chooseShortcuts("Receitas", "Medidas") },
            Case(listOf("RF-INI-ATALHO-002"), "personalizar-atalhos-limite") { chooseShortcuts("Receitas", "Medidas", "Treinos", "Diário") },
            Case(listOf("RF-INI-RESUMO-005"), "painel-abrir-assistente") {
                see("Peça algo ao assistente…")
                onAllNodesWithText("Peça algo ao assistente…").onFirst().performScrollTo().performClick()
                // The arrival is still the placeholder of the assistant module.
                waitUntilDoesNotExist(hasText("Peça algo ao assistente…"), WAIT)
            },
            Case(listOf("RF-APP-NAV-010"), "nav-mais-personalizar") { preferences() },
            Case(listOf("RF-APP-NAV-010", "RF-APP-DADOS-005"), "nav-ordem-salva") {
                preferences()
                tap("Personalizar navegação")
                onNodeWithContentDescription("Mover Assistente para cima").performClick()
                tap("Salvar")
                // The prototype shows the notice over Família, above its button. Saving goes back to Preferências; two
                // backs reach Família (Preferências → Seu perfil → Família) while the notice still shows.
                runOnUiThread { activity.onBackPressedDispatcher.onBackPressed() }
                waitForIdle()
                runOnUiThread { activity.onBackPressedDispatcher.onBackPressed() }
                see("Adicionar membro")
                see("Ordem da navegação salva")
            },
            Case(listOf("RF-APP-DADOS-001"), "dados-guardado") {
                family()
                tap("Início")
                family()
            },
            Case(listOf("RF-APP-DADOS-003", "RF-APP-DADOS-004"), "dados-sem-conexao") {
                familyOffline()
            },
            Case(listOf("RF-APP-DADOS-004"), "dados-acao-indisponivel") {
                familyOffline()
                tap("Adicionar membro")
                see("Sem conexão. Tente quando estiver online")
            },
            Case(listOf("RF-APP-NAV-006"), "nav-selo") {
                family()
                // Ana's invite expired: Família carries the badge.
                waitUntil(WAIT) { onAllNodes(androidx.compose.ui.test.hasContentDescription("1 convite falhou", substring = true)).fetchSemanticsNodes().isNotEmpty() }
            },
            Case(listOf("RF-APP-NAV-007"), "nav-secoes") {
                tap("Saúde")
                see("Objetivos")
                // The list, not its skeleton: without it the picture depends on how fast the machine is.
                see("Pernas 1")
            },
            Case(listOf("RF-APP-NAV-007"), "nav-secoes-alimentacao") {
                tap("Alimentação")
                see("Receitas")
                see("Alimentos")
                // Diário opens first (DEC-526); the prototype's state shows the Cardápio section.
                tap("Cardápio")
                see("Esta semana")
            },
            // Wide windows: the sections of Saúde in the drawer (C04) and an inner screen with the rail kept (NAV-005 C04).
            Case(listOf("RF-APP-NAV-007"), "nav-secoes-gaveta", Size.large) {
                tap("Saúde")
                see("Objetivos")
                // The prototype shows the third day open in the detail pane.
                tap("Pernas 1")
                see("Agachamento livre")
            },
            Case(listOf("RF-APP-NAV-005"), "nav-tela-interna-larga", Size.medium) {
                family()
                tap("Marina")
            },
            Case(listOf("RF-APP-NAV-008"), "nav-dependente", persona = "dependente") {
                tap("Família")
                see("Marina")
                check(onAllNodesWithText("Adicionar membro").fetchSemanticsNodes().isEmpty()) { "a dependent does not add members" }
            },
            // TecladoEFolhas: the form with the keyboard and the sheet; the workout and the sheet with a field are in the capture test of workouts.
            Case(listOf("RF-APP-TELA-001"), "tela-formulario") { addMember() },
            Case(listOf("RF-APP-TELA-001"), "tela-formulario-teclado") {
                addMember()
                onAllNodes(hasSetTextAction()).onFirst().performClick()
                onAllNodes(hasSetTextAction()).onFirst().performTextInput("Bia")
                waitForIdle()
                runOnUiThread { SimulatedKeyboard.show() }
            },
            Case(listOf("RF-APP-TELA-002"), "tela-folha") { recipeActions() },
            Case(listOf("RF-APP-TELA-002"), "tela-folha-arrastando") {
                recipeActions()
                onNodeWithText("Editar").performTouchInput { down(center); repeat(9) { moveBy(Offset(0f, 33f)) } }
            },
            Case(listOf("RF-APP-DADOS-006"), "dados-voltou-da-criacao") {
                addMember()
                onAllNodes(hasSetTextAction()).onFirst().performTextInput("Bia")
                // The invite goes to the system's chooser, which the JVM only records, and the form gives way to Família.
                tap("Compartilhar convite")
                waitUntilDoesNotExist(hasText("Compartilhar convite"), WAIT)
                see("Bia")
                see("Convite pronto para Bia", substring = true)
            },
            Case(listOf("RF-APP-DADOS-002"), "dados-atualizado") {
                family()
                onRoot().performTouchInput { swipeDown(startY = height * 0.35f, endY = height * 0.75f, durationMillis = 600) }
                // The state is the list already updated: the capture waits for the refresh to end.
                waitUntilDoesNotExist(hasContentDescription("Atualizando"), WAIT)
                see("Marina")
            },
        )
    }
}
