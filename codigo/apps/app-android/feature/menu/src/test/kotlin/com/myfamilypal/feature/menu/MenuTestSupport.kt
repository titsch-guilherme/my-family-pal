package com.myfamilypal.feature.menu

import android.os.Looper
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.focus.FocusManager
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.TouchInjectionScope
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.junit4.ComposeContentTestRule
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.isRoot
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performImeAction
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performTextReplacement
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipeLeft
import androidx.compose.ui.test.swipeRight
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.components.LocalMfpOnline
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.PickedFood
import com.myfamilypal.core.navigation.PickedFoods
import com.myfamilypal.core.networking.FixedConnectivity
import com.myfamilypal.feature.menu.adapters.inbound.MenuChanges
import com.myfamilypal.feature.menu.adapters.inbound.MenuMealRoute
import com.myfamilypal.feature.menu.adapters.inbound.MenuMealViewModel
import com.myfamilypal.feature.menu.adapters.inbound.MenuPlanRoute
import com.myfamilypal.feature.menu.adapters.inbound.MenuPlanViewModel
import com.myfamilypal.feature.menu.adapters.inbound.MenuRoute
import com.myfamilypal.feature.menu.adapters.inbound.MenuTodayRoute
import com.myfamilypal.feature.menu.adapters.inbound.MenuTodayViewModel
import com.myfamilypal.feature.menu.adapters.inbound.MenuWeekViewModel
import com.myfamilypal.feature.menu.adapters.inbound.ShoppingRoute
import com.myfamilypal.feature.menu.adapters.inbound.ShoppingViewModel
import com.myfamilypal.feature.menu.application.MenuUseCases
import com.myfamilypal.feature.menu.application.ShoppingUseCases
import com.myfamilypal.feature.menu.domain.MenuChoice
import com.myfamilypal.feature.menu.domain.MenuClock
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.MenuMeal
import com.myfamilypal.feature.menu.domain.MenuPlan
import com.myfamilypal.feature.menu.domain.MenuPlans
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.ShoppingSnapshot
import com.myfamilypal.feature.menu.domain.ShoppingSnapshots
import com.myfamilypal.feature.menu.fake.FAKE_MENU_TODAY
import com.myfamilypal.feature.menu.fake.FAKE_PLATE
import com.myfamilypal.feature.menu.fake.FakeMenuGateway
import com.myfamilypal.feature.menu.fake.FakeMenuPersona
import com.myfamilypal.feature.menu.fake.FakeMenuState
import java.time.Duration
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.ZoneId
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
    private val served = service(gateway)

    /** What was planned step by step, as kept on the device. */
    val plans = MemoryMenuPlans()
    /** The day of the device. */
    var today: LocalDate = FAKE_MENU_TODAY
    val useCases = MenuUseCases(served, plans, MenuClock { today })
    val changes = MenuChanges()

    /** The way back of what is picked in the search of the diary. */
    val pickedFoods = PickedFoods()
    val navigator = RecordingNavigator()

    /** The shopping list: the copy on the device, the connection and the clock (9:30, as in the prototype). */
    val snapshots = MemoryShoppingSnapshots()
    val connectivity = FixedConnectivity()
    val shopping = ShoppingUseCases(served, snapshots) { SHOPPING_NOW }

    /** The next week generated as a draft (the web's `stateWithDraft`). */
    fun withDraft() = apply { runBlocking { gateway.generateMenu("familia-exemplo", NEXT_WEEK, replaceExisting = false, includeLateSnack = false) } }

    /** Saturday's meals with flexible ingredients (the web's `flexible` persona). */
    fun withFlexible() = apply { state.withFlexible() }

    /** Saturday's lunch with four foods (the web's `several` persona). */
    fun withSeveral() = apply { state.withSeveral() }

    /** What someone picks in the search the screen has just opened, which closes on it. */
    fun pickInSearch(vararg foods: PickedFood) {
        val search = navigator.routes.last() as MfpRoute.MenuFoodSearch
        pickedFoods.give(PickedFoods.Picked(search.date, search.meal, foods.toList(), search.swap))
    }

    /** Marina's target is met today (the web's `targetMet` persona). */
    fun withTargetMet() = apply { state.withTargetMet() }

    /** A menu left half made on this device. */
    fun withPlan(plan: MenuPlan) = apply { plans.stored[plan.weekStart] = plan }
    fun kept(weekStart: LocalDate = NEXT_WEEK) = plans.stored[weekStart]

    fun menu(weekStart: LocalDate) = state.menus[weekStart]
    fun meal(date: LocalDate, meal: Meal): MenuMeal? = state.menus[com.myfamilypal.feature.menu.domain.MenuRules.mondayOf(date)]?.meals?.firstOrNull { it.date == date && it.meal == meal }
}

