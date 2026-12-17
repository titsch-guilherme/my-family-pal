package com.myfamilypal.feature.menu

import android.os.Looper
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.junit4.ComposeContentTestRule
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.isRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performTextReplacement
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.menu.adapters.inbound.MenuChanges
import com.myfamilypal.feature.menu.adapters.inbound.MenuMealRoute
import com.myfamilypal.feature.menu.adapters.inbound.MenuMealViewModel
import com.myfamilypal.feature.menu.adapters.inbound.MenuRoute
import com.myfamilypal.feature.menu.adapters.inbound.MenuTodayRoute
import com.myfamilypal.feature.menu.adapters.inbound.MenuTodayViewModel
import com.myfamilypal.feature.menu.adapters.inbound.MenuWeekViewModel
import com.myfamilypal.feature.menu.application.MenuUseCases
import com.myfamilypal.feature.menu.domain.MenuClock
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.MenuMeal
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.fake.FAKE_MENU_TODAY
import com.myfamilypal.feature.menu.fake.FakeMenuGateway
import com.myfamilypal.feature.menu.fake.FakeMenuPersona
import com.myfamilypal.feature.menu.fake.FakeMenuState
import java.time.Duration
import java.time.LocalDate
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** Navigation of the tests: records the routes and the "back" presses. */
class RecordingNavigator : MfpNavigator {
    val routes = mutableListOf<MfpRoute>()
    var backs = 0
    override fun navigate(route: MfpRoute) {
        routes += route
    }
    override fun back() {
        backs += 1
    }
}

val WEEK: LocalDate = LocalDate.of(2026, 12, 7)
val NEXT_WEEK: LocalDate = LocalDate.of(2026, 12, 14)

/** The example family of the prototype Cardapio (Guilherme, Marina and Lia; today 12/12/2026) over the in-memory gateway. */
class MenuWorld(persona: FakeMenuPersona = FakeMenuPersona.Adult, service: (MenuGateway) -> MenuGateway = { it }) {
    val state = FakeMenuState(persona)
    val gateway = FakeMenuGateway(state)
    val useCases = MenuUseCases(service(gateway), MenuClock { FAKE_MENU_TODAY })
    val changes = MenuChanges()
    val navigator = RecordingNavigator()

    /** The next week generated as a draft (the web's `stateWithDraft`). */
    fun withDraft() = apply { runBlocking { gateway.generateMenu("familia-exemplo", NEXT_WEEK, replaceExisting = false, includeLateSnack = false) } }

    fun menu(weekStart: LocalDate) = state.menus[weekStart]
    fun meal(date: LocalDate, meal: Meal): MenuMeal? = state.menus[com.myfamilypal.feature.menu.domain.MenuRules.mondayOf(date)]?.meals?.firstOrNull { it.date == date && it.meal == meal }
}

