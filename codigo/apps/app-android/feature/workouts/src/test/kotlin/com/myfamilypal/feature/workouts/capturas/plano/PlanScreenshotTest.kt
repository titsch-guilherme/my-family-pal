package com.myfamilypal.feature.workouts.capturas.plano

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import com.github.takahirom.roborazzi.ExperimentalRoborazziApi
import com.github.takahirom.roborazzi.captureScreenRoboImage
import com.myfamilypal.core.testing.SimulatedKeyboard
import com.myfamilypal.core.designsystem.components.LocalMfpOnline
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpNavGlyphs
import com.myfamilypal.core.designsystem.components.MfpNavigationSuite
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.DestinationSections
import com.myfamilypal.core.navigation.LocalDestinationSections
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.capturas.LYING_KEYBOARD
import com.myfamilypal.feature.workouts.capturas.KeyboardPlace
import com.myfamilypal.feature.workouts.domain.TimerMode
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.HealthWorld
import com.myfamilypal.feature.workouts.R
import com.myfamilypal.feature.workouts.onlyFinds
import com.myfamilypal.feature.workouts.adapters.inbound.EquipmentChip
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseCreateRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseCreateViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseDetailRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseDetailViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseHistoryRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseHistoryViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseLibraryRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseLibraryViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.Load
import com.myfamilypal.feature.workouts.adapters.inbound.MuscleChip
import com.myfamilypal.feature.workouts.adapters.inbound.PlansUi
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutPlansRoute
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutPlansViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsPlanViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutEditRoute
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutEditViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsRoute
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.BOX_STEP_UP
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.LEGS1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.LEG_CURL
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.LEG_PRESS
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.MARINA
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULLOVER
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.STRENGTH_PLAN
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.THEO
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.WHOLE_BODY_PLAN
import com.myfamilypal.feature.workouts.application.PlanReturn
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.ExerciseVideo
import com.myfamilypal.feature.workouts.domain.LoggedSet
import java.time.LocalDate
import java.util.Locale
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
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.test.junit4.ComposeContentTestRule
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.hasScrollAction
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performTouchInput

/** Screen sizes of the roteiro (the same widths as comparar-design.cjs), fixed density (2x). */
enum class PlanSize(val qualifiers: String) {
    compact("w390dp-h844dp-port"),
    medium("w673dp-h841dp-port"),
    expanded("w1024dp-h768dp-land"),
}

/** A screen under test: its content and what to do on it once loaded (the state of the roteiro). */
class PlanScreen(val content: @Composable () -> Unit, val act: () -> Unit = {})

/**
 * One state of `roteiro-de-captura.json` of module 03 (ADR-0044). The name cites the RFs, like the other tests, so the
 * audit links the result to the RF; `id` is the roteiro's.
 */
class PlanCase(
    val rfs: List<String>,
    val id: String,
    val build: (HealthWorld) -> PlanScreen,
    /** Destination screen (Treinos): TabBar in compact, rail from medium. Otherwise a detail screen: rail only. */
    val destination: Boolean = false,
    val prepare: (HealthWorld) -> Unit = {},
    val sizes: List<PlanSize> = listOf(PlanSize.compact),
    val locale: Locale = Locale.forLanguageTag("pt-BR"),
    /** The scenario the capture proves, when the name of the state does not say it. */
    val scenario: String? = null,
    /** What the person does on the screen before the capture (a drag), after [PlanScreen.act]. */
    val gesture: (ComposeContentTestRule.() -> Unit)? = null,
    /** The phone on its side (800 x 360), as the prototype draws it: one image, kept as compact in the roteiro. */
    val lying: Boolean = false,
    val online: Boolean = true,
) {
    override fun toString() = rfs.joinToString("") { "[$it]" } + " " + listOfNotNull(scenario, id).joinToString(" - ")
}

class PlanVariant(val case: PlanCase, val size: PlanSize, val dark: Boolean) {
    /** `<platform>-<id>-<size>[-escuro]`, the convention the audit imports. */
    val file get() = "and-${case.id}-${size.name}" + if (dark) "-escuro" else ""
    override fun toString() = "$case ${size.name}" + if (dark) " escuro" else ""
}

