package com.myfamilypal.feature.goals.capturas

import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.performClick
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusManager
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.test.junit4.createComposeRule
import com.github.takahirom.roborazzi.ExperimentalRoborazziApi
import com.github.takahirom.roborazzi.captureScreenRoboImage
import com.myfamilypal.core.designsystem.components.LocalMfpAboveNavigation
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpNavGlyphs
import com.myfamilypal.core.designsystem.components.MfpNavigationSuite
import com.myfamilypal.core.designsystem.components.MfpSessionBar
import com.myfamilypal.core.designsystem.components.MfpSessionBarStyle
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpDestinationMember
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.goals.adapters.inbound.AssessmentChoice
import com.myfamilypal.feature.goals.adapters.inbound.AssessmentRoute
import com.myfamilypal.feature.goals.adapters.inbound.AssessmentStep
import com.myfamilypal.feature.goals.adapters.inbound.AssessmentViewModel
import com.myfamilypal.feature.goals.adapters.inbound.GoalDetailRoute
import com.myfamilypal.feature.goals.adapters.inbound.GoalsRoute
import com.myfamilypal.feature.goals.adapters.inbound.GoalsViewModel
import com.myfamilypal.feature.goals.adapters.inbound.MeasureDetailRoute
import com.myfamilypal.feature.goals.adapters.inbound.MeasurementsRoute
import com.myfamilypal.feature.goals.adapters.inbound.MeasurementsViewModel
import com.myfamilypal.feature.goals.adapters.inbound.ProgressViewModel
import com.myfamilypal.feature.goals.fake.FakeHealthGateway
import com.myfamilypal.feature.goals.fake.FakeHealthGateway.FakeState
import com.myfamilypal.feature.goals.application.HealthUseCases
import com.myfamilypal.feature.goals.domain.GoalStatus
import com.myfamilypal.feature.goals.domain.GoalType
import com.myfamilypal.feature.goals.domain.Sex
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
import java.time.LocalDate
import java.util.Locale

/** Screen sizes of the roteiro (same widths as comparar-design.cjs) and a fixed density (2x). */
enum class Tamanho(val qualifiers: String) {
    compact("w390dp-h844dp-port"),
    medium("w673dp-h841dp-port"),
    expanded("w1024dp-h768dp-land"),
}

/** The health data of a capture: the seed, its gateway and use cases. */
class Mundo(val state: FakeState) {
    val gateway = FakeHealthGateway(state)
    val useCases = HealthUseCases(gateway) { state.today }

    init {
        // The member chosen in a section of Saúde is shared by the screens (RN-APP-NAV-008): each capture starts without one.
        MfpDestinationMember.select(null)
    }
}

/**
 * A state of the module 03 `roteiro-de-captura.json` (ADR-0044). The name cites the RFs, like the other tests; `id` is
 * the roteiro's. `montar` builds the screen with its ViewModel and returns the action that leads to the state.
 */
class Caso(
    val rfs: List<String>,
    val id: String,
    val montar: (Mundo) -> Pair<@Composable () -> Unit, () -> Unit>,
    val abas: Boolean = false,
    val tamanhos: List<Tamanho> = listOf(Tamanho.compact),
    val preparar: (FakeState) -> Unit = {},
    val viewer: String = "guilherme",
    val cartao: (@Composable () -> Unit)? = null,
    /** Ends with a tap on "Voltar". */
    val voltar: Boolean = false,
    val fontScale: Float = 1f,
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
            RuntimeEnvironment.setFontScale(v.caso.fontScale)
            Locale.setDefault(Locale.forLanguageTag("pt-BR"))
            base.evaluate()
        }
    }
}

private object SemNavegacao : MfpNavigator {
    override fun navigate(route: MfpRoute) = Unit
    override fun back() = Unit
}

/**
 * Native captures of module 03 on Android (ADR-0044): every Objetivos, Progresso and AvaliacaoCorporal state of the
 * roteiro with the in-memory health gateway (the prototypes' data, "today" = 8 Dec 2026), inside the app frame with
 * Saúde selected (TabBar on the main lists, the rail from medium on), light and dark. Records
 * build/outputs/roborazzi/and-<id>-<size>[-escuro].png with `-Proborazzi.test.record=true`.
 */