/** Menu screens rendered on the JVM with Robolectric, in pt-BR and compact, over the example family. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
abstract class MenuScreenTest {
    @get:Rule val compose = createComposeRule()
    protected fun screens(world: MenuWorld = MenuWorld()) = MenuScreens(compose, world)
}

class MenuScreens(
    private val compose: ComposeContentTestRule,
    val world: MenuWorld,
    /** What wraps the screen: the theme here; the captures add the app frame (theme, navigation suite). */
    private val frame: @Composable (@Composable () -> Unit) -> Unit = { MfpTheme { it() } },
) {
    private var current by mutableStateOf<(@Composable () -> Unit)?>(null)
    private var started = false

    fun show(screen: @Composable () -> Unit) {
        current = screen
        if (!started) {
            started = true
            compose.setContent { CompositionLocalProvider(LocalMfpNavigator provides world.navigator) { frame { key(current) { current?.invoke() } } } }
        }
        idle()
    }

    fun week(weekStart: LocalDate? = null) = MenuWeekViewModel(world.useCases, world.changes).also { vm ->
        show { MenuRoute(vm) }
        if (weekStart != null) {
            vm.goWeek(weekStart)
            idle()
        }
    }

    fun meal(date: LocalDate, meal: Meal) = MenuMealViewModel(world.useCases, world.changes).also { vm -> show { MenuMealRoute(date.toString(), meal.wire, vm) } }
    fun today() = MenuTodayViewModel(world.useCases, world.changes).also { vm -> show { MenuTodayRoute(vm) } }

    fun type(label: String, text: String) {
        compose.onAllNodes(hasContentDescription(label, substring = true) and hasSetTextAction())[0].performTextReplacement(text)
        idle()
    }

    fun idle(ms: Long = 0) {
        compose.waitForIdle()
        if (ms > 0) shadowOf(Looper.getMainLooper()).idleFor(Duration.ofMillis(ms))
        shadowOf(Looper.getMainLooper()).idle()
        compose.waitForIdle()
    }

    fun count(text: String, substring: Boolean = false) = compose.onAllNodesWithText(text, substring = substring, useUnmergedTree = true).fetchSemanticsNodes().size
    fun exists(text: String, substring: Boolean = false) = assertTrue(count(text, substring) > 0, "expected the text \"$text\" on screen")
    fun absent(text: String, substring: Boolean = false) = assertEquals(0, count(text, substring), "did not expect the text \"$text\" on screen")

    fun hasLabel(label: String, substring: Boolean = false) =
        compose.onAllNodesWithContentDescription(label, substring = substring, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    fun tap(label: String, substring: Boolean = false) = compose.onAllNodesWithContentDescription(label, substring = substring)[0].press()
    fun click(text: String, substring: Boolean = false) = compose.onAllNodesWithText(text, substring = substring)[0].press()

    /** Clicks without scrolling the page first: a capture keeps the page where the prototype shows it under a sheet. */
    fun clickInPlace(text: String) = compose.onAllNodesWithText(text)[0].press(scroll = false)

    fun clickLast(text: String, substring: Boolean = false) {
        val nodes = compose.onAllNodesWithText(text, substring = substring)
        nodes[nodes.fetchSemanticsNodes().size - 1].press()
    }

    /** Recipe names of the meal cards on screen, in the order of the semantics tree. */
    fun mealNames(): List<String> {
        fun walk(n: androidx.compose.ui.semantics.SemanticsNode): List<String> =
            n.config.getOrNull(SemanticsProperties.Text).orEmpty().map { it.text }.filter { it in MEAL_NAMES } + n.children.flatMap(::walk)
        return walk(compose.onAllNodes(isRoot(), useUnmergedTree = true).fetchSemanticsNodes().first())
    }

    /** Texts inside the coverage row of a member ("coverage-marina-met" when met). */
    fun coverageTags(memberId: String): List<String> =
        compose.onAllNodes(hasTestTag("coverage-$memberId") or hasTestTag("coverage-$memberId-met"), useUnmergedTree = true).fetchSemanticsNodes()
            .mapNotNull { it.config.getOrNull(SemanticsProperties.TestTag) }

    fun textsUnder(tag: String): String =
        compose.onAllNodes(hasTestTag(tag), useUnmergedTree = true).fetchSemanticsNodes().firstOrNull()?.let { node ->
            fun collect(n: androidx.compose.ui.semantics.SemanticsNode): List<String> =
                n.config.getOrNull(SemanticsProperties.Text).orEmpty().map { it.text } + n.children.flatMap(::collect)
            collect(node).joinToString(" ")
        }.orEmpty()


    private fun SemanticsNodeInteraction.press(scroll: Boolean = true) {
        if (scroll) runCatching { performScrollTo() }
        val config = fetchSemanticsNode().config
        if (config.contains(SemanticsProperties.Disabled)) return idle()
        if (config.contains(SemanticsActions.OnClick)) performSemanticsAction(SemanticsActions.OnClick) else performClick()
        idle()
    }

    companion object {
        val MEAL_NAMES = listOf(
            "Pão com ovos mexidos", "Frango ao curry com arroz", "Iogurte com granola", "Omelete de legumes",
            "Arroz com frango grelhado", "Sopa de legumes com frango", "Salada de grão-de-bico", "Mamão com aveia",
        )
    }
}