val SHOPPING_NOW: Long = LocalDateTime.of(2026, 12, 12, 9, 30).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli()

class MemoryMenuPlans(val stored: MutableMap<LocalDate, MenuPlan> = mutableMapOf()) : MenuPlans {
    override suspend fun read(ctx: MenuContext, weekStart: LocalDate) = stored[weekStart]
    override suspend fun write(ctx: MenuContext, plan: MenuPlan) {
        stored[plan.weekStart] = plan
    }
    override suspend fun remove(ctx: MenuContext, weekStart: LocalDate) {
        stored -= weekStart
    }
}

const val OMELETTE = "receita-omelete-de-legumes"
const val BREAD = "receita-pao-com-ovos-mexidos"
const val PORRIDGE = "receita-mingau-de-aveia"
const val TOFU = "receita-tofu-xadrez"
const val FRUIT = "receita-fruta-com-castanhas"
const val PANCAKE = "receita-panqueca-de-banana"
const val RICE_EGG = "receita-arroz-feijao-e-ovo"
const val PASTA = "receita-macarrao-com-lentilha"
const val SALAD = "receita-salada-de-grao-de-bico"
const val SHAKE = "receita-vitamina-de-morango"
const val HUMMUS = "receita-sanduiche-de-homus"
const val SOUP = "receita-sopa-de-lentilha"
const val PIE = "receita-escondidinho-de-legumes"

/** A recipe as the search gives it. */
fun pickedRecipe(id: String, name: String = id, servings: Double = 1.0) = PickedFood(isFood = false, id, null, servings, name)

/** A food of the prototype's plate, in the quantity the search starts with: 0 is the rice, then the beans, the egg and the salad. */
fun pickedFood(plate: Int) = FAKE_PLATE[plate].run { PickedFood(isFood, itemId, measureId, quantity, name) }

/** A plan of the next week, last changed today. */
fun planOf(choices: List<MenuChoice> = emptyList(), meals: List<Meal> = MenuPlan.FIRST_MEALS) = MenuPlan(NEXT_WEEK, meals, choices, savedOn = FAKE_MENU_TODAY)

/** The four meals of a day, breakfast to dinner. */
fun dayOf(date: LocalDate, dishes: List<String?> = listOf(BREAD, TOFU, FRUIT, OMELETTE)) = MenuPlan.FIRST_MEALS.zip(dishes) { meal, id -> MenuChoice(date, meal, id) }

class MemoryShoppingSnapshots(var stored: ShoppingSnapshot? = null) : ShoppingSnapshots {
    override suspend fun read() = stored
    override suspend fun write(snapshot: ShoppingSnapshot) {
        stored = snapshot
    }
    override suspend fun clear() {
        stored = null
    }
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
    private lateinit var focus: FocusManager
    private var shownPlan: MenuPlanViewModel? = null

