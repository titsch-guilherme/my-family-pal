package com.myfamilypal.feature.home.capturas

import android.provider.Settings
import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.testing.FakeSessionProvider
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.junit4.ComposeContentTestRule
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performScrollTo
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
import com.myfamilypal.core.designsystem.components.MfpSessionBar
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.HomeShortcuts
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.navigation.MfpDestination
import com.myfamilypal.core.navigation.ShortcutOption
import com.myfamilypal.core.networking.FixedConnectivity
import com.myfamilypal.feature.home.adapters.inbound.HomeActions
import com.myfamilypal.feature.home.adapters.inbound.HomeLaunched
import com.myfamilypal.feature.home.adapters.inbound.HomeScreen
import com.myfamilypal.feature.home.adapters.inbound.HomeTags
import com.myfamilypal.feature.home.adapters.inbound.HomeViewModel
import com.myfamilypal.feature.home.adapters.inbound.PanelTags
import com.myfamilypal.feature.home.domain.HomeClock
import com.myfamilypal.feature.home.domain.HomeContext
import com.myfamilypal.feature.home.domain.HomeGateway
import com.myfamilypal.feature.home.fake.FakeHomeGateway
import com.myfamilypal.feature.home.fake.InMemoryHomeStore
import com.myfamilypal.feature.home.openIn
import java.time.Instant
import java.time.LocalDateTime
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
    /** Time on the device when it is not the state's. */
    val hora: LocalDateTime? = null,
    /** Shortcuts the shell gives the Home: the chosen ones or the default. */
    val atalhos: List<ShortcutOption> = emptyList(),
    /** Whoever is using the app, when it is not Guilherme. */
    val pessoa: HomeContext? = null,
    /** What the app shows between the Home and the navigation. */
    val cartao: (@Composable () -> Unit)? = null,
    /** What the member does before the capture. */
    val agir: Passos.() -> Unit = {},
) {
    override fun toString() = rfs.joinToString("") { "[$it]" } + " " + id
}

/** The Home on screen, for the steps of a [Caso]. */
class Passos(private val compose: ComposeContentTestRule, private val vm: HomeViewModel, private val clock: Relogio) {
    /** Taps [text] inside the part of the screen with [tag]. */
    fun tocar(text: String, tag: String) {
        compose.onNode(hasText(text) and hasAnyAncestor(hasTestTag(tag)), useUnmergedTree = true).performScrollTo().performClick()
        compose.waitForIdle()
    }
    fun mostrar(tag: String) = compose.onNodeWithTag(tag).performScrollTo()
    /** Leaves and opens the Home again. */
    fun reabrir() = vm.refresh()
    fun passar(minutos: Long) {
        clock.agora = clock.agora.plusMinutes(minutos)
        vm.tick()
    }
}

