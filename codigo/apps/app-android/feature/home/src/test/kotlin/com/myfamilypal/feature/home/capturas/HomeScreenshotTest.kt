package com.myfamilypal.feature.home.capturas

import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.testing.FakeSessionProvider
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.github.takahirom.roborazzi.ExperimentalRoborazziApi
import com.github.takahirom.roborazzi.captureScreenRoboImage
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpNavGlyphs
import com.myfamilypal.core.designsystem.components.MfpNavigationSuite
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.HomeShortcuts
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.navigation.MfpDestination
import com.myfamilypal.core.networking.FixedConnectivity
import com.myfamilypal.feature.home.adapters.inbound.HomeActions
import com.myfamilypal.feature.home.adapters.inbound.HomeLaunched
import com.myfamilypal.feature.home.adapters.inbound.HomeScreen
import com.myfamilypal.feature.home.adapters.inbound.HomeViewModel
import com.myfamilypal.feature.home.domain.HomeClock
import com.myfamilypal.feature.home.fake.FakeHomeGateway
import java.time.Instant
import java.util.Locale
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.rules.TestRule
import org.junit.runner.Description
import org.junit.runner.RunWith
import org.junit.runners.model.Statement
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowLooper

/** Screen sizes of the roteiro (same widths as comparar-design.cjs) and a fixed density (2x). */
enum class Tamanho(val qualifiers: String) {
    compact("w390dp-h844dp-port"),
    medium("w673dp-h841dp-port"),
    expanded("w1024dp-h768dp-land"),
}

/** A state of the 07-inicio `roteiro-de-captura.json` (ADR-0044): `id` is the roteiro's, `estado` the prototype's. */
class Caso(
    val rfs: List<String>,
    val id: String,
    val estado: String,
    val tamanhos: List<Tamanho> = listOf(Tamanho.compact),
    val semConexao: Boolean = false,
    /** What the member does before the capture (dismiss, tap an action offline). */
    val agir: (HomeViewModel, tocar: (String) -> Unit) -> Unit = { _, _ -> },
) {
    override fun toString() = rfs.joinToString("") { "[$it]" } + " " + id
}

class Variante(val caso: Caso, val tamanho: Tamanho, val escuro: Boolean) {
    /** `<platform>-<id>-<size>[-escuro]`, the convention the audit imports. */
    val arquivo get() = "and-${caso.id}-${tamanho.name}" + if (escuro) "-escuro" else ""
    override fun toString() = "$caso ${tamanho.name}" + if (escuro) " escuro" else ""
}

class QualifiersRule(private val v: Variante) : TestRule {
    override fun apply(base: Statement, description: Description) = object : Statement() {
        override fun evaluate() {
            RuntimeEnvironment.setQualifiers("pt-rBR-${v.tamanho.qualifiers}-${if (v.escuro) "night" else "notnight"}-xhdpi")
            Locale.setDefault(Locale.forLanguageTag("pt-BR"))
            base.evaluate()
        }
    }
}

/**
 * Native captures of the Home on Android (ADR-0044): every Inicio state of the roteiro with the prototype's sample data
 * ("today" = Tuesday 8 Dec 2026, at the state's time), inside the app frame with Início selected, light and dark.
 * Records build/outputs/roborazzi/and-<id>-<size>[-escuro].png with `-Proborazzi.test.record=true`.
 */
@OptIn(ExperimentalRoborazziApi::class)
@RunWith(ParameterizedRobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36])
class HomeScreenshotTest(private val v: Variante) {
    private val compose = createComposeRule()

    @get:Rule
    val regras: RuleChain = RuleChain.outerRule(QualifiersRule(v)).around(compose)