@OptIn(ExperimentalRoborazziApi::class)
@RunWith(ParameterizedRobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36])
class GoalsScreenshotTest(private val v: Variante) {
    private val compose = createComposeRule()

    @get:Rule
    val regras: RuleChain = RuleChain.outerRule(QualifiersRule(v)).around(compose)

    @Test
    fun captura() {
        MfpDestinationMember.select(null) // shared by the process: without this the member of the previous capture stays selected
        val state = FakeState.seed(viewerId = v.caso.viewer)
        v.caso.preparar(state)
        val (tela, agir) = v.caso.montar(Mundo(state))
        var foco: FocusManager? = null
        compose.setContent {
            foco = LocalFocusManager.current
            CompositionLocalProvider(LocalMfpNavigator provides SemNavegacao, LocalMfpAboveNavigation provides v.caso.cartao) {
                MfpTheme(darkTheme = v.escuro) {
                    MfpNavigationSuite(destinations = destinos, selected = "saude", onSelect = {}, showTabBar = v.caso.abas) {
                        Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) { tela() }
                    }
                }
            }
        }
        compose.waitForIdle()
        compose.runOnIdle { agir() }
        compose.waitForIdle()
        if (v.caso.voltar) compose.onNodeWithContentDescription("Voltar").performClick()
        compose.mainClock.autoAdvance = false
        compose.runOnIdle { foco?.clearFocus() }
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

        private fun objetivos(member: String? = null, agir: GoalsViewModel.() -> Unit = {}): (Mundo) -> Pair<@Composable () -> Unit, () -> Unit> = { m ->
            val vm = GoalsViewModel(m.useCases)
            Pair({ GoalsRoute(member, vm) }, { vm.agir() })
        }

        private fun objetivo(goalId: String, member: String? = null, agir: ProgressViewModel.() -> Unit = {}): (Mundo) -> Pair<@Composable () -> Unit, () -> Unit> = { m ->
            val vm = ProgressViewModel(m.useCases)
            Pair({ GoalDetailRoute(goalId, member, vm) }, { vm.agir() })
        }

        private fun medida(measureId: String, agir: ProgressViewModel.() -> Unit = {}): (Mundo) -> Pair<@Composable () -> Unit, () -> Unit> = { m ->
            val vm = ProgressViewModel(m.useCases)
            Pair({ MeasureDetailRoute(measureId, null, vm) }, { vm.agir() })
        }

        private val medidas: (Mundo) -> Pair<@Composable () -> Unit, () -> Unit> = { m ->
            val vm = MeasurementsViewModel(m.useCases)
            Pair({ MeasurementsRoute(null, vm) }, {})
        }

        private fun avaliacao(member: String? = null, agir: AssessmentViewModel.() -> Unit = {}): (Mundo) -> Pair<@Composable () -> Unit, () -> Unit> = { m ->
            val vm = AssessmentViewModel(m.useCases)
            Pair({ AssessmentRoute(member, vm) }, { vm.agir() })
        }

        private val dobras3: AssessmentViewModel.() -> Unit = {
            next()
            update { it.copy(values = mapOf("skinfold-chest" to "12,0", "skinfold-abdominal" to "22,5", "skinfold-thigh" to "15,0")) }
        }

        /** Without the waist goal (criarValores, semObjetivo: the prototype creates and suggests it). */
        private val semCintura: (FakeState) -> Unit = { s -> s.goals.removeAll { it.id == "g-waist" } }

        /**
         * The workout in progress above the dock (RF-SAU-EXECUCAO-015), with the prototype's data: the card comes from
         * `feature:workouts`, which this module does not see. Its texts are proved by RfSauExecucao015Test.
         */
        private fun cartao(time: String, style: MfpSessionBarStyle): @Composable () -> Unit = {
            MfpSessionBar("Puxar 1", time, "Exercício 3 de 7", "Continuar", "Treino em andamento", onClick = {}, style = style)
        }

