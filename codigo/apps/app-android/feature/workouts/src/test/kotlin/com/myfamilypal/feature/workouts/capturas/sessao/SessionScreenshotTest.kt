package com.myfamilypal.feature.workouts.capturas.sessao

import android.app.Notification
import android.content.Context
import android.os.SystemClock
import android.view.View
import android.widget.FrameLayout
import android.widget.LinearLayout
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.test.junit4.ComposeContentTestRule
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.performClick
import androidx.compose.ui.window.Popup
import com.myfamilypal.core.testing.SimulatedKeyboard
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.github.takahirom.roborazzi.ExperimentalRoborazziApi
import com.github.takahirom.roborazzi.captureScreenRoboImage
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpNavGlyphs
import com.myfamilypal.core.designsystem.components.MfpNavigationSuite
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.onlyFinds
import com.myfamilypal.feature.workouts.adapters.inbound.session.SummaryDialog
import com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSessionScreen
import com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSessionViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSummaryScreen
import com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSummaryViewModel
import com.myfamilypal.feature.workouts.capturas.KeyboardPlace
import com.myfamilypal.feature.workouts.capturas.LYING_KEYBOARD
import com.myfamilypal.feature.workouts.fake.FakeHealthStore
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.LoggedSet
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULLOVER
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.THEO
import com.myfamilypal.feature.workouts.adapters.outbound.session.AndroidRestAlerts
import com.myfamilypal.feature.workouts.adapters.inbound.session.SavedSummaryScreen
import com.myfamilypal.feature.workouts.adapters.inbound.session.SavedSummaryViewModel
import com.myfamilypal.feature.workouts.application.session.SavedSessionUseCases
import com.myfamilypal.feature.workouts.domain.session.SavedSession
import com.myfamilypal.feature.workouts.fake.FakeSavedSessions
import com.myfamilypal.feature.workouts.fake.SessionSeed
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import com.myfamilypal.feature.workouts.sessao.SessionWorld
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
import java.time.Instant
import java.time.ZoneId
import java.time.Duration
import java.time.LocalDate

enum class SessionSize(val qualifiers: String) {
    compact("w390dp-h844dp-port"),
    medium("w673dp-h841dp-port"),
    expanded("w1024dp-h768dp-land"),
}

private const val LYING = "w800dp-h360dp-land"
private const val KEPT_NOTE = "Dormi mal, o ombro incomodou na remada."

class SessionScreen(val content: @Composable () -> Unit, val act: () -> Unit = {})

/** One state of ExecucaoTreino or ResumoTreino in the roteiro of module 03 (ADR-0044). */
class SessionCase(
    val rfs: List<String>,
    val id: String,
    val build: (SessionWorld) -> SessionScreen,
    val sizes: List<SessionSize> = listOf(SessionSize.compact),
    /** What the person does on the screen before the capture (keyboard, drag), after [SessionScreen.act]. */
    val gesture: (ComposeContentTestRule.() -> Unit)? = null,
    /** The scenario the capture proves, when the name of the state does not say it. */
    val scenario: String? = null,
    /** The phone on its side (800 x 360), as the prototype draws it: one image, kept as compact in the roteiro. */
    val lying: Boolean = false,
) {
    override fun toString() = rfs.joinToString("") { "[$it]" } + " " + listOfNotNull(scenario, id).joinToString(" - ")
}

class SessionVariant(val case: SessionCase, val size: SessionSize, val dark: Boolean) {
    val file get() = "and-${case.id}-${size.name}" + if (dark) "-escuro" else ""
    override fun toString() = "$case ${size.name}" + if (dark) " escuro" else ""
}

class SessionQualifiersRule(private val v: SessionVariant) : TestRule {
    override fun apply(base: Statement, description: Description) = object : Statement() {
        override fun evaluate() {
            RuntimeEnvironment.setQualifiers("pt-rBR-${if (v.case.lying) LYING else v.size.qualifiers}-${if (v.dark) "night" else "notnight"}-xhdpi")
            base.evaluate()
        }
    }
}

private object NoNavigation : MfpNavigator {
    override fun navigate(route: MfpRoute) = Unit
    override fun back() = Unit
}

