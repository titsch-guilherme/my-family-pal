package com.myfamilypal.feature.workouts

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.platform.UriHandler
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.hasAnyDescendant
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasScrollToIndexAction
import androidx.compose.ui.test.junit4.ComposeContentTestRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollToNode
import androidx.compose.ui.test.performTextReplacement
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.components.LocalMfpOnline
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseCreateRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseCreateViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseDetailRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseDetailViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseHistoryRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseHistoryViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseLibraryRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseLibraryViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutEditRoute
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutEditViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutPlansRoute
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutPlansViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsPlanViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsRoute
import com.myfamilypal.feature.workouts.application.WorkoutUseCases
import com.myfamilypal.feature.workouts.fake.FakeHealthStore
import java.util.Locale

/**
 * Treinos and the exercise library drawn over the in-memory store, read and tapped as a person does (mocked layer,
 * DEC-261). The test moves to the screen a tap leads to with [follow], as the app's navigation would.
 */
class LibraryScreens(private val compose: ComposeContentTestRule, val world: HealthWorld = HealthWorld(), private val workouts: WorkoutUseCases = world.workouts) {
    val store: FakeHealthStore get() = world.store
    val navigated = mutableListOf<MfpRoute>()
    var backs = 0
    /** Links handed to the system, which opens them outside the app. */
    val opened = mutableListOf<String>()
    private val uriHandler = object : UriHandler { override fun openUri(uri: String) { opened += uri } }
    private var shown = false
    private var content by androidx.compose.runtime.mutableStateOf<@Composable () -> Unit>({})

    /** Is there a connection? As the app tells the screens. */
    var online by androidx.compose.runtime.mutableStateOf(true)

    private val navigator = object : MfpNavigator {
        override fun navigate(route: MfpRoute) { navigated += route }
        override fun back() { backs++ }
    }

    private fun show(screen: @Composable () -> Unit) {
        if (!shown) {
            Locale.setDefault(Locale.forLanguageTag("pt-BR"))
            compose.setContent { CompositionLocalProvider(LocalMfpNavigator provides navigator, LocalMfpOnline provides online, LocalUriHandler provides uriHandler) { MfpTheme { Surface(Modifier.fillMaxSize()) { androidx.compose.runtime.key(content) { content() } } } } }
            shown = true
        }
        compose.runOnIdle { content = screen }
        compose.waitForIdle()
    }

    /** The root of Treinos; with [member], the chip of that person. */
    fun plan(member: String? = null) {
        val vm = WorkoutsPlanViewModel(world.workouts, world.exercises)
        show { WorkoutsRoute(vm) }
        if (member != null) tap(member)
    }

    fun detail(exerciseId: String, memberId: String? = null) = open(MfpRoute.ExerciseDetail(exerciseId, memberId))
    fun history(exerciseId: String, memberId: String? = null) = open(MfpRoute.ExerciseHistory(exerciseId, memberId))

    /** The screen of the last navigation. */
    fun follow() = open(navigated.last())

    fun open(route: MfpRoute) = when (route) {
        is MfpRoute.ExerciseLibrary -> ExerciseLibraryViewModel(world.exercises, workouts).let { vm -> show { ExerciseLibraryRoute(route, vm) } }
        is MfpRoute.ExerciseDetail -> ExerciseDetailViewModel(world.exercises).let { vm -> show { ExerciseDetailRoute(route, vm) } }
        is MfpRoute.ExerciseHistory -> ExerciseHistoryViewModel(world.exercises).let { vm -> show { ExerciseHistoryRoute(route, vm) } }
        is MfpRoute.ExerciseCreate -> ExerciseCreateViewModel(world.exercises, world.workouts).let { vm -> show { ExerciseCreateRoute(route, vm) } }
        is MfpRoute.WorkoutEdit -> WorkoutEditViewModel(world.workouts).let { vm -> show { WorkoutEditRoute(route, vm) } }
        is MfpRoute.WorkoutPlans -> WorkoutPlansViewModel(world.workouts).let { vm -> show { WorkoutPlansRoute(route, vm) } }
        else -> error("$route is not a screen of this harness")
    }

