package com.myfamilypal.feature.workouts.sessao

import android.view.View
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.setValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.ComposeContentTestRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextReplacement
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import com.myfamilypal.core.designsystem.theme.MfpColors
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseDetailRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseDetailViewModel
import com.myfamilypal.feature.workouts.application.ExerciseUseCases
import com.myfamilypal.feature.workouts.application.WorkoutUseCases
import com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSessionScreen
import com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSessionViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSummaryScreen
import com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSummaryViewModel
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULLOVER
import java.util.Locale
import kotlinx.coroutines.runBlocking

/** The screens of the execution drawn over the in-memory adapters, read and tapped as a person does (mocked layer). */
class SessionScreens(private val compose: ComposeContentTestRule) {
    val w = SessionWorld().apply { store.history[GUILHERME to PULLOVER]?.removeAll { it.date.dayOfMonth == 7 } }
    val navigated = mutableListOf<MfpRoute>()
    /** "replace": the page left does not stay in the back stack. */
    val replaced = mutableListOf<MfpRoute>()
    var backs = 0
    private var view: View? = null
    lateinit var colors: MfpColors
    lateinit var vm: WorkoutSessionViewModel
    lateinit var summary: WorkoutSummaryViewModel

    private val navigator = object : MfpNavigator {
        override fun navigate(route: MfpRoute) { navigated += route }
        override fun replace(route: MfpRoute) { replaced += route }
        override fun back() { backs++ }
    }

    private fun show(content: @Composable () -> Unit) {
        Locale.setDefault(Locale.forLanguageTag("pt-BR"))
        compose.setContent {
            view = LocalView.current
            CompositionLocalProvider(LocalMfpNavigator provides navigator) { MfpTheme { colors = MfpTheme.colors; Surface(Modifier.fillMaxSize()) { content() } } }
        }
        compose.waitForIdle()
    }

    fun prepare(block: suspend SessionWorld.() -> WorkoutSession): WorkoutSession = runBlocking { w.block() }

    fun session(s: WorkoutSession) {
        vm = SessionVmHarness(w).vm
        vm.open(s)
        show { detail?.let { ExerciseDetailRoute(it, detailVm) } ?: WorkoutSessionScreen(vm) }
    }

    private var detail by mutableStateOf<MfpRoute.ExerciseDetail?>(null)
    private val detailVm by lazy {
        ExerciseDetailViewModel(ExerciseUseCases(w.store.exercises, w.store.healthMembers), WorkoutUseCases(w.store.workoutRepository, w.store.exercises, w.store.healthMembers, w.store.sessionProbe, w.store.clock) { "id" })
    }

    /** The detail the session sent the person to, over it (after [session]). */
    fun followToDetail() { val route = navigated.last() as MfpRoute.ExerciseDetail; compose.runOnIdle { detail = route }; compose.waitForIdle() }

    fun route(route: MfpRoute.WorkoutSession) {
        vm = SessionVmHarness(w).vm
        vm.load(route)
        show { WorkoutSessionScreen(vm) }
    }

    fun summary(s: WorkoutSession) {
        summary = summaryVm(w)
        summary.open(s)
        show { WorkoutSummaryScreen(summary, leaveAfterSave = true) }
    }

    val current: WorkoutSession get() = vm.ui!!.session

    fun text(t: String): SemanticsNodeInteraction = compose.onNodeWithText(t, useUnmergedTree = true)
    fun sees(vararg t: String) = t.forEach { text(it).assertIsDisplayed() }
    fun seesPart(t: String) { compose.onNodeWithText(t, substring = true, useUnmergedTree = true).assertIsDisplayed() }
    fun doesNotSee(vararg t: String) = t.forEach { compose.onAllNodesWithText(it, substring = true, useUnmergedTree = true).assertCountEquals(0) }
    fun label(l: String): SemanticsNodeInteraction = compose.onNodeWithContentDescription(l, useUnmergedTree = true)
    fun noLabel(l: String) { compose.onAllNodesWithContentDescription(l, useUnmergedTree = true).assertCountEquals(0) }
    fun tap(t: String) { text(t).performClick(); compose.waitForIdle() }
    fun tapLabel(l: String) { label(l).performClick(); compose.waitForIdle() }
    fun type(field: String, value: String) { label(field).performTextReplacement(value); compose.waitForIdle() }
    /** The second of the summary's clock. */
    fun follow() { runBlocking { summary.tick() }; compose.waitForIdle() }
    fun advance(seconds: Long) { w.clock.advance(seconds); compose.runOnIdle { vm.tick() }; compose.waitForIdle() }

    /** The system keyboard, as the window insets tell it to the screen. */
    fun keyboard(open: Boolean) {
        compose.runOnIdle {
            val insets = WindowInsetsCompat.Builder()
                .setInsets(WindowInsetsCompat.Type.ime(), Insets.of(0, 0, 0, if (open) 600 else 0))
                .setVisible(WindowInsetsCompat.Type.ime(), open).build()
            ViewCompat.dispatchApplyWindowInsets(view!!.rootView, insets)
        }
        compose.waitForIdle()
    }
}