/** The device's clock; 18:42 is the time of the kept data in the prototype ("mostrando dados de 18:42"). */
class Relogio(var agora: LocalDateTime) : HomeClock {
    override fun now() = agora
    override fun millis() = now().toLocalDate().atTime(18, 42).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli()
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
        val clock = Relogio(v.caso.hora ?: FakeHomeGateway.timeOf(estado))
        val sample = FakeHomeGateway(estado)
        val gateway = v.caso.pessoa?.let { person -> object : HomeGateway by sample { override suspend fun myContext() = MfpResult.Success(person) } } ?: sample
        val vm = HomeViewModel(gateway, preferences, InMemoryHomeStore(), connectivity, clock, FakeSessionProvider(Session("U-GUILHERME", "F-SILVA", "admin", displayName = "Guilherme Silva")), { openIn(estado) })
        var offline by mutableIntStateOf(0)
        compose.setContent {
            MfpTheme(darkTheme = v.escuro) {
                MfpNavigationSuite(destinations = destinosDe(estado), selected = "inicio", onSelect = {}, showTabBar = true) {
                    Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) {
                        val ui by vm.uiState.collectAsStateWithLifecycle()
                        LaunchedEffect(Unit) { vm.open(HomeLaunched()) }
                        // As in MfpApp: on a screen with no dock, the card takes its place at the end of the content.
                        Column {
                            Box(Modifier.weight(1f)) {
                                HomeScreen(ui, v.caso.atalhos, HomeActions(dismissNotice = vm::dismissNotice, dismissGuide = vm::dismissGuide, offlineAction = { offline++ }), offlineMessage = offline)
                            }
                            v.caso.cartao?.invoke()
                        }
                    }
                }
            }
        }
        compose.waitForIdle()
        if (v.caso.semConexao) connectivity.set(false)
        compose.waitForIdle()
        v.caso.agir(Passos(compose, vm, clock))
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

        private fun atalhos(escolhidos: List<String>?, maxBar: Int = 5) = HomeShortcuts.resolve(escolhidos, MfpDestination.defaultOrder, maxBar)

        /** The workout in progress as the prototype draws it. In the app the card comes from `feature:workouts`, which this module does not see. */
        private val cartaoDoTreino: @Composable () -> Unit = {
            MfpSessionBar("Puxar 1", "12:04", "Exercício 3 de 7", "Continuar", "Treino em andamento", onClick = {})
        }

        private val PAINEL = (1..12).map { "RF-INI-PAINEL-%03d".format(it) }

        val casos = listOf(
            Caso(PAINEL + listOf("RF-INI-RESUMO-001", "RF-INI-RESUMO-002", "RF-INI-RESUMO-005", "RF-INI-RESUMO-008"), "painel-andamento", "andamento", todos),
            Caso(listOf("RF-INI-PASSOS-004", "RF-INI-PAINEL-009"), "painel-vazio", "vazio", todos),
            Caso(listOf("RF-INI-PASSOS-004"), "painel-guia-alimentacao", "guiaAlimentacao", agir = { tocar("Alimentação", HomeTags.STEPS) }),
            Caso(listOf("RF-INI-PASSOS-004"), "painel-guia-saude", "guiaSaude", agir = { tocar("Saúde", HomeTags.STEPS) }),
            Caso(listOf("RF-INI-PAINEL-011"), "painel-acima-da-meta", "acimaDaMeta"),
            Caso(listOf("RF-INI-PAINEL-004"), "painel-treino-em-andamento", "treinoEmAndamento", cartao = cartaoDoTreino),
            Caso(listOf("RF-INI-PAINEL-007", "RF-INI-PAINEL-008", "RF-INI-PAINEL-009"), "painel-feito", "feito", todos),
            Caso(listOf("RF-INI-PAINEL-008"), "painel-sequencia-zerada", "sequenciaZerada"),
            Caso(listOf("RF-INI-RESUMO-007"), "painel-erro-saude", "erroSaude", listOf(Tamanho.compact, Tamanho.expanded)),
            Caso(listOf("RF-INI-RESUMO-007"), "painel-sem-conexao", "semConexao", semConexao = true),
            Caso(listOf("RF-INI-RESUMO-007"), "painel-carregando", "carregando", listOf(Tamanho.compact, Tamanho.expanded)),
            // Evidence of flows the prototype does not draw (`so_evidencia` in the roteiro): not compared with it.
            Caso(listOf("RF-INI-RESUMO-002"), "painel-aviso-dispensado", "andamento") { tocar("Dispensar", HomeTags.NOTICE) },
            Caso(listOf("RF-INI-RESUMO-002"), "painel-convite-resolvido", "avisoDispensado"),
            Caso(listOf("RF-INI-RESUMO-002"), "painel-aviso-nao-volta", "avisoDispensado") {
                tocar("Dispensar", HomeTags.NOTICE)
                reabrir()
            },
            Caso(listOf("RF-INI-PASSOS-003"), "painel-guia-dispensado", "vazio") {
                tocar("Dispensar", HomeTags.STEPS)
                reabrir()
            },
            Caso(listOf("RF-INI-PASSOS-003"), "painel-guia-da-outra-administradora", "guiaAlimentacao", pessoa = HomeContext("Marina", "F-SILVA", "M-MARINA", isAdmin = true)),
            Caso(listOf("RF-INI-RESUMO-001"), "painel-em-lisboa", "nadaPendente", hora = LocalDateTime.ofInstant(Instant.parse("2026-12-08T09:00:00Z"), ZoneId.of("Europe/Lisbon"))),
            Caso(listOf("RF-INI-RESUMO-001"), "painel-virada-da-saudacao", "nadaPendente", hora = LocalDateTime.of(2026, 12, 8, 11, 59)) { passar(minutos = 1) },
            Caso(listOf("RF-INI-RESUMO-002", "RF-INI-PASSOS-004"), "painel-nada-pendente", "nadaPendente"),
            Caso(listOf("RF-INI-RESUMO-001"), "painel-de-madrugada", "nadaPendente", hora = LocalDateTime.of(2026, 12, 8, 3, 0)),
            Caso(listOf("RF-INI-ATALHO-001", "RF-INI-ATALHO-002"), "painel-com-atalhos", "comAtalhos", listOf(Tamanho.compact, Tamanho.expanded), atalhos = atalhos(FakeHomeGateway.SHORTCUTS["comAtalhos"])) { mostrar(HomeTags.SHORTCUTS) },
            Caso(listOf("RF-INI-ATALHO-003"), "painel-atalhos-padrao", "comAtalhos", atalhos = atalhos(null, maxBar = 3)) { mostrar(HomeTags.SHORTCUTS) },
            Caso(listOf("RF-INI-RESUMO-007"), "painel-acao-sem-conexao", "acaoSemConexao", semConexao = true) { tocar("Gerar cardápio", PanelTags.MENU_TODAY) },
        )

        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0}")
        fun variantes(): List<Array<Any>> =
            casos.flatMap { c -> c.tamanhos.flatMap { t -> listOf(false, true).map { e -> arrayOf<Any>(Variante(c, t, e)) } } }
    }
}