/**
 * Native captures of ExecucaoTreino and ResumoTreino (module 03, ADR-0044) with the family store and "Puxar 1" of the
 * execution prototype (SessionSeed), today = 8 December 2026. Records build/outputs/roborazzi/and-<id>-<size>[-escuro].png
 * with `-Proborazzi.test.record=true`. `segundoPlano` is the real notifications of the session (AndroidRestAlerts),
 * inflated from their RemoteViews over a dark background.
 */
@OptIn(ExperimentalRoborazziApi::class)
@RunWith(ParameterizedRobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36])
class SessionScreenshotTest(private val v: SessionVariant) {
    private val compose = createComposeRule()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(SessionQualifiersRule(v)).around(compose)

    @Test
    fun capture() {
        val world = SessionWorld()
        // The prototype's pullover record (14 × 14) is over the sessions before 8 December only.
        world.store.history[GUILHERME to PULLOVER]?.removeAll { it.date.dayOfMonth == 7 }
        val screen = v.case.build(world)
        var keyboard by mutableStateOf(false)
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides NoNavigation) {
                MfpTheme(darkTheme = v.dark) {
                    MfpNavigationSuite(destinations = destinations, selected = "saude", onSelect = {}, showTabBar = false) {
                        Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) { screen.content() }
                    }
                    // In a window of its own, over the sheet.
                    if (keyboard) Popup { KeyboardPlace() }
                }
            }
        }
        compose.waitForIdle()
        compose.mainClock.autoAdvance = false
        compose.runOnIdle { screen.act() }
        settle()
        // Only after a gesture: more time would take a snackbar away (`resumo-treino-salvo`).
        v.case.gesture?.let { it(compose); keyboard = v.case.lying && v.case.id.endsWith("busca-deitada"); settle() }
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

        /** "32:14 de treino". */
        private const val ELAPSED = 32 * 60 + 14L
        private const val PULLOVER_INDEX = 3

        private fun <T> run(block: suspend () -> T): T = runBlocking { block() }

        /** Sets the values of [exercise] (adding or removing sets to match) and logs them, skipping the rests. */
        private suspend fun SessionWorld.sets(s0: WorkoutSession, exercise: Int, values: List<Pair<Int, Double?>>): WorkoutSession {
            var s = sessions.goTo(s0, exercise)
            while (s.exercises[exercise].sets.size < values.size) s = sessions.addSet(s, exercise)
            while (s.exercises[exercise].sets.size > values.size) s = sessions.removeSet(s, exercise, s.exercises[exercise].sets.lastIndex)
            values.forEachIndexed { i, (reps, load) ->
                s = sessions.edit(s, exercise, i, reps, load)
                s = sessions.skipRest(sessions.log(s, exercise, i))
            }
            return s
        }

        /** Two sessions of the pullover, as the prototype: too few for a load suggestion (RF-SAU-EXECUCAO-012 C04). */
        private fun SessionWorld.shortHistory() {
            val h = store.history.getValue(GUILHERME to PULLOVER)
            store.history[GUILHERME to PULLOVER] = h.sortedByDescending { it.date }.take(2).toMutableList()
        }

        /** Puxar 1 with the first three exercises done and the pullover on set 1, [ELAPSED] after the start. */
        private suspend fun SessionWorld.atPullover(memberId: String = GUILHERME, workoutId: String = PULL1, before: Long = 0): WorkoutSession {
            var s = start(workoutId, memberId)
            clock.advance(ELAPSED - before)
            for (i in 0 until PULLOVER_INDEX) s = logAll(s, i)
            return sessions.goTo(s, PULLOVER_INDEX)
        }

        /** The pullover's set 1 logged [seconds] ago, resting. */
        private suspend fun SessionWorld.resting(seconds: Long): WorkoutSession {
            val s = atPullover(before = seconds)
            val logged = sessions.log(sessions.edit(s, PULLOVER_INDEX, 0, 14, 14.0), PULLOVER_INDEX, 0)
            clock.advance(seconds)
            return logged
        }

        /** The pullover's set 1 logged (14 kg × 14, a record) and set 2 current: the states with a sheet over the set. */
        private suspend fun SessionWorld.afterFirstPulloverSet(): WorkoutSession {
            val s = atPullover()
            return sessions.skipRest(sessions.log(sessions.edit(s, PULLOVER_INDEX, 0, 14, 14.0), PULLOVER_INDEX, 0))
        }

        private fun session(act: WorkoutSessionViewModel.(SessionWorld) -> Unit = {}, prepare: suspend SessionWorld.() -> WorkoutSession): (SessionWorld) -> SessionScreen = { w ->
            val s = run { w.prepare() }
            val vm = WorkoutSessionViewModel(w.sessions).apply { tickerEnabled = false }
            vm.open(s)
            SessionScreen({ WorkoutSessionScreen(vm) }, { vm.act(w) })
        }

        private fun summary(dialog: SummaryDialog? = null, act: WorkoutSummaryViewModel.(SessionWorld) -> Unit = {}, prepare: suspend SessionWorld.() -> WorkoutSession): (SessionWorld) -> SessionScreen = { w ->
            val s = run { w.prepare() }
            val vm = WorkoutSummaryViewModel(w.sessions)
            vm.open(s, dialog)
            SessionScreen({ WorkoutSummaryScreen(vm, leaveAfterSave = false) }, { vm.act(w) })
        }

        /** ResumoTreino of a workout the service already has. */
        private fun savedSummary(act: SavedSummaryViewModel.() -> Unit = {}, prepare: suspend SessionWorld.() -> SavedSession): (SessionWorld) -> SessionScreen = { w ->
            val session = run { w.prepare() }
            val vm = SavedSummaryViewModel(SavedSessionUseCases(FakeSavedSessions(w.store).apply { saved[session.id] = session }, w.members, w.clock))
            vm.load(MfpRoute.SavedWorkoutSummary(session.id))
            SessionScreen({ SavedSummaryScreen(vm) }, { vm.act() })
        }

        /**
         * ResumoTreino · resumo (r09): 58 min, 6.748 kg, 21 sets, 2 records (pull-up set 3 and pullover set 1), today's
         * swap of the bent-over row for the seated cable row at 50 kg; without Tríceps corda (5.938 kg) for `incompleto`.
         */
        private suspend fun SessionWorld.prototypeSummary(): WorkoutSession {
            var s = start(PULL1)
            clock.advance(58 * 60)
            s = sets(s, 0, listOf(6 to null, 5 to null, 7 to null))
            s = sessions.swap(s, 1, store.exercise("seated-cable-row")!!)
            s = sets(s, 1, listOf(10 to 50.0, 10 to 50.0, 9 to 50.0))
            s = sets(s, 2, List(3) { 12 to 24.0 })
            s = sets(s, 3, listOf(14 to 14.0, 12 to 14.0, 12 to 14.0))
            s = sets(s, 4, listOf(12 to 55.0, 10 to 55.0, 10 to 55.0))
            s = sets(s, 5, listOf(12 to 25.0, 10 to 25.0, 10 to 25.0))
            s = sets(s, 6, List(3) { 12 to 22.5 })
            val records = setOf(0 to 2, 3 to 0)
            s = s.copy(exercises = s.exercises.mapIndexed { i, e -> e.copy(sets = e.sets.mapIndexed { j, set -> set.copy(record = (i to j) in records) }) })
            drafts.put(s)
            return s
        }

        /** The same workout with an exercise and two sets more than Puxar 1 has. */
        private suspend fun SessionWorld.changedSummary(): WorkoutSession {
            val records = prototypeSummary()
            sessions.addAfter(records, records.exercises.lastIndex, store.exercise("plank")!!)
            var s = sessions.session(records.id)!!
            s = sets(s, PULLOVER_INDEX, listOf(14 to 14.0, 12 to 14.0, 12 to 14.0, 12 to 14.0, 12 to 14.0))
            s = logAll(s, s.exercises.lastIndex)
            s = s.copy(exercises = s.exercises.mapIndexed { i, e -> e.copy(sets = e.sets.mapIndexed { j, set -> set.copy(record = records.exercises.getOrNull(i)?.sets?.getOrNull(j)?.record == true) }) })
            drafts.put(s)
            return s
        }

        /** The same, with the last exercise still to do (18 of 21 sets). */
        private suspend fun SessionWorld.pendingSummary(): WorkoutSession {
            val s = prototypeSummary()
            return s.copy(exercises = s.exercises.mapIndexed { i, e -> if (i < 6) e else e.copy(sets = e.sets.map { it.copy(done = false, record = false) }) }).also { drafts.put(it) }
        }

        /** ResumoTreino · livre: 24 min, Supino inclinado com halteres and Crucifixo no cabo, 1.660 kg in 6 sets, no record. */
        private suspend fun SessionWorld.freeSummary(): WorkoutSession {
            var s = start(workoutId = null)
            clock.advance(24 * 60)
            sessions.addAfter(s, 0, store.exercise("incline-dumbbell-press")!!)
            s = sessions.session(s.id)!!
            sessions.addAfter(s, 0, store.exercise("cable-crossover")!!)
            s = sessions.session(s.id)!!
            s = sets(s, 0, listOf(10 to 20.0, 10 to 20.0, 8 to 20.0))
            s = sets(s, 1, List(3) { 12 to 15.0 })
            s = s.copy(exercises = s.exercises.map { e -> e.copy(sets = e.sets.map { it.copy(record = false) }) })
            drafts.put(s)
            return s
        }

        private fun notifications(w: SessionWorld): SessionScreen {
            val ctx = RuntimeEnvironment.getApplication() as Context
            val now = Instant.parse("2026-12-08T12:00:00Z")
            val o = run {
                var s = w.atPullover()
                s = w.sets(s, PULLOVER_INDEX, listOf(12 to 14.0, 12 to 14.0))
                AndroidRestAlerts.of(w.sessions.log(s, PULLOVER_INDEX, 2), null)
            }.copy(setNumber = 3, restEndsAt = now.plusSeconds(42), restTotalSeconds = 60)
            AndroidRestAlerts.channels(ctx)
            val ongoing = AndroidRestAlerts.ongoingNotification(ctx, o, now)
            val done = AndroidRestAlerts.restDoneNotification(ctx, o)
            return shade(ctx, listOf(ongoing to 0xFFF4F2EC.toInt(), done to 0xFF2B3240.toInt()))
        }

        /** The notifications as the system draws them, one under the other over a dark background. */
        private fun shade(ctx: Context, items: List<Pair<Notification, Int>>): SessionScreen {
            fun inflate(n: Notification, parent: FrameLayout): View =
                Notification.Builder.recoverBuilder(ctx, n).createBigContentView()?.apply(ctx, parent) ?: View(ctx)
            return SessionScreen({
                Box(Modifier.fillMaxSize().background(Color(0xFF1F2530)).padding(top = 120.dp, start = 16.dp, end = 16.dp)) {
                    AndroidView(
                        factory = { c ->
                            LinearLayout(c).apply {
                                orientation = LinearLayout.VERTICAL
                                val holder = FrameLayout(c)
                                items.forEachIndexed { i, (n, color) ->
                                    if (i > 0) addView(View(c), LinearLayout.LayoutParams(1, 48))
                                    addView(inflate(n, holder).apply { setBackgroundColor(color) })
                                }
                            }
                        },
                        modifier = Modifier.fillMaxWidth(),
                    )
                }
            })
        }

        /**
         * "Cardio e core" of the timed states, [elapsed] seconds after the start, with the exercises before [exercise]
         * done and, when [clock] is given, the clock of its set 1 started that many seconds ago ("Prepare-se" included).
         */
        private suspend fun SessionWorld.timed(exercise: Int, elapsed: Long, clock: Long? = null): WorkoutSession {
            SessionSeed.timed(store)
            var s = start(SessionSeed.CARDIO_CORE)
            this.clock.advance(elapsed - (clock ?: 0))
            for (i in 0 until exercise) s = logAll(s, i)
            s = sessions.goTo(s, exercise)
            if (clock == null) return s
            s = sessions.startTimer(s, exercise, s.exercises[exercise].sets[0].durationSeconds)
            this.clock.advance(clock)
            return s
        }

        /** The clock of a set on the notification of the session, outside the app (C11): 12:46 of 20:00. */
        private fun timerNotification(w: SessionWorld): SessionScreen {
            val ctx = RuntimeEnvironment.getApplication() as Context
            val o = run { AndroidRestAlerts.of(w.timed(0, 12 * 60 + 54L, clock = 12 * 60 + 46L), null) }
            // The chronometer of the notification reads the clock of the device.
            SystemClock.setCurrentTimeMillis(w.clock.instant().toEpochMilli())
            AndroidRestAlerts.channels(ctx)
            return shade(ctx, listOf(AndroidRestAlerts.ongoingNotification(ctx, o, w.clock.instant()) to 0xFFF4F2EC.toInt()))
        }

        private val all = SessionSize.entries

        val cases = listOf(
            // ExecucaoTreino
            SessionCase(listOf("RF-SAU-EXECUCAO-002", "RF-SAU-EXECUCAO-003", "RF-SAU-EXECUCAO-006"), "execucao-treino-serie", session { shortHistory(); atPullover() }, sizes = all),
            // ExecucaoTreino · primeiraVez (DEC-642): the pullover never done before, resting after set 1; no "Recorde".
            SessionCase(listOf("RF-SAU-EXERCICIO-006"), "execucao-treino-primeira-vez", session {
                store.history.remove(GUILHERME to PULLOVER)
                val s = atPullover(before = 2)
                val logged = sessions.log(sessions.edit(s, PULLOVER_INDEX, 0, 14, 14.0), PULLOVER_INDEX, 0)
                clock.advance(2)
                logged
            }, scenario = "C03 Primeira vez não é recorde"),
            SessionCase(listOf("RF-SAU-EXECUCAO-004"), "execucao-treino-permissao", session({ w -> w.alerts.asked = false; logCurrent() }) { atPullover() }),
            SessionCase(listOf("RF-SAU-EXECUCAO-004"), "execucao-treino-descanso", session {
                val s = atPullover(before = 2)
                val logged = sessions.log(sessions.edit(s, PULLOVER_INDEX, 0, 14, 14.0), PULLOVER_INDEX, 0)
                clock.advance(2)
                logged
            }),
            SessionCase(listOf("RF-SAU-EXECUCAO-004"), "execucao-treino-descanso-fim", session {
                val s = atPullover(before = 60)
                val logged = sessions.log(sessions.edit(s, PULLOVER_INDEX, 0, 14, 14.0), PULLOVER_INDEX, 0)
                clock.advance(60)
                sessions.tick(logged)
            }),
            SessionCase(listOf("RF-SAU-EXECUCAO-001"), "execucao-treino-nao-iniciado", { w ->
                val vm = WorkoutSessionViewModel(w.sessions).apply { tickerEnabled = false }
                vm.load(MfpRoute.WorkoutSession(workoutId = PULL1, memberId = GUILHERME, exercise = PULLOVER_INDEX))
                SessionScreen({ WorkoutSessionScreen(vm) })
            }),
            SessionCase(listOf("RF-SAU-EXECUCAO-011"), "execucao-treino-pausado", session { sessions.toggleWorkout(resting(20)) }),
            SessionCase(listOf("RF-SAU-EXECUCAO-004"), "execucao-treino-deitado", session { shortHistory(); resting(3) }, lying = true, scenario = "C13 Celular deitado"),
            SessionCase(listOf("RF-SAU-EXECUCAO-004"), "execucao-treino-descanso-pausado", session { sessions.toggleRest(resting(20)) }),
            SessionCase(listOf("RF-SAU-EXECUCAO-004"), "execucao-treino-descanso-ajustado", session { sessions.adjustRest(resting(2), 15) }),
            SessionCase(listOf("RF-SAU-EXECUCAO-012"), "execucao-treino-sugestao-carga", session {
                store.history[GUILHERME to PULLOVER] = listOf(listOf(12, 12, 12), listOf(12, 12, 12), listOf(13, 12, 12)).mapIndexed { i, reps ->
                    ExerciseSession("s-tip-$i", LocalDate.of(2026, 11, 25).plusDays(i * 3L), "Puxar 1", reps.map { LoggedSet(it, 14.0) })
                }.toMutableList()
                atPullover()
            }),
            SessionCase(listOf("RF-SAU-EXECUCAO-007"), "execucao-treino-ultimo", session {
                store.history[GUILHERME to SessionSeed.ROPE] = mutableListOf(ExerciseSession("s-rope", LocalDate.of(2026, 12, 2), "Puxar 1", List(3) { LoggedSet(12, 20.0) }))
                var s = atPullover()
                for (i in PULLOVER_INDEX..5) s = logAll(s, i)
                sets(s, 6, List(3) { 12 to 20.0 })
            }),
            SessionCase(listOf("RF-SAU-EXECUCAO-002"), "execucao-treino-peso-corporal", session {
                val s = start(PULL1)
                clock.advance(ELAPSED)
                val one = sessions.skipRest(sessions.log(sessions.goTo(s, 0), 0, 0))
                sessions.skipRest(sessions.log(one, 0, 1))
            }),
            SessionCase(listOf("RF-SAU-EXECUCAO-004", "RF-SAU-TREINO-013"), "execucao-treino-superset", session {
                var s = start(PULL1)
                clock.advance(ELAPSED)
                for (i in 0..3) s = logAll(s, i)
                s = sessions.skip(sessions.goTo(s, 4), 4)
                s = sessions.log(sessions.goTo(s, 5), 5, 0)
                s = sessions.skipRest(sessions.log(s, 6, 0))
                sessions.goTo(s, 5)
            }),
            SessionCase(listOf("RF-SAU-EXECUCAO-005"), "execucao-treino-menu", session({ openMenu() }) { afterFirstPulloverSet() }),
            SessionCase(listOf("RF-SAU-EXERCICIO-005"), "execucao-treino-historico", session({ openHistory() }) {
                val s = atPullover()
                sessions.skipRest(sessions.log(sessions.edit(s, PULLOVER_INDEX, 0, 14, 14.0), PULLOVER_INDEX, 0))
            }),
            // Guilherme runs Theo's "Corpo todo A" (r09): goblet squat and push-ups done, one-arm row current at 14:05;
            // last time 6 kg × 12 (1RM 8,5 kg).
            SessionCase(listOf("RF-SAU-EXECUCAO-010"), "execucao-treino-dependente", session {
                store.history[THEO to "one-arm-dumbbell-row"] = mutableListOf(
                    ExerciseSession("s-theo-row", LocalDate.of(2026, 12, 3), "Corpo todo A", List(3) { LoggedSet(12, 6.0) }),
                )
                var s = start(FakeHealthStore.THEO_A, THEO)
                clock.advance(14 * 60 + 5)
                for (i in 0 until 2) s = logAll(s, i)
                sessions.goTo(s, 2)
            }),
            SessionCase(listOf("RF-SAU-EXECUCAO-009"), "execucao-treino-retomar", { w ->
                val now = w.clock.now
                run {
                    w.shortHistory()
                    // The last set at 7:42 of the device; the clock still says 32:14, as the prototype.
                    w.clock.now = LocalDate.of(2026, 12, 8).atTime(7, 42).atZone(ZoneId.systemDefault()).toInstant()
                    var s = w.start(PULL1)
                    for (i in 0 until PULLOVER_INDEX) s = w.logAll(s, i)
                    s = w.sessions.goTo(s, PULLOVER_INDEX)
                    val shown = maxOf(now, Instant.parse("2026-12-08T22:00:00Z"))
                    w.drafts.put(s.copy(pausedMillis = Duration.between(s.startedAt, shown).toMillis() - ELAPSED * 1000))
                }
                w.clock.now = maxOf(now, Instant.parse("2026-12-08T22:00:00Z"))
                val vm = WorkoutSessionViewModel(w.sessions).apply { tickerEnabled = false }
                vm.load(MfpRoute.WorkoutSession(workoutId = PULL1, memberId = GUILHERME))
                SessionScreen({ WorkoutSessionScreen(vm) })
            }),
            SessionCase(listOf("RF-SAU-EXECUCAO-004"), "execucao-treino-segundo-plano", ::notifications),
            // ExecucaoTreino · sets done by time (RF-SAU-EXECUCAO-016).
            SessionCase(listOf("RF-SAU-EXECUCAO-016"), "execucao-treino-contagem", session { timed(1, ELAPSED) }),
            SessionCase(listOf("RF-SAU-EXECUCAO-016"), "execucao-treino-contagem-preparo", session { timed(1, ELAPSED, clock = 1) }),
            SessionCase(listOf("RF-SAU-EXECUCAO-016"), "execucao-treino-contagem-correndo", session { timed(1, ELAPSED, clock = 5 + 12) }),
            SessionCase(listOf("RF-SAU-EXECUCAO-016"), "execucao-treino-contagem-pausada", session { sessions.toggleTimer(timed(1, ELAPSED, clock = 5 + 12)) }),
            SessionCase(listOf("RF-SAU-EXECUCAO-016"), "execucao-treino-contagem-fim", session { sessions.tick(timed(1, ELAPSED, clock = 5 + 30 + 2)) }),
            SessionCase(listOf("RF-SAU-EXECUCAO-016"), "execucao-treino-contagem-lado", session { timed(2, ELAPSED, clock = 5 + 30 + 1) }),
            SessionCase(listOf("RF-SAU-EXECUCAO-016"), "execucao-treino-cronometro", session { timed(0, 8) }),
            SessionCase(listOf("RF-SAU-EXECUCAO-016"), "execucao-treino-cronometro-correndo", session { timed(0, 12 * 60 + 54L, clock = 12 * 60 + 46L) }),
            SessionCase(listOf("RF-SAU-EXECUCAO-016"), "execucao-treino-cronometro-alvo", session { timed(0, 23 * 60 + 49L, clock = 23 * 60 + 41L) }),
            SessionCase(listOf("RF-SAU-EXECUCAO-016"), "execucao-treino-tempo-segundo-plano", ::timerNotification),
            SessionCase(listOf("RF-SAU-EXECUCAO-005"), "execucao-treino-trocar-na-hora", session({ openPicker(swap = true) }) { afterFirstPulloverSet() }),
            SessionCase(listOf("RF-SAU-EXECUCAO-005"), "execucao-treino-trocar-busca", session({ openPicker(swap = true); searchOther(); search("supino") }) { afterFirstPulloverSet() }),
            SessionCase(listOf("RF-SAU-EXECUCAO-005"), "execucao-treino-trocar-busca-vazia", session({ openPicker(swap = true); searchOther(); search("trampolim") }) { shortHistory(); atPullover() }),
            SessionCase(listOf("RF-SAU-EXECUCAO-005"), "execucao-treino-trocar-busca-ja-no-treino", session({ openPicker(swap = true); searchOther(); search("remada unilateral") }) { store.onlyFinds("one-arm-dumbbell-row", "unilateral"); shortHistory(); atPullover() }, scenario = "C15 Buscar um exercício que já está no treino"),
            SessionCase(
                listOf("RF-SAU-EXECUCAO-005"), "execucao-treino-trocar-busca-deitada",
                session({ openPicker(swap = true); searchOther(); search("supino") }) { afterFirstPulloverSet() },
                gesture = {
                    onNodeWithContentDescription("Buscar exercício").performClick()
                    SimulatedKeyboard.show(LYING_KEYBOARD.value.toInt() * 2)
                },
                lying = true, scenario = "C13 Buscar com o celular deitado",
            ),
            SessionCase(listOf("RF-SAU-EXECUCAO-005"), "execucao-treino-adicionar-na-hora", session({ openPicker(swap = false); search("encolhimento") }) { afterFirstPulloverSet() }),
            SessionCase(listOf("RF-SAU-EXECUCAO-001"), "execucao-treino-livre", session {
                val s = start(workoutId = null)
                clock.advance(12)
                s
            }),
            // TecladoEFolhas (00-compartilhado, RF-APP-TELA-001 and -002): the workout and its note sheet with the keyboard; the other states are in the app's capture test.
            SessionCase(
                listOf("RF-APP-TELA-001"), "tela-treino-teclado",
                session {
                    val s = atPullover(before = 2)
                    val logged = sessions.log(sessions.edit(s, PULLOVER_INDEX, 0, 14, 14.0), PULLOVER_INDEX, 0)
                    clock.advance(2)
                    logged
                },
                gesture = {
                    onNodeWithContentDescription("Carga da série 2", substring = true).performClick()
                    SimulatedKeyboard.show()
                },
            ),
            SessionCase(listOf("RF-APP-TELA-002"), "tela-folha-teclado", session({ openNote() }) { afterFirstPulloverSet() }, gesture = {
                onNodeWithContentDescription("Nota").performClick()
                SimulatedKeyboard.show()
            }),
            // ResumoTreino
            SessionCase(listOf("RF-SAU-EXECUCAO-007", "RF-SAU-EXERCICIO-006", "RF-SAU-TREINO-007"), "resumo-treino-resumo", summary { prototypeSummary() }, sizes = all),
            SessionCase(listOf("RF-SAU-EXECUCAO-008"), "resumo-treino-varias-mudancas", summary { changedSummary() }, sizes = all, scenario = "C08 Varias mudancas"),
            SessionCase(listOf("RF-SAU-EXECUCAO-007"), "resumo-treino-incompleto", summary(act = { askSave() }) { pendingSummary() }),
            SessionCase(listOf("RF-SAU-EXECUCAO-007"), "resumo-treino-por-fazer", summary { pendingSummary() }),
            SessionCase(listOf("RF-SAU-EXECUCAO-007"), "resumo-treino-corrigir", summary(act = { editSet(3, 0) }) { prototypeSummary() }),
            SessionCase(listOf("RF-SAU-EXECUCAO-008"), "resumo-treino-descartar", summary(SummaryDialog.Discard) { prototypeSummary() }),
            SessionCase(listOf("RF-SAU-EXECUCAO-007"), "resumo-treino-salvo", summary(act = { save() }) { prototypeSummary() }),
            SessionCase(listOf("RF-SAU-EXECUCAO-009"), "resumo-treino-sem-rede", summary(act = { w -> w.archive.online = false; save() }) { prototypeSummary() }),
            SessionCase(listOf("RF-SAU-EXECUCAO-006", "RF-SAU-EXECUCAO-007"), "resumo-treino-livre", summary(act = { toggleSaveAsNew(true, org.robolectric.RuntimeEnvironment.getApplication().getString(com.myfamilypal.feature.workouts.R.string.workouts_free_workout)) }) { freeSummary() }),
            SessionCase(listOf("RF-SAU-EXECUCAO-017", "RF-SAU-EXECUCAO-006"), "resumo-treino-ja-salvo", savedSummary { FakeSavedSessions.of(prototypeSummary(), clock.instant()).copy(note = KEPT_NOTE) }),
            SessionCase(listOf("RF-SAU-EXECUCAO-017", "RF-SAU-EXECUCAO-006"), "resumo-treino-ja-salvo-marcado", savedSummary({ toggleUpdate(true) }) { FakeSavedSessions.of(prototypeSummary(), clock.instant()).copy(note = KEPT_NOTE) }),
            SessionCase(listOf("RF-SAU-EXECUCAO-017", "RF-SAU-EXECUCAO-006"), "resumo-treino-ja-salvo-atualizado", savedSummary({ toggleUpdate(true); take() }) { FakeSavedSessions.of(prototypeSummary(), clock.instant()).copy(note = KEPT_NOTE) }),
            SessionCase(listOf("RF-SAU-EXECUCAO-017"), "resumo-treino-ja-salvo-livre", savedSummary({ toggleSaveAsNew(true, RuntimeEnvironment.getApplication().getString(com.myfamilypal.feature.workouts.R.string.workouts_free_workout)) }) { FakeSavedSessions.of(freeSummary(), clock.instant()) }),
            SessionCase(listOf("RF-SAU-EXECUCAO-008"), "resumo-treino-sem-recorde", summary {
                val s = start(PULL1)
                clock.advance(58 * 60)
                s
            }),
            SessionCase(listOf("RF-SAU-EXERCICIO-003"), "resumo-treino-sem-grupo", summary { withoutMuscles() }),
        )

        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0}")
        fun variants(): List<Array<Any>> =
            cases.flatMap { c -> c.sizes.flatMap { s -> listOf(false, true).map { d -> arrayOf<Any>(SessionVariant(c, s, d)) } } }
    }
}