class PlanQualifiersRule(private val v: PlanVariant) : TestRule {
    override fun apply(base: Statement, description: Description) = object : Statement() {
        override fun evaluate() {
            val before = Locale.getDefault()
            val locale = v.case.locale
            RuntimeEnvironment.setQualifiers("${locale.language}-r${locale.country}-${if (v.case.lying) "w800dp-h360dp-land" else v.size.qualifiers}-${if (v.dark) "night" else "notnight"}-xhdpi")
            Locale.setDefault(locale)
            try {
                base.evaluate()
            } finally {
                Locale.setDefault(before)
            }
        }
    }
}

private object NoNavigation : MfpNavigator {
    override fun navigate(route: MfpRoute) = Unit
    override fun back() = Unit
}

/**
 * Native captures of BibliotecaExercicios and TreinosPlano (module 03, ADR-0044) with the in-memory store seeded like
 * the prototypes (8 December 2026). Records build/outputs/roborazzi/and-<id>-<size>[-escuro].png with
 * `-Proborazzi.test.record=true`.
 */
@OptIn(ExperimentalRoborazziApi::class)
@RunWith(ParameterizedRobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36])
class PlanScreenshotTest(private val v: PlanVariant) {
    private val compose = createComposeRule()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(PlanQualifiersRule(v)).around(compose)