    @Test
    fun captura() {
        val estado = v.caso.estado
        val connectivity = FixedConnectivity(true)
        val preferences = MemberPreferencesStore { Instant.parse("2026-12-08T22:30:00Z") }
        if (estado == "avisoDispensado") runBlocking { preferences.update(dismissNotice = "failed-invite:I-ANA") }
        val vm = HomeViewModel(FakeHomeGateway(estado.takeUnless { it == "avisoDispensado" } ?: "inicio"), preferences, connectivity, HomeClock { FakeHomeGateway.timeOf(estado) }, FakeSessionProvider(Session("U-GUILHERME", "F-SILVA", "admin", displayName = "Guilherme Silva")))
        vm.setLaunched(HomeLaunched())
        val shortcuts = HomeShortcuts.resolve(FakeHomeGateway.SHORTCUTS[estado], MfpDestination.defaultOrder)
        var offline by mutableIntStateOf(0)
        compose.setContent {
            MfpTheme(darkTheme = v.escuro) {
                MfpNavigationSuite(destinations = destinosDe(estado), selected = "inicio", onSelect = {}, showTabBar = true) {
                    Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) {
                        val ui by vm.uiState.collectAsStateWithLifecycle()
                        HomeScreen(ui, shortcuts, HomeActions(dismissNotice = vm::dismissNotice, dismissSteps = vm::dismissSteps, offlineAction = { offline++ }), offlineMessage = offline)
                    }
                }
            }
        }
        compose.waitForIdle()
        if (v.caso.semConexao) connectivity.set(false)
        compose.waitForIdle()
        v.caso.agir(vm) { text -> compose.onNodeWithText(text, useUnmergedTree = true).performClick() }
        compose.waitForIdle()
        compose.mainClock.autoAdvance = false
        repeat(4) {
            compose.mainClock.advanceTimeBy(500)
            ShadowLooper.idleMainLooper()
        }
        captureScreenRoboImage("build/outputs/roborazzi/${v.arquivo}.png")
    }

    companion object {
        private val destinos = listOf(
            MfpNavGlyphs.destination("inicio", "Início", MfpNavGlyphs.HOME),
            MfpNavGlyphs.destination("alimentacao", "Alimentação", MfpNavGlyphs.FOOD, MfpModule.Alimentacao),
            MfpNavGlyphs.destination("saude", "Saúde", MfpNavGlyphs.HEALTH, MfpModule.Saude),
            MfpNavGlyphs.destination("assistente", "Assistente", MfpNavGlyphs.ASSISTANT, MfpModule.Assistente),
            MfpNavGlyphs.destination("familia", "Família", MfpNavGlyphs.FAMILY),
        )
        private val todos = Tamanho.entries

        /**
         * The Família badge of the failed invite (RF-APP-NAV-006), published by the family module in the app; here as the
         * prototype shows it: on, except for a new family and "nada pendente".
         */
        private fun destinosDe(estado: String) =
            if (estado in setOf("familiaNova", "passoFeito", "acaoSemConexao", "nadaPendente")) destinos
            else destinos.map { if (it.key == "familia") it.copy(badge = 1, badgeLabel = "1 convite com falha") else it }

        val casos = listOf(
            Caso(listOf("RF-INI-RESUMO-001", "RF-INI-RESUMO-002", "RF-INI-RESUMO-003", "RF-INI-RESUMO-004", "RF-INI-RESUMO-008"), "inicio", "inicio", todos),
            Caso(listOf("RF-INI-RESUMO-002"), "inicio-aviso-dispensado", "avisoDispensado"),
            Caso(listOf("RF-INI-RESUMO-003"), "inicio-nada-pendente", "nadaPendente"),
            Caso(listOf("RF-INI-PASSOS-001"), "inicio-familia-nova", "familiaNova", todos),
            Caso(listOf("RF-INI-PASSOS-002"), "inicio-passo-feito", "passoFeito"),
            Caso(listOf("RF-INI-RESUMO-003"), "inicio-lanche-da-noite", "lancheDaNoite"),
            Caso(listOf("RF-INI-ATALHO-001"), "inicio-com-atalhos", "comAtalhos", listOf(Tamanho.compact, Tamanho.expanded)),
            Caso(listOf("RF-INI-RESUMO-007"), "inicio-erro-treino", "erroTreino"),
            Caso(listOf("RF-INI-RESUMO-007"), "inicio-sem-conexao", "semConexao", semConexao = true),
            Caso(listOf("RF-INI-RESUMO-007"), "inicio-acao-sem-conexao", "acaoSemConexao", semConexao = true, agir = { _, tocar -> tocar("Gerar cardápio") }),
            Caso(listOf("RF-INI-RESUMO-007"), "inicio-carregando", "carregando"),
        )

        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0}")
        fun variantes(): List<Array<Any>> =
            casos.flatMap { c -> c.tamanhos.flatMap { t -> listOf(false, true).map { e -> arrayOf<Any>(Variante(c, t, e)) } } }
    }
}
