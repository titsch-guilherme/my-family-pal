package com.myfamilypal.feature.home.capturas

import android.provider.Settings
import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.testing.FakeSessionProvider
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.performClick
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.github.takahirom.roborazzi.ExperimentalRoborazziApi
import com.github.takahirom.roborazzi.captureScreenRoboImage
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpNavGlyphs
import com.myfamilypal.core.designsystem.components.MfpNavigationSuite
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.networking.FixedConnectivity
import com.myfamilypal.feature.home.adapters.inbound.HomeActions
import com.myfamilypal.feature.home.adapters.inbound.HomeLaunched
import com.myfamilypal.feature.home.adapters.inbound.HomeScreen
import com.myfamilypal.feature.home.adapters.inbound.HomeTags
import com.myfamilypal.feature.home.adapters.inbound.HomeViewModel
import com.myfamilypal.feature.home.domain.HomeClock
import com.myfamilypal.feature.home.fake.FakeHomeGateway
import com.myfamilypal.feature.home.fake.InMemoryHomeStore
import java.time.Instant
import java.time.ZoneId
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
    /** What the member does before the capture (open a tab of the guide). */
    val agir: (tocar: (String) -> Unit) -> Unit = {},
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
        // The prototype draws the skeleton still, as it is with "Remover animações" (RN-APP-DADOS-007).
        if (estado == "carregando") Settings.Global.putFloat(RuntimeEnvironment.getApplication().contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 0f)
        val connectivity = FixedConnectivity(true)
        val preferences = MemberPreferencesStore { Instant.parse("2026-12-08T22:30:00Z") }
        FakeHomeGateway.BEST_STREAK[estado]?.let { runBlocking { preferences.update(homeBestStreak = it) } }
        // 18:42 on the device: the time of the kept data in the prototype ("mostrando dados de 18:42").
        val clock = object : HomeClock {
            override fun now() = FakeHomeGateway.timeOf(estado)
            override fun millis() = now().toLocalDate().atTime(18, 42).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli()
        }
        val vm = HomeViewModel(FakeHomeGateway(estado), preferences, InMemoryHomeStore(), connectivity, clock, FakeSessionProvider(Session("U-GUILHERME", "F-SILVA", "admin", displayName = "Guilherme Silva")))
        var offline by mutableIntStateOf(0)
        compose.setContent {
            MfpTheme(darkTheme = v.escuro) {
                MfpNavigationSuite(destinations = destinosDe(estado), selected = "inicio", onSelect = {}, showTabBar = true) {
                    Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) {
                        val ui by vm.uiState.collectAsStateWithLifecycle()
                        LaunchedEffect(Unit) { vm.open(HomeLaunched()) }
                        HomeScreen(ui, emptyList(), HomeActions(dismissNotice = vm::dismissNotice, dismissGuide = vm::dismissGuide, offlineAction = { offline++ }), offlineMessage = offline)
                    }
                }
            }
        }
        compose.waitForIdle()
        if (v.caso.semConexao) connectivity.set(false)
        compose.waitForIdle()
        v.caso.agir { text -> compose.onNode(hasText(text) and hasAnyAncestor(hasTestTag(HomeTags.STEPS)), useUnmergedTree = true).performClick() }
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
         * prototype shows it: on in the states with the failed invite.
         */
        private fun destinosDe(estado: String) =
            if (estado != "andamento" && estado != "semConexao") destinos
            else destinos.map { if (it.key == "familia") it.copy(badge = 1, badgeLabel = "1 convite com falha") else it }

        private val PAINEL = (1..12).map { "RF-INI-PAINEL-%03d".format(it) }

        val casos = listOf(
            Caso(PAINEL + listOf("RF-INI-RESUMO-001", "RF-INI-RESUMO-002", "RF-INI-RESUMO-005", "RF-INI-RESUMO-008"), "painel-andamento", "andamento", todos),
            Caso(listOf("RF-INI-PASSOS-004", "RF-INI-PAINEL-009"), "painel-vazio", "vazio", todos),
            Caso(listOf("RF-INI-PASSOS-004"), "painel-guia-alimentacao", "guiaAlimentacao", agir = { it("Alimentação") }),
            Caso(listOf("RF-INI-PASSOS-004"), "painel-guia-saude", "guiaSaude", agir = { it("Saúde") }),
            Caso(listOf("RF-INI-PAINEL-011"), "painel-acima-da-meta", "acimaDaMeta"),
            Caso(listOf("RF-INI-PAINEL-004"), "painel-treino-em-andamento", "treinoEmAndamento"),
            Caso(listOf("RF-INI-PAINEL-007", "RF-INI-PAINEL-008", "RF-INI-PAINEL-009"), "painel-feito", "feito", todos),
            Caso(listOf("RF-INI-PAINEL-008"), "painel-sequencia-zerada", "sequenciaZerada"),
            Caso(listOf("RF-INI-RESUMO-007"), "painel-erro-saude", "erroSaude", listOf(Tamanho.compact, Tamanho.expanded)),
            Caso(listOf("RF-INI-RESUMO-007"), "painel-sem-conexao", "semConexao", semConexao = true),
            Caso(listOf("RF-INI-RESUMO-007"), "painel-carregando", "carregando", listOf(Tamanho.compact, Tamanho.expanded)),
        )

        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0}")
        fun variantes(): List<Array<Any>> =
            casos.flatMap { c -> c.tamanhos.flatMap { t -> listOf(false, true).map { e -> arrayOf<Any>(Variante(c, t, e)) } } }
    }
}