    fun text(t: String): SemanticsNodeInteraction = compose.onNodeWithText(t, useUnmergedTree = true)
    fun sees(vararg t: String) = t.forEach { text(it).assertIsDisplayed() }
    fun seesPart(vararg t: String) = t.forEach { compose.onNodeWithText(it, substring = true, useUnmergedTree = true).assertIsDisplayed() }
    fun count(t: String): Int = compose.onAllNodesWithText(t, useUnmergedTree = true).fetchSemanticsNodes().size
    fun doesNotSee(vararg t: String) = t.forEach { compose.onAllNodesWithText(it, substring = true, useUnmergedTree = true).assertCountEquals(0) }
    fun label(l: String): SemanticsNodeInteraction = compose.onNodeWithContentDescription(l, useUnmergedTree = true)
    fun noLabel(l: String) { compose.onAllNodesWithContentDescription(l, useUnmergedTree = true).assertCountEquals(0) }
    fun tap(t: String) { text(t).performClick(); compose.waitForIdle() }
    /** Lets the rereads after a command run (they wait up to about 10 s while the read side catches up). */
    fun settle() {
        repeat(12) {
            org.robolectric.Shadows.shadowOf(android.os.Looper.getMainLooper()).idleFor(java.time.Duration.ofSeconds(1))
            compose.waitForIdle()
        }
    }
    fun tapLabel(l: String) { label(l).performClick(); compose.waitForIdle() }
    /** The select itself: the field drawn under it carries the same label. */
    fun select(label: String): SemanticsNodeInteraction = compose.onNode(
        androidx.compose.ui.test.hasContentDescription(label, substring = true) and
            androidx.compose.ui.test.SemanticsMatcher.expectValue(androidx.compose.ui.semantics.SemanticsProperties.Role, androidx.compose.ui.semantics.Role.DropdownList),
        useUnmergedTree = true,
    )
    /** Marks an exercise of the library, wherever it is in the list. */
    fun pick(name: String) {
        // The list composes only the rows on screen.
        compose.onNode(hasScrollToIndexAction()).performScrollToNode(hasAnyDescendant(hasContentDescription("Escolher $name")) or hasContentDescription("Escolher $name"))
        label("Escolher $name").performClick()
        compose.waitForIdle()
    }
    fun type(field: String, value: String) { label(field).performTextReplacement(value); compose.waitForIdle() }

    /** Types in a Field, found by its visible label. */
    fun fill(field: String, value: String) {
        compose.onNode(androidx.compose.ui.test.hasSetTextAction() and (androidx.compose.ui.test.hasText(field) or androidx.compose.ui.test.hasContentDescription(field, substring = true))).performTextReplacement(value)
        compose.waitForIdle()
    }

    /** Opens a choice field and picks an option. */
    fun choose(field: String, option: String) {
        select(field).performClick()
        compose.waitForIdle()
        compose.onNode(androidx.compose.ui.test.hasText(option) and androidx.compose.ui.test.hasClickAction() and androidx.compose.ui.test.hasAnyAncestor(androidx.compose.ui.test.isPopup())).performClick()
        compose.waitForIdle()
    }

    /** The names given, from top to bottom of the screen. */
    fun order(vararg names: String): List<String> = names.sortedBy { text(it).getUnclippedBoundsInRoot().top }

    /** Drags the row of [from] by its six dots, until its centre is over the row of [to]. */
    fun drag(from: String, to: String) {
        val a = text(from).getUnclippedBoundsInRoot()
        val b = text(to).getUnclippedBoundsInRoot()
        compose.onRoot().performTouchInput {
            val x = 32.dp.toPx()
            val start = Offset(x, ((a.top + a.bottom) / 2 + 8.dp).toPx())
            val distance = (b.top - a.top).toPx()
            down(start)
            for (i in 1..10) { moveTo(Offset(x, start.y + distance * i / 10)); advanceEventTime(30) }
            up()
        }
        compose.waitForIdle()
    }
}
