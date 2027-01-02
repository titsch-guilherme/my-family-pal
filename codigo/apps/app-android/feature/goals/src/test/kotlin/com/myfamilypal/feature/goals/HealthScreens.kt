package com.myfamilypal.feature.goals

import com.myfamilypal.core.designsystem.components.LocalMfpAboveNavigation
import com.myfamilypal.core.designsystem.components.LocalMfpOnline
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isDialog
import androidx.compose.ui.test.isEnabled
import androidx.compose.ui.test.junit4.ComposeContentTestRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextReplacement
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.LocalMfpNotice
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.goals.adapters.inbound.AssessmentRoute
import com.myfamilypal.feature.goals.adapters.inbound.AssessmentViewModel
import com.myfamilypal.feature.goals.adapters.inbound.GoalDetailRoute
import com.myfamilypal.feature.goals.adapters.inbound.GoalsRoute
import com.myfamilypal.feature.goals.adapters.inbound.GoalsViewModel
import com.myfamilypal.feature.goals.adapters.inbound.MeasureDetailRoute
import com.myfamilypal.feature.goals.adapters.inbound.MeasurementsRoute
import com.myfamilypal.feature.goals.adapters.inbound.MeasurementsViewModel
import com.myfamilypal.feature.goals.adapters.inbound.ProgressViewModel
import java.time.LocalDate

/**
 * Objetivos, Medidas and the body assessment drawn over the in-memory service, read and tapped as a person does (mocked
 * layer, DEC-261), in pt-BR. The test moves to the screen a tap leads to with [follow], as the app's navigation would.
 */
class HealthScreens(private val compose: ComposeContentTestRule, val world: World = World(), private val above: (@Composable () -> Unit)? = null) {
    val state get() = world.state
    val navigated = mutableListOf<MfpRoute>()
    var backs = 0

    /** What the app said over the screen that stays, after another one closed. */
    val notices = mutableListOf<String>()

    /** The navigations that took the current screen out of the stack. */
    val replaced = mutableListOf<MfpRoute>()
    private var shown = false
    private var content by mutableStateOf<@Composable () -> Unit>({})

    /** Is there a connection? As the app tells the screens. */
    var online by mutableStateOf(true)

    private val navigator = object : MfpNavigator {
        override fun navigate(route: MfpRoute) { navigated += route }
        override fun back() { backs++ }
        override fun replace(route: MfpRoute) { replaced += route; navigated += route }
    }

    private fun show(screen: @Composable () -> Unit) {
        if (!shown) {
            compose.setContent {
                CompositionLocalProvider(LocalMfpNavigator provides navigator, LocalMfpOnline provides online, LocalMfpNotice provides { notices += it }, LocalMfpAboveNavigation provides above) { MfpTheme { Surface(Modifier.fillMaxSize()) { key(content) { content() } } } }
            }
            shown = true
        }
        compose.runOnIdle { content = screen }
        compose.waitForIdle()
    }

    fun goals(member: String? = null) = GoalsViewModel(world.useCases).let { vm -> show { GoalsRoute(member, vm) } }
    fun goal(id: String, member: String? = null) = ProgressViewModel(world.useCases).let { vm -> show { GoalDetailRoute(id, member, vm) } }
    fun measure(id: String, member: String? = null) = ProgressViewModel(world.useCases).let { vm -> show { MeasureDetailRoute(id, member, vm) } }
    fun measures(member: String? = null) = MeasurementsViewModel(world.useCases).let { vm -> show { MeasurementsRoute(member, vm) } }
    fun assessment(member: String? = null) = AssessmentViewModel(world.useCases).let { vm -> show { AssessmentRoute(member, vm) } }

    /** The screen of the last navigation. */
    fun follow() = when (val route = navigated.last()) {
        MfpRoute.Goals -> goals()
        is MfpRoute.MemberGoals -> goals(route.memberId)
        is MfpRoute.GoalDetail -> goal(route.goalId, route.memberId)
        is MfpRoute.MeasureDetail -> measure(route.measureId, route.memberId)
        MfpRoute.Measurements -> measures()
        is MfpRoute.BodyAssessment -> assessment(route.memberId)
        else -> error("$route is not a screen of this harness")
    }

    private fun texts(t: String, part: Boolean = false) = compose.onAllNodesWithText(t, substring = part, useUnmergedTree = true)
    fun sees(vararg t: String) = t.forEach { texts(it).onFirst().assertIsDisplayed() }
    fun seesPart(vararg t: String) = t.forEach { texts(it, part = true).onFirst().assertIsDisplayed() }
    fun doesNotSee(vararg t: String) = t.forEach { texts(it, part = true).assertCountEquals(0) }
    fun count(t: String): Int = texts(t).fetchSemanticsNodes().size
    fun seesLabel(vararg l: String) = l.forEach { compose.onAllNodesWithContentDescription(it, substring = true, useUnmergedTree = true).onFirst().assertIsDisplayed() }
    fun labels(part: String): Int = compose.onAllNodesWithContentDescription(part, substring = true, useUnmergedTree = true).fetchSemanticsNodes().size

    /** The card, row, chip or button that says [t]. */
    fun control(t: String): SemanticsNodeInteraction = compose.onNode((hasText(t) or hasContentDescription(t)) and hasClickAction())
    fun hasControl(t: String): Boolean = compose.onAllNodes((hasText(t) or hasContentDescription(t)) and hasClickAction()).fetchSemanticsNodes().isNotEmpty()
    fun tap(t: String) { control(t).performClick(); compose.waitForIdle() }
    /** Lets the rereads after a command run (they wait up to about 10 s while the read side catches up). */
    fun settle() {
        repeat(12) {
            org.robolectric.Shadows.shadowOf(android.os.Looper.getMainLooper()).idleFor(java.time.Duration.ofSeconds(1))
            compose.waitForIdle()
        }
    }

    /** A text field, by its visible label, with or without the unit. */
    fun field(label: String): SemanticsNodeInteraction =
        compose.onNode(hasSetTextAction() and (hasContentDescription(label) or hasContentDescription("$label, ", substring = true)))
    fun type(label: String, value: String) { field(label).performTextReplacement(value); compose.waitForIdle() }

    /** Whether the field takes typing (a locked one does not). */
    fun accepts(label: String): Boolean =
        compose.onAllNodes(hasSetTextAction() and isEnabled() and (hasContentDescription(label) or hasContentDescription("$label, ", substring = true))).fetchSemanticsNodes().isNotEmpty()

    /** Picks a date: opens the calendar, switches to typing and confirms. */
    fun date(label: String, value: LocalDate) {
        compose.onNode(hasContentDescription("$label, ", substring = true) and hasClickAction()).performClick()
        compose.waitForIdle()
        compose.onNode(hasContentDescription("entrada de texto", substring = true) and hasClickAction()).performClick()
        compose.waitForIdle()
        compose.onNode(hasSetTextAction() and hasAnyAncestor(isDialog()) and hasText("Data", substring = true)).performTextReplacement("%02d%02d%04d".format(value.dayOfMonth, value.monthValue, value.year))
        compose.waitForIdle()
        tap("OK")
    }

    /** The texts given, from top to bottom of the screen. */
    fun order(vararg t: String): List<String> = t.sortedBy { texts(it).onFirst().getUnclippedBoundsInRoot().top }
}