    @Test
    fun capture() {
        val world = HealthWorld()
        v.case.prepare(world)
        val screen = v.case.build(world)
        compose.setContent {
            val res = androidx.compose.ui.platform.LocalContext.current.resources
            val sections = DestinationSections(
                res.getString(R.string.navigation_health_sections),
                listOf(
                    DestinationSections.Item(res.getString(R.string.nav_workouts_section), MfpRoute.Workouts, selected = true),
                    DestinationSections.Item(res.getString(R.string.nav_goals), MfpRoute.Workouts, selected = false),
                    DestinationSections.Item(res.getString(R.string.nav_measurements), MfpRoute.Workouts, selected = false),
                ),
            )
            CompositionLocalProvider(LocalMfpNavigator provides NoNavigation, LocalDestinationSections provides sections.takeIf { v.case.destination }, LocalMfpOnline provides v.case.online) {
                MfpTheme(darkTheme = v.dark) {
                    MfpNavigationSuite(destinations = destinations, selected = "saude", onSelect = {}, showTabBar = v.case.destination) {
                        Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) { screen.content() }
                    }
                    if (v.case.lying) KeyboardPlace()
                }
            }
        }
        compose.waitForIdle()
        compose.mainClock.autoAdvance = false
        compose.runOnIdle { screen.act() }
        settle()
        v.case.gesture?.let { it(compose); settle() }
        captureScreenRoboImage("build/outputs/roborazzi/${v.file}.png")
    }

    private fun settle() = repeat(4) {
        compose.mainClock.advanceTimeBy(500)
        ShadowLooper.idleMainLooper()
    }

    companion object {
        private val destinations = listOf(
            MfpNavGlyphs.destination("inicio", "Início", MfpNavGlyphs.HOME),
            MfpNavGlyphs.destination("alimentacao", "Alimentação", MfpNavGlyphs.FOOD, MfpModule.Alimentacao),
            MfpNavGlyphs.destination("saude", "Saúde", MfpNavGlyphs.HEALTH, MfpModule.Saude),
            MfpNavGlyphs.destination("assistente", "Assistente", MfpNavGlyphs.ASSISTANT, MfpModule.Assistente),
            MfpNavGlyphs.destination("familia", "Família", MfpNavGlyphs.FAMILY),
        )

        private fun exerciseId(w: HealthWorld, workout: String, exercise: String) = w.workout(workout).exercises.first { it.exerciseId == exercise }.id

        private fun library(route: MfpRoute.ExerciseLibrary, act: ExerciseLibraryViewModel.(HealthWorld) -> Unit = {}): (HealthWorld) -> PlanScreen = { w ->
            val vm = ExerciseLibraryViewModel(w.exercises, w.workouts)
            PlanScreen({ ExerciseLibraryRoute(route, vm) }, { vm.act(w) })
        }

        private fun videoSheet(link: String, save: Boolean = false): (HealthWorld) -> PlanScreen = { w ->
            val vm = ExerciseDetailViewModel(w.exercises)
            PlanScreen({ ExerciseDetailRoute(MfpRoute.ExerciseDetail(PULLOVER, GUILHERME, adding = true), vm) }, { vm.editVideo(); vm.typeVideoLink(link); if (save) vm.saveVideo() })
        }

        private val pickDay3 = MfpRoute.ExerciseLibrary(mode = "pick", workoutId = LEGS1, memberId = GUILHERME)

        private fun ExerciseLibraryViewModel.rowSearch() {
            setQuery("remada")
            toggle("one-arm-dumbbell-row")
            toggle("barbell-bent-over-row")
        }

        private fun plan(memberId: String? = null, act: WorkoutsPlanViewModel.(HealthWorld) -> Unit = {}): (HealthWorld) -> PlanScreen = { w ->
            val vm = WorkoutsPlanViewModel(w.workouts, w.exercises)
            if (memberId != null) vm.load(memberId)
            // The prototypes keep "Dia 3 · Pernas 1" in the segmented of Guilherme's overview.
            PlanScreen({ WorkoutsRoute(vm) }, { if (memberId == null) vm.focusDay(2); vm.act(w) })
        }

        private fun edit(act: WorkoutEditViewModel.() -> Unit = {}): (HealthWorld) -> PlanScreen = { w ->
            val vm = WorkoutEditViewModel(w.workouts)
            PlanScreen({ WorkoutEditRoute(MfpRoute.WorkoutEdit(LEGS1), vm) }, { vm.act() })
        }

        /** Guilherme without workouts or plan (the empty state). */
        private fun emptyPlan(w: HealthWorld) {
            w.store.workouts.values.removeAll { it.memberId == GUILHERME }
            w.store.plans.remove(GUILHERME)
        }

        /** Guilherme without an active plan: Empurrar 1 and the others are free (semPlano). */
        private fun archived(w: HealthWorld) {
            w.store.archive(GUILHERME)
            w.workouts.returnToPlan(PlanReturn.Archived(GUILHERME, "Empurrar, puxar e pernas"))
        }

        private fun plans(act: WorkoutPlansViewModel.(PlansUi) -> Unit = {}): (HealthWorld) -> PlanScreen = { w ->
            val vm = WorkoutPlansViewModel(w.workouts)
            PlanScreen({ WorkoutPlansRoute(MfpRoute.WorkoutPlans(GUILHERME), vm) }, { vm.act((vm.state.value as Load.Ready).value) })
        }

        private fun saved(w: HealthWorld) { w.store.seedSavedPlans() }

        private val all = PlanSize.entries

        val cases = listOf(
            // BibliotecaExercicios
            PlanCase(listOf("RF-SAU-EXERCICIO-001", "RF-SAU-TREINO-003"), "biblioteca-exercicios-lista", library(pickDay3) { rowSearch() }, sizes = all),
            PlanCase(listOf("RF-SAU-EXERCICIO-001"), "biblioteca-exercicios-busca-deitada", library(pickDay3) { rowSearch() }, lying = true, scenario = "C08 Buscar com o celular deitado", gesture = {
                onNode(hasSetTextAction()).performSemanticsAction(SemanticsActions.RequestFocus)
                SimulatedKeyboard.show(LYING_KEYBOARD.value.toInt() * 2)
            }),
            PlanCase(listOf("RF-SAU-EXERCICIO-001"), "biblioteca-exercicios-ingles", library(pickDay3) { setQuery("row"); toggle("one-arm-dumbbell-row"); toggle("barbell-bent-over-row") },
                locale = Locale.US, scenario = "C03 Busca no idioma do app"),
            PlanCase(listOf("RF-SAU-EXERCICIO-001"), "biblioteca-exercicios-filtro", library(pickDay3) {
                toggle("one-arm-dumbbell-row")
                toggle(PULLOVER)
                selectMuscle(MuscleChip.Back)
                toggleEquipment(EquipmentChip.Dumbbells)
            }),
            PlanCase(listOf("RF-SAU-EXERCICIO-001"), "biblioteca-exercicios-filtros", library(pickDay3) {
                toggle("one-arm-dumbbell-row")
                toggle(PULLOVER)
                selectMuscle(MuscleChip.Back)
                toggleEquipment(EquipmentChip.Dumbbells)
                openFilters()
            }, scenario = "C07 Filtros recolhidos"),
            PlanCase(listOf("RF-SAU-TREINO-014"), "biblioteca-exercicios-trocar", { w ->
                library(MfpRoute.ExerciseLibrary(mode = "swap", workoutId = PULL1, workoutExerciseId = exerciseId(w, PULL1, "barbell-bent-over-row"), memberId = GUILHERME)) { toggle("seated-cable-row") }(w)
            }),
            PlanCase(listOf("RF-SAU-TREINO-014"), "biblioteca-exercicios-trocar-ja-no-treino", { w ->
                library(MfpRoute.ExerciseLibrary(mode = "swap", workoutId = PULL1, workoutExerciseId = exerciseId(w, PULL1, "barbell-bent-over-row"), memberId = GUILHERME)) { setQuery("remada unilateral") }(w)
            }, prepare = { w -> w.store.onlyFinds("one-arm-dumbbell-row", "unilateral") }, scenario = "C03 Buscar na troca um exercício que o treino já tem"),
            PlanCase(listOf("RF-SAU-EXERCICIO-001", "RF-SAU-EXERCICIO-003"), "biblioteca-exercicios-vazio", library(pickDay3) { setQuery("subida no caixote com mochila") },
                prepare = { w -> w.store.family.removeAll { it.id == BOX_STEP_UP } }),
            PlanCase(listOf("RF-SAU-EXERCICIO-003"), "biblioteca-exercicios-criar", { w ->
                val vm = ExerciseCreateViewModel(w.exercises, w.workouts)
                PlanScreen({ ExerciseCreateRoute(MfpRoute.ExerciseCreate(name = "Subida no caixote com mochila", workoutId = LEGS1), vm) }, { vm.selectMuscle("glutes"); vm.selectMuscle("quadriceps"); vm.setLogType(LogType.WeightReps) })
            }, prepare = { w -> w.store.family.removeAll { it.id == BOX_STEP_UP } }),
            PlanCase(listOf("RF-SAU-EXERCICIO-003"), "biblioteca-exercicios-criar-tempo", { w ->
                val vm = ExerciseCreateViewModel(w.exercises, w.workouts)
                PlanScreen({ ExerciseCreateRoute(MfpRoute.ExerciseCreate(name = "Cadeirinha na parede", workoutId = LEGS1), vm) }, { vm.selectMuscle("glutes"); vm.selectMuscle("quadriceps"); vm.setLogType(LogType.Duration, TimerMode.Countdown) })
            }, scenario = "C05 Exercício por tempo"),
            PlanCase(listOf("RF-SAU-EXERCICIO-002", "RF-SAU-EXERCICIO-004"), "biblioteca-exercicios-detalhe", { w ->
                val vm = ExerciseDetailViewModel(w.exercises)
                PlanScreen({ ExerciseDetailRoute(MfpRoute.ExerciseDetail(PULLOVER, GUILHERME, adding = true), vm) })
            }),
            PlanCase(listOf("RF-SAU-EXERCICIO-007"), "biblioteca-exercicios-detalhe-video", { w ->
                val vm = ExerciseDetailViewModel(w.exercises)
                PlanScreen({ ExerciseDetailRoute(MfpRoute.ExerciseDetail(PULLOVER, GUILHERME, adding = true), vm) })
            }, prepare = { w -> w.store.videos[PULLOVER] = ExerciseVideo("https://youtu.be/abc123XYZ_0", GUILHERME, LocalDate.of(2026, 12, 15)) }, scenario = "C01 Adicionar o vídeo"),
            PlanCase(listOf("RF-SAU-EXERCICIO-007"), "biblioteca-exercicios-adicionar-video", videoSheet("https://youtu.be/abc123XYZ_0"), scenario = "C01 Adicionar o vídeo"),
            PlanCase(listOf("RF-SAU-EXERCICIO-007"), "biblioteca-exercicios-video-invalido", videoSheet("https://example.com/video", save = true), scenario = "C03 Link que não é do YouTube"),
            PlanCase(listOf("RF-SAU-EXERCICIO-005", "RF-SAU-EXERCICIO-006"), "biblioteca-exercicios-historico", { w ->
                val vm = ExerciseHistoryViewModel(w.exercises)
                PlanScreen({ ExerciseHistoryRoute(MfpRoute.ExerciseHistory(PULLOVER, GUILHERME), vm) })
            }),
            // BibliotecaExercicios · historicoMembro (DEC-642): Marina's back squat, two free sessions (26/11 and 4/12).
            PlanCase(listOf("RF-SAU-EXERCICIO-005"), "biblioteca-exercicios-historico-membro", { w ->
                val vm = ExerciseHistoryViewModel(w.exercises)
                PlanScreen({ ExerciseHistoryRoute(MfpRoute.ExerciseHistory("back-squat", MARINA), vm) })
            }, prepare = { w ->
                w.store.history[MARINA to "back-squat"] = mutableListOf(
                    ExerciseSession("s-marina-1", LocalDate.of(2026, 11, 26), "Treino livre", listOf(LoggedSet(8, 55.0))),
                    ExerciseSession("s-marina-2", LocalDate.of(2026, 12, 4), "Treino livre", listOf(LoggedSet(8, 60.0))),
                )
            }, scenario = "C03 Histórico de outro membro"),
            // TreinosPlano
            PlanCase(listOf("RF-SAU-TREINO-010", "RF-SAU-TREINO-002", "RF-SAU-TREINO-004", "RF-SAU-TREINO-005", "RF-SAU-TREINO-006"), "treinos-plano-visao-geral", plan(), destination = true, sizes = all),
            PlanCase(listOf("RF-SAU-TREINO-011", "RF-SAU-TREINO-013"), "treinos-plano-dia", plan { openDay(2) }, destination = true),
            PlanCase(listOf("RF-SAU-TREINO-012", "RF-SAU-TREINO-014"), "treinos-plano-acoes", plan { w -> openDay(2); openActions(exerciseId(w, LEGS1, LEG_PRESS)) }, destination = true),
            PlanCase(listOf("RF-SAU-TREINO-011", "RF-SAU-TREINO-015"), "treinos-plano-series", plan { w -> openDay(2); editSets(exerciseId(w, LEGS1, LEG_PRESS)) }, destination = true),
            PlanCase(listOf("RF-SAU-TREINO-014"), "treinos-plano-trocar", plan { w -> openDay(2); openSwap(exerciseId(w, LEGS1, LEG_PRESS)) }, destination = true),
            // TreinosPlano · arrastar (DEC-642): Mesa flexora held by the row and taken up over Leg press 45°, still held.
            PlanCase(listOf("RF-SAU-TREINO-012"), "treinos-plano-arrastar", plan { openDay(2) }, destination = true, sizes = listOf(PlanSize.compact, PlanSize.expanded), scenario = "C01 Arrastar", gesture = {
                fun frames() = repeat(3) { mainClock.advanceTimeBy(200); ShadowLooper.idleMainLooper() }
                val scroll = onAllNodes(hasScrollAction()).onFirst()
                // Mesa flexora is below the fold: bring it up without animation (the clock does not run by itself here).
                scroll.performSemanticsAction(SemanticsActions.ScrollBy) { it(0f, 700f) }
                frames()
                val from = onNodeWithText("Mesa flexora").fetchSemanticsNode().boundsInRoot
                val to = onNodeWithText("Leg press 45°").fetchSemanticsNode().boundsInRoot
                println("drag from=$from to=$to")
                onRoot().performTouchInput { down(from.center) }
                frames()
                onRoot().performTouchInput { repeat(6) { moveBy(Offset(0f, (to.center.y - from.center.y) / 6f), delayMillis = 50) } }
                frames()
                // Back to the top of the screen, as the prototype, with the finger still down.
                scroll.performSemanticsAction(SemanticsActions.ScrollBy) { it(0f, -10_000f) }
                frames()
            }),
            PlanCase(listOf("RF-SAU-TREINO-012"), "treinos-plano-removido", plan { w -> openDay(2); remove(exerciseId(w, LEGS1, LEG_CURL)) }, destination = true),
            PlanCase(listOf("RF-SAU-TREINO-016"), "treinos-plano-copiar", plan { openCopy(); chooseCopyTarget(MARINA) }, destination = true),
            PlanCase(listOf("RF-SAU-TREINO-016"), "treinos-plano-copiado", plan { openCopy(); chooseCopyTarget(MARINA); copy() }, destination = true),
            PlanCase(listOf("RF-SAU-TREINO-010"), "treinos-plano-em-andamento", plan(), destination = true, prepare = { it.store.openSession() }),
            PlanCase(listOf("RF-SAU-TREINO-008"), "treinos-plano-dependente", plan(THEO), destination = true),
            PlanCase(listOf("RF-SAU-EXECUCAO-001"), "treinos-plano-sessao-aberta", plan { openDay(2); start() }, destination = true, prepare = { it.store.openSession() }),
            PlanCase(listOf("RF-SAU-TREINO-001", "RF-SAU-TREINO-003", "RF-SAU-EXECUCAO-001"), "treinos-plano-vazio", plan(), destination = true, prepare = ::emptyPlan),
            PlanCase(listOf("RF-SAU-TREINO-001"), "treinos-plano-sem-conexao", plan(), destination = true, online = false, prepare = { it.readsFail = true }, scenario = "C04 Abrir sem conexão e sem nada guardado"),
            PlanCase(listOf("RF-SAU-TREINO-002", "RF-SAU-TREINO-004", "RF-SAU-TREINO-005"), "treinos-plano-acoes-treino", plan { openDay(2); openWorkoutActions() }, destination = true),
            PlanCase(listOf("RF-SAU-TREINO-007"), "treinos-plano-registrar-feito", plan { openDay(2); openWorkoutActions(); openLogDone(); setLogTime("08:14") }, destination = true, scenario = "C04 Registro rápido sem a execução"),
            PlanCase(listOf("RF-SAU-TREINO-007"), "treinos-plano-registrado", plan { openDay(2); openWorkoutActions(); openLogDone(); logDone(); showDay(false) }, destination = true, scenario = "C04 Registro rápido sem a execução"),
            PlanCase(listOf("RF-SAU-TREINO-003", "RF-SAU-TREINO-004"), "treinos-plano-editar-treino", edit()),
            PlanCase(listOf("RF-SAU-TREINO-005"), "treinos-plano-excluir-treino", edit { askDelete() }),
            PlanCase(listOf("RF-SAU-TREINO-006"), "treinos-plano-plano-semanal", plan(MARINA) { focusDay(2) }, destination = true),
            PlanCase(listOf("RF-SAU-TREINO-006", "RF-SAU-TREINO-010"), "treinos-plano-criar-plano", plan { openCreatePlan(); setPlanName("Empurrar, puxar e pernas") }, destination = true, prepare = ::emptyPlan),
            PlanCase(listOf("RF-SAU-TREINO-016"), "treinos-plano-copiar-de", plan { openCopyFrom() }, destination = true, prepare = ::emptyPlan),
            // TreinosPlano: new workout, out of the plan and the plans of the family (RF-SAU-TREINO-003, -017, -018).
            PlanCase(listOf("RF-SAU-TREINO-003"), "treinos-plano-novo-treino", plan { openNewWorkout("Treino") }, destination = true),
            PlanCase(listOf("RF-SAU-TREINO-003"), "treinos-plano-novo-treino-semanal", plan(MARINA) { openNewWorkout("Treino") }, destination = true),
            PlanCase(listOf("RF-SAU-TREINO-003"), "treinos-plano-novo-treino-sem-plano", plan { openNewWorkout("Treino") }, destination = true, prepare = ::emptyPlan),
            PlanCase(listOf("RF-SAU-TREINO-017"), "treinos-plano-tirar-do-plano", plan { openDay(2); askRemoveFromPlan() }, destination = true),
            PlanCase(listOf("RF-SAU-TREINO-018", "RF-SAU-TREINO-016"), "treinos-plano-acoes-plano", plan { openPlanMenu() }, destination = true),
            PlanCase(listOf("RF-SAU-TREINO-018"), "treinos-plano-sem-plano", plan(), destination = true, prepare = ::archived),
            PlanCase(listOf("RF-SAU-TREINO-018"), "treinos-plano-planos", plans(), prepare = ::saved, sizes = listOf(PlanSize.compact, PlanSize.expanded)),
            PlanCase(listOf("RF-SAU-TREINO-018"), "treinos-plano-arquivar-plano", plans { askArchive() }, prepare = ::saved),
            PlanCase(listOf("RF-SAU-TREINO-018"), "treinos-plano-escolher-plano", plans { ui -> open(ui.shelf.saved.first { it.id == STRENGTH_PLAN }) }, prepare = ::saved),
            PlanCase(listOf("RF-SAU-TREINO-018"), "treinos-plano-escolher-plano-outro", plans { ui -> open(ui.shelf.saved.first { it.id == WHOLE_BODY_PLAN }) }, prepare = ::saved),
            PlanCase(listOf("RF-SAU-TREINO-018"), "treinos-plano-excluir-plano", plans { ui -> open(ui.shelf.saved.first { it.id == STRENGTH_PLAN }); askDelete() }, prepare = ::saved),
        )

        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0}")
        fun variants(): List<Array<Any>> =
            cases.flatMap { c -> c.sizes.flatMap { s -> listOf(false, true).map { d -> arrayOf<Any>(PlanVariant(c, s, d)) } } }
    }
}