        val casos = listOf(
            // ------------------------------------------------------------------ Objetivos
            Caso(listOf("RF-SAU-OBJETIVO-001"), "objetivos-lista", objetivos(), abas = true, tamanhos = todos),
            Caso(listOf("RF-SAU-OBJETIVO-001"), "objetivos-vazio", objetivos { selectMember("marina") }, abas = true),
            Caso(listOf("RF-SAU-OBJETIVO-002"), "objetivos-criar-tipo", objetivos { startCreate() }),
            Caso(listOf("RF-SAU-OBJETIVO-002"), "objetivos-criar-medida", objetivos {
                startCreate()
                updateCreate { it.copy(type = GoalType.BodyMeasure, measureId = "circumference-waist") }
                next()
            }),
            Caso(listOf("RF-SAU-OBJETIVO-002"), "objetivos-criar-valores", objetivos {
                startCreate()
                updateCreate { it.copy(type = GoalType.BodyMeasure, measureId = "circumference-waist") }
                next()
                next()
                updateCreate { it.copy(target = "86", deadline = LocalDate.of(2027, 2, 28)) }
            }, preparar = semCintura),
            Caso(listOf("RF-SAU-OBJETIVO-002"), "objetivos-criado", objetivos {
                startCreate()
                updateCreate { it.copy(type = GoalType.BodyMeasure, measureId = "circumference-waist") }
                next()
                next()
                updateCreate { it.copy(target = "86", deadline = LocalDate.of(2027, 2, 28)) }
                submitCreate("Reduzir a cintura para 86 cm")
            }, abas = true, preparar = { s -> s.goals.removeAll { it.id == "g-waist" || it.id == "g-swim-2k" } }),
            // The list of the prototype without the goal that left it.
            Caso(listOf("RF-SAU-OBJETIVO-005"), "objetivos-arquivado", objetivos { archive("g-archive") }, abas = true, preparar = { s ->
                s.goals.add(s.goals.first { it.id == "g-waist" }.copy(id = "g-archive"))
            }),
            Caso(listOf("RF-SAU-OBJETIVO-005"), "objetivos-alvo-atingido", objetivos { openGoal("g-swim-2k") }, abas = true),
            Caso(listOf("RF-SAU-OBJETIVO-004"), "objetivos-acoes", objetivos { openActions("g-weight") }, abas = true),
            Caso(listOf("RF-SAU-OBJETIVO-004"), "objetivos-editar", objetivos { startEdit("g-weight") }),
            Caso(listOf("RF-SAU-OBJETIVO-004"), "objetivos-editar-descartar", objetivos { startEdit("g-weight"); updateEdit { it.copy(target = "77") } }, voltar = true),
            Caso(listOf("RF-SAU-OBJETIVO-001", "RF-SAU-OBJETIVO-005"), "objetivos-concluidos", objetivos { selectTab(GoalStatus.Completed) }, abas = true),
            Caso(listOf("RF-SAU-OBJETIVO-001"), "objetivos-arquivados", objetivos { selectTab(GoalStatus.Archived) }, abas = true),
            Caso(listOf("RF-SAU-OBJETIVO-006"), "objetivos-excluir", objetivos { requestDelete("g-weight") }, abas = true),
            Caso(listOf("RF-SAU-OBJETIVO-006"), "objetivos-excluir-simples", objetivos { requestDelete("g-waist") }, abas = true, preparar = { s ->
                // Only the starting entry of the waist (the prototype's "Reduzir a cintura para 86 cm" with one entry).
                s.entries.removeAll { it.metric.key == "circumference-waist" && it.id != "e-waist-start" }
            }),
            Caso(listOf("RF-SAU-OBJETIVO-007"), "objetivos-dependente", objetivos("theo"), abas = true),
            Caso(listOf("RF-SAU-OBJETIVO-007"), "objetivos-aviso-dependente", objetivos("theo") { startCreate() }, abas = true),
            // DEC-643: Marina sees Guilherme's goals; Theo, with an account of his own, sees only his.
            Caso(listOf("RF-SAU-OBJETIVO-001"), "objetivos-outro-adulto", objetivos("guilherme"), abas = true, viewer = "marina"),
            Caso(listOf("RF-SAU-OBJETIVO-007"), "objetivos-dependente-proprio", objetivos(), abas = true, viewer = "theo"),
            Caso(listOf("RF-SAU-EXECUCAO-015"), "objetivos-treino-em-andamento", objetivos(), abas = true,
                tamanhos = listOf(Tamanho.compact, Tamanho.expanded), cartao = cartao("12:04", MfpSessionBarStyle.Running)),
            Caso(listOf("RF-SAU-EXECUCAO-015"), "objetivos-treino-descanso", objetivos(), abas = true,
                cartao = cartao("Descanso 0:45", MfpSessionBarStyle.Rest)),
            Caso(listOf("RF-SAU-EXECUCAO-015"), "objetivos-treino-letra-grande", objetivos(), abas = true,
                cartao = cartao("Descanso 0:45", MfpSessionBarStyle.Rest), fontScale = 2f),
            Caso(listOf("RF-SAU-EXECUCAO-015"), "objetivos-aviso-com-treino", objetivos { archive("g-archive") }, abas = true, tamanhos = listOf(Tamanho.compact, Tamanho.expanded),
                cartao = cartao("12:04", MfpSessionBarStyle.Running), preparar = { s -> s.goals.add(s.goals.first { it.id == "g-waist" }.copy(id = "g-archive")) }),
            // ------------------------------------------------------------------ Progresso
            Caso(listOf("RF-SAU-PROGRESSO-002", "RF-SAU-PROGRESSO-005"), "progresso-medidas", medidas, abas = true, tamanhos = todos),
            Caso(listOf("RF-SAU-OBJETIVO-003", "RF-SAU-PROGRESSO-002"), "progresso-objetivo", objetivo("g-weight")),
            Caso(listOf("RF-SAU-OBJETIVO-003", "RF-SAU-PROGRESSO-002"), "progresso-foco", objetivo("g-weight") { focus(4) }),
            Caso(listOf("RF-SAU-OBJETIVO-003", "RF-SAU-PROGRESSO-002"), "progresso-tabela", objetivo("g-weight") { toggleTable() }),
            Caso(listOf("RF-SAU-PROGRESSO-002"), "progresso-um-registro", objetivo("g-weight"), preparar = { s ->
                // Only the starting value: 85,4 kg today.
                s.entries.removeAll { it.metric.key == "body-weight" && it.id != "e-weight-start" }
                val start = s.entries.indexOfFirst { it.id == "e-weight-start" }
                s.entries[start] = s.entries[start].copy(value = 85.4, date = s.today)
                val g = s.goals.indexOfFirst { it.id == "g-weight" }
                s.goals[g] = s.goals[g].copy(initialValue = 85.4, initialDate = s.today)
                s.goals.removeAll { it.id == "g-weight-82" }
            }),
            Caso(listOf("RF-SAU-PROGRESSO-001"), "progresso-registrar", objetivo("g-weight") {
                openRecord()
                updateForm { it.copy(value = "80,9") }
            }),
            Caso(listOf("RF-SAU-PROGRESSO-001"), "progresso-registrado", objetivo("g-weight") {
                openRecord()
                updateForm { it.copy(value = "80,9") }
                saveRecord()
            }),
            Caso(listOf("RF-SAU-PROGRESSO-001"), "progresso-erro", objetivo("g-weight") {
                openRecord()
                updateForm { it.copy(value = "0", date = LocalDate.of(2026, 12, 11)) }
            }),
            Caso(listOf("RF-SAU-PROGRESSO-003"), "progresso-registro", objetivo("g-weight") { openEntry("e-weight-dec1") }),
            Caso(listOf("RF-SAU-PROGRESSO-003"), "progresso-partida", objetivo("g-weight") { openEntry("e-weight-start") }),
            Caso(listOf("RF-SAU-PROGRESSO-004"), "progresso-excluir", objetivo("g-weight") {
                openEntry("e-weight-dec1")
                requestDeleteEntry()
            }),
            Caso(listOf("RF-SAU-PROGRESSO-005"), "progresso-sem-objetivo", medida("circumference-waist"), preparar = semCintura),
            Caso(listOf("RF-SAU-PROGRESSO-006"), "progresso-dependente", objetivo("g-theo-swim", "theo")),
            Caso(listOf("RF-SAU-PROGRESSO-006"), "progresso-dependente-conta", objetivo("g-theo-swim"), viewer = "theo"),
            Caso(listOf("RF-SAU-OBJETIVO-007"), "progresso-acoes-dependente", objetivo("g-theo-swim", "theo") { openActions("g-theo-swim") }),
            // ------------------------------------------------------------------ AvaliacaoCorporal
            Caso(listOf("RF-SAU-PROGRESSO-007"), "avaliacao-corporal-protocolo", avaliacao(), tamanhos = todos),
            Caso(listOf("RF-SAU-PROGRESSO-007"), "avaliacao-corporal-dobras3", avaliacao(agir = dobras3)),
            Caso(listOf("RF-SAU-PROGRESSO-007"), "avaliacao-corporal-erro-faixa", avaliacao {
                dobras3()
                update { it.copy(values = it.values + ("skinfold-abdominal" to "95")) }
            }),
            Caso(listOf("RF-SAU-PROGRESSO-008"), "avaliacao-corporal-perfil", avaliacao {
                dobras3()
                // Guilherme's health profile, as the prototype draws it: male, born 14 Mar 1996 (RF-SAU-PROGRESSO-008 C03).
                update { it.copy(step = AssessmentStep.Profile, profileSex = Sex.Male, birthDate = LocalDate.of(1996, 3, 14)) }
            }),
            Caso(listOf("RF-SAU-PROGRESSO-007"), "avaliacao-corporal-confirmar", avaliacao {
                dobras3()
                requestSave()
            }),
            Caso(listOf("RF-SAU-PROGRESSO-008"), "avaliacao-corporal-resultado", avaliacao { showResult("a-dec8") }),
            Caso(listOf("RF-SAU-PROGRESSO-007"), "avaliacao-corporal-circunferencias", avaliacao {
                update {
                    it.copy(
                        choice = AssessmentChoice.Circumferences,
                        values = mapOf(
                            "circumference-neck" to "39,0", "circumference-shoulders" to "118,0", "circumference-chest" to "101,5",
                            "circumference-waist" to "90,5", "circumference-abdomen" to "93,0", "circumference-hips" to "100,0",
                            "circumference-arm-relaxed-right" to "34,5", "circumference-arm-relaxed-left" to "34,0",
                            "circumference-arm-flexed-right" to "38,0", "circumference-arm-flexed-left" to "37,5",
                            "circumference-thigh-right" to "58,5", "circumference-thigh-left" to "58,0",
                        ),
                    )
                }
                next()
            }),
            Caso(listOf("RF-SAU-PROGRESSO-007", "RF-SAU-PROGRESSO-008"), "avaliacao-corporal-dependente", avaliacao("theo") {
                update {
                    it.copy(
                        choice = AssessmentChoice.Custom,
                        customIds = listOf("circumference-waist", "circumference-arm-relaxed-right"),
                        values = mapOf("circumference-waist" to "62,0", "circumference-arm-relaxed-right" to "22,5"),
                    )
                }
                next()
            }),
            Caso(listOf("RF-SAU-PROGRESSO-008"), "avaliacao-corporal-excluir", avaliacao {
                showResult("a-dec8")
                requestDelete()
            }),
        )

        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0}")
        fun variantes(): List<Array<Any>> =
            casos.flatMap { c -> c.tamanhos.flatMap { t -> listOf(false, true).map { e -> arrayOf<Any>(Variante(c, t, e)) } } }
    }
}