    fun show(screen: @Composable () -> Unit) {
        current = screen
        if (!started) {
            started = true
            compose.setContent {
                focus = LocalFocusManager.current
                CompositionLocalProvider(LocalMfpNavigator provides world.navigator, LocalMfpOnline provides world.connectivity.online.collectAsState().value) { frame { key(current) { current?.invoke() } } }
            }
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

    fun meal(date: LocalDate, meal: Meal) = MenuMealViewModel(world.useCases, world.changes, world.pickedFoods).also { vm -> show { MenuMealRoute(date.toString(), meal.wire, vm) } }
    /** The step by step of the next week, over what was kept of it ([plan] keeps one first). */
    fun plan(resume: Boolean = false, plan: MenuPlan? = null): MenuPlanViewModel {
        plan?.let(world::withPlan)
        return MenuPlanViewModel(world.useCases, world.changes, world.pickedFoods).also { vm ->
            shownPlan = vm
            show { MenuPlanRoute(NEXT_WEEK.toString(), resume, vm) }
        }
    }

    /** "Trocar" of the only dish of the meal on screen. */
    fun swap(vararg foods: PickedFood) {
        click("Trocar")
        pick(*foods)
    }

    /** Picks in the search that is open. */
    fun pick(vararg foods: PickedFood) {
        world.pickInSearch(*foods)
        // The step by step comes back to the screen when the search closes.
        shownPlan?.refresh()
        idle()
    }

    fun today() = MenuTodayViewModel(world.useCases, world.changes).also { vm -> show { MenuTodayRoute(vm) } }

    fun shopping() = ShoppingViewModel(world.shopping, world.connectivity).also { vm -> show { ShoppingRoute(vm) } }

    private fun shoppingLines(section: String): List<String> =
        compose.onAllNodesWithContentDescription(section).fetchSemanticsNodes().firstOrNull()?.children.orEmpty()
            // A row is a node of its own when it is dragged, and only its parts when not.
            .flatMap { listOf(it) + it.children }
            .mapNotNull { row -> row.config.getOrNull(SemanticsProperties.Text)?.joinToString(" · ") { it.text } }

    /** The lines to buy, in order: "Cebola · 2 grandes". */
    fun toBuy() = shoppingLines("A comprar")

    /** The bought lines, in order; empty while they are collapsed. */
    fun bought() = shoppingLines("Comprados")

    fun isDisabled(label: String) = compose.onAllNodesWithContentDescription(label)[0].fetchSemanticsNode().config.contains(SemanticsProperties.Disabled)
    fun isTextDisabled(text: String) = compose.onAllNodesWithText(text)[0].fetchSemanticsNode().config.contains(SemanticsProperties.Disabled)

    /** The keyboard's "Concluído" on a field. */
    fun submit(label: String) {
        compose.onAllNodes(hasContentDescription(label) and hasSetTextAction())[0].performImeAction()
        idle()
    }

    /** Leaves the field being typed in. */
    fun leaveField() {
        compose.runOnIdle { focus.clearFocus() }
        idle()
    }

    /** Drags the grip of an item by a number of lines (52 dp each); negative goes up. */
    fun dragLines(name: String, lines: Int) {
        compose.onAllNodesWithContentDescription("Mover $name")[0].performTouchInput {
            down(center)
            repeat(10) { moveBy(Offset(0f, lines * 52.dp.toPx() / 10)) }
            up()
        }
        idle()
    }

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

    /** Lets the clock of the screen run, for what waits to settle. */
    fun settle(ms: Long) {
        compose.mainClock.advanceTimeBy(ms)
        idle()
    }

    /** "Gerar" of the sheet, and on to the menu without waiting for the phrases (RF-ALI-CARDAPIO-018 C03). */
    fun generate() {
        click("Gerar")
        click("Ver agora")
    }

    fun count(text: String, substring: Boolean = false) = compose.onAllNodesWithText(text, substring = substring, useUnmergedTree = true).fetchSemanticsNodes().size
    fun exists(text: String, substring: Boolean = false) = assertTrue(count(text, substring) > 0, "expected the text \"$text\" on screen")
    fun absent(text: String, substring: Boolean = false) = assertEquals(0, count(text, substring), "did not expect the text \"$text\" on screen")

    /** Whether a screen reader reaches the text. */
    fun isHeard(text: String) =
        compose.onAllNodesWithText(text, useUnmergedTree = true).fetchSemanticsNodes().any { !it.config.contains(SemanticsProperties.HideFromAccessibility) }

    fun hasLabel(label: String, substring: Boolean = false) =
        compose.onAllNodesWithContentDescription(label, substring = substring, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    fun tap(label: String, substring: Boolean = false) = compose.onAllNodesWithContentDescription(label, substring = substring)[0].press()
    /** The finger going sideways over the content, as the hand does: to the left, the next period; to the right, the previous. */
    fun swipeLeft() = swipe { swipeLeft(startX = right * 0.8f, endX = right * 0.2f) }
    fun swipeRight() = swipe { swipeRight(startX = right * 0.2f, endX = right * 0.8f) }
    private fun swipe(gesture: TouchInjectionScope.() -> Unit) {
        compose.onRoot().performTouchInput(gesture)
        idle()
    }

    fun click(text: String, substring: Boolean = false) = compose.onAllNodesWithText(text, substring = substring)[0].press()

    /** Clicks without scrolling the page first: a capture keeps the page where the prototype shows it under a sheet. */
    fun clickInPlace(text: String) = compose.onAllNodesWithText(text)[0].press(scroll = false)

    fun tapInPlace(label: String) = compose.onAllNodesWithContentDescription(label)[0].press(scroll = false)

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

    /** Texts inside the coverage row of a member ("coverage-marina-met" when the target is met). */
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
