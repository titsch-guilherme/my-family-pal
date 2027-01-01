package com.myfamilypal.feature.foods

import android.os.Looper
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.TouchInjectionScope
import androidx.compose.ui.test.junit4.ComposeContentTestRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipeLeft
import androidx.compose.ui.test.swipeRight
import com.myfamilypal.core.designsystem.components.LocalMfpOnline
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.AppNotice
import com.myfamilypal.core.navigation.AppNotices
import com.myfamilypal.core.navigation.CreatedFood
import com.myfamilypal.core.navigation.IngredientFor
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.PickedFoods
import com.myfamilypal.core.navigation.SuggestedTarget
import com.myfamilypal.core.networking.FixedConnectivity
import com.myfamilypal.feature.foods.domain.HealthNoticeSeen
import com.myfamilypal.feature.foods.adapters.inbound.FamilyFoodViewModel
import com.myfamilypal.feature.foods.adapters.inbound.FoodAllergensRoute
import com.myfamilypal.feature.foods.adapters.inbound.FoodMenuMealsRoute
import com.myfamilypal.feature.foods.adapters.inbound.FoodBarcodeRoute
import com.myfamilypal.feature.foods.adapters.inbound.FoodBarcodeViewModel
import com.myfamilypal.feature.foods.adapters.inbound.FoodDetailRoute
import com.myfamilypal.feature.foods.adapters.inbound.FoodDetailViewModel
import com.myfamilypal.feature.foods.adapters.inbound.FoodFormRoute
import com.myfamilypal.feature.foods.adapters.inbound.FoodFormViewModel
import com.myfamilypal.feature.foods.adapters.inbound.FoodMeasuresRoute
import com.myfamilypal.feature.foods.adapters.inbound.FoodsChanges
import com.myfamilypal.feature.foods.adapters.inbound.FoodsListViewModel
import com.myfamilypal.feature.foods.adapters.inbound.FoodsRoute
import com.myfamilypal.feature.foods.application.DiaryUseCases
import com.myfamilypal.feature.foods.application.FoodsUseCases
import com.myfamilypal.feature.foods.adapters.inbound.DailyFoodsRoute
import com.myfamilypal.feature.foods.adapters.inbound.DailyFoodsViewModel
import com.myfamilypal.feature.foods.adapters.inbound.DiaryRoute
import com.myfamilypal.feature.foods.adapters.inbound.EditEntryRoute
import com.myfamilypal.feature.foods.adapters.inbound.AddFoodRoute
import com.myfamilypal.feature.foods.adapters.inbound.TargetsRoute
import com.myfamilypal.feature.foods.adapters.inbound.TargetsEditRoute
import com.myfamilypal.feature.foods.adapters.inbound.TargetsHistoryRoute
import com.myfamilypal.feature.foods.adapters.inbound.RestrictionsRoute
import com.myfamilypal.feature.foods.adapters.inbound.DietRoute
import com.myfamilypal.feature.foods.adapters.inbound.AllergiesRoute
import com.myfamilypal.feature.foods.adapters.inbound.TargetsSuggestRoute
import com.myfamilypal.feature.foods.adapters.inbound.TargetsSuggestViewModel
import com.myfamilypal.feature.foods.adapters.inbound.TargetsViewModel
import com.myfamilypal.feature.foods.adapters.inbound.RestrictionsViewModel
import com.myfamilypal.feature.foods.adapters.inbound.MealDetailRoute
import com.myfamilypal.feature.foods.adapters.inbound.MenuFoodSearchRoute
import com.myfamilypal.feature.foods.adapters.inbound.NutrientsRoute
import com.myfamilypal.feature.foods.adapters.inbound.AddFoodViewModel
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.performTextReplacement
import com.myfamilypal.feature.foods.adapters.inbound.DiaryViewModel
import com.myfamilypal.feature.foods.fake.FAKE_DIARY_NOW
import com.myfamilypal.feature.foods.fake.FakeFoodsGateway
import com.myfamilypal.feature.foods.fake.FakeFoodsState
import com.myfamilypal.feature.foods.fake.FakePersona
import androidx.compose.runtime.SideEffect
import androidx.compose.ui.Modifier
import com.myfamilypal.feature.foods.adapters.inbound.BarcodeReader
import com.myfamilypal.feature.foods.adapters.inbound.CameraAccess
import com.myfamilypal.feature.foods.adapters.inbound.CameraPermission
import com.myfamilypal.feature.foods.adapters.inbound.LocalBarcodeReader
import com.myfamilypal.feature.foods.domain.BarcodeFormat
import com.myfamilypal.feature.foods.domain.FoodsGateway
import org.robolectric.Shadows.shadowOf
import java.time.Duration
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

/** The barcode reader without a camera: the test grants or denies access and "reads" codes. */
class FakeBarcodeReader : BarcodeReader {
    var access by mutableStateOf(CameraAccess.Granted)
    var grantOnRequest = true
    var torch = false
        private set
    private var onRead: ((String, BarcodeFormat) -> Unit)? = null
    private var onLowLight: ((Boolean) -> Unit)? = null

    @Composable
    override fun permission() = CameraPermission(access) { access = if (grantOnRequest) CameraAccess.Granted else CameraAccess.Denied }

    @Composable
    override fun Viewfinder(torch: Boolean, onRead: (String, BarcodeFormat) -> Unit, onLowLight: (Boolean) -> Unit, modifier: Modifier) {
        SideEffect {
            this.torch = torch
            this.onRead = onRead
            this.onLowLight = onLowLight
        }
    }

    val open get() = onRead != null

    fun read(code: String, format: BarcodeFormat = BarcodeFormat.Ean13) = checkNotNull(onRead) { "the camera is not open" }(code, format)
    fun lowLight(dark: Boolean) = checkNotNull(onLowLight)(dark)
}

/** The example family of the prototypes (Guilherme, Marina and Lia) over the in-memory gateway. */
class FoodsWorld(persona: FakePersona = FakePersona.Adult, service: (FoodsGateway) -> FoodsGateway = { it }) {
    val state = FakeFoodsState(persona)
    val gateway = FakeFoodsGateway(state)
    private val answers = service(gateway)
    val useCases = FoodsUseCases(answers)
    var now = FAKE_DIARY_NOW
    val diary = DiaryUseCases(answers) { now }
    val changes = FoodsChanges()
    val pickedFoods = PickedFoods()
    val notices = AppNotices()

    /** The messages of the app, over whatever screen is open. */
    val told = mutableListOf<AppNotice>()
    val createdFood = CreatedFood()
    val navigator = RecordingNavigator()
    val reader = FakeBarcodeReader()

    /** First opening of "Dieta e alergias" on this device; the notice shows once. */
    var firstOpening = true
    val healthNotice = HealthNoticeSeen { firstOpening.also { firstOpening = false } }

    /** The connection of the diary (RN-ALI-DIARIO-019); `set(false)` drops it. */
    val connectivity = FixedConnectivity()

    fun food(id: String) = state.family.firstOrNull { it.foodId == id }
}

/** Renders a food screen in pt-BR with the world's navigator. */
class FoodsScreens(
    private val compose: ComposeContentTestRule,
    val world: FoodsWorld = FoodsWorld(),
    /** What wraps the screen: the theme here; the captures add the app frame (theme, navigation suite). */
    private val frame: @Composable (@Composable () -> Unit) -> Unit = { MfpTheme { it() } },
) {
    private var current by mutableStateOf<(@Composable () -> Unit)?>(null)
    private var started = false

    /** Shows [screen]; a second call swaps the screen (the rule sets the content only once). */
    fun show(screen: @Composable () -> Unit) {
        current = screen
        if (!started) {
            started = true
            compose.setContent { CompositionLocalProvider(LocalMfpNavigator provides world.navigator, LocalMfpOnline provides world.connectivity.online.collectAsState().value, LocalBarcodeReader provides world.reader) { LaunchedEffect(Unit) { world.notices.notices.collect { world.told += it } }; frame { key(current) { current?.invoke() } } } }
        }
        idle()
    }

    fun list() = FoodsListViewModel(world.diary, world.useCases, world.changes).also { vm -> show { FoodsRoute(vm) } }
    fun barcode(ingredientFor: IngredientFor? = null, givesCode: Boolean = false) = FoodBarcodeViewModel(world.diary, world.useCases, world.changes, world.createdFood).also { vm -> show { FoodBarcodeRoute(vm, ingredientFor, givesCode) } }
    fun detail(id: String) = FoodDetailViewModel(world.diary, world.useCases, world.changes).also { vm -> show { FoodDetailRoute(id, vm) } }
    fun form(id: String? = null, barcode: String? = null, ingredientFor: IngredientFor? = null) =
        FoodFormViewModel(world.useCases, world.changes, world.createdFood).also { vm -> show { FoodFormRoute(id, vm, barcode, ingredientFor) } }
    fun measures(id: String) = FamilyFoodViewModel(world.useCases, world.changes).also { vm -> show { FoodMeasuresRoute(id, vm) } }
    fun allergens(id: String) = FamilyFoodViewModel(world.useCases, world.changes).also { vm -> show { FoodAllergensRoute(id, vm) } }
    fun menuMeals(id: String) = FamilyFoodViewModel(world.useCases, world.changes).also { vm -> show { FoodMenuMealsRoute(id, vm) } }
    fun diary(member: String? = null, date: String? = null) = DiaryViewModel(world.diary, world.useCases, world.changes, world.connectivity, world.notices).also { vm -> show { DiaryRoute(member, date, vm) } }
    fun meal(meal: String, member: String = "guilherme", date: String = "2026-12-12") =
        DiaryViewModel(world.diary, world.useCases, world.changes, world.connectivity, world.notices).also { vm -> show { MealDetailRoute(member, date, meal, vm) } }
    /** Follows the last "Alterar registro" the diary opened (MfpRoute.DiaryEntryEdit). */
    fun edit() = (world.navigator.routes.last() as com.myfamilypal.core.navigation.MfpRoute.DiaryEntryEdit).let { r ->
        DiaryViewModel(world.diary, world.useCases, world.changes, world.connectivity, world.notices).also { vm -> show { EditEntryRoute(r.memberId, r.date, r.entryId, vm) } }
    }
    /** "Alterar registro" of one entry of today. */
    fun editEntry(entryId: String, member: String = "guilherme", date: String = "2026-12-12") =
        DiaryViewModel(world.diary, world.useCases, world.changes, world.connectivity, world.notices).also { vm -> show { EditEntryRoute(member, date, entryId, vm) } }
    fun nutrients(member: String = "guilherme", date: String = "2026-12-12") =
        DiaryViewModel(world.diary, world.useCases, world.changes, world.connectivity, world.notices).also { vm -> show { NutrientsRoute(member, date, vm) } }
    private fun targetsVm() = TargetsViewModel(world.diary, world.useCases, world.changes)
    private fun restrictionsVm() = RestrictionsViewModel(world.diary, world.useCases, world.changes, world.healthNotice)
    fun targets(member: String = "guilherme") = targetsVm().also { vm -> show { TargetsRoute(member, vm) } }
    fun targetsEdit(member: String = "guilherme", suggested: SuggestedTarget? = null) = targetsVm().also { vm -> show { TargetsEditRoute(member, suggested, vm) } }
    fun targetsSuggest(member: String = "guilherme") = TargetsSuggestViewModel(world.diary, world.useCases, world.changes).also { vm -> show { TargetsSuggestRoute(member, vm) }; idle(1) }
    fun targetsHistory(member: String = "guilherme") = targetsVm().also { vm -> show { TargetsHistoryRoute(member, vm) } }
    fun dailyFoods(member: String = "guilherme") = DailyFoodsViewModel(world.diary, world.useCases, world.changes).also { vm -> show { DailyFoodsRoute(member, vm) } }
    fun restrictions(member: String = "guilherme") = restrictionsVm().also { vm -> show { RestrictionsRoute(member, vm) } }
    fun diet(member: String = "guilherme") = restrictionsVm().also { vm -> show { DietRoute(member, vm) } }
    fun allergies(member: String = "guilherme") = restrictionsVm().also { vm -> show { AllergiesRoute(member, vm) } }

    /** Whether the control with [text] can be used (the "Salvar" of a form). */
    fun enabled(text: String) = !compose.onAllNodesWithText(text)[0].fetchSemanticsNode().config.contains(androidx.compose.ui.semantics.SemanticsProperties.Disabled)

    /** Whether the icon button called [label] is there and cannot be used. */
    fun disabled(label: String) = compose.onAllNodesWithContentDescription(label)[0].fetchSemanticsNode().config.contains(androidx.compose.ui.semantics.SemanticsProperties.Disabled)

    /** The text in the field whose accessible name starts with [label]. */
    fun valueOf(label: String) = compose.onAllNodes(hasContentDescription(label, substring = true) and hasSetTextAction())[0].fetchSemanticsNode()
        .config.getOrElseNullable(androidx.compose.ui.semantics.SemanticsProperties.EditableText) { null }?.text.orEmpty()

    fun add(member: String = "guilherme", date: String = "2026-12-12", meal: String = "", recipe: String? = null) =
        AddFoodViewModel(world.diary, world.useCases, world.changes, world.pickedFoods, world.notices).also { vm -> show { AddFoodRoute(member, date, meal, recipe, vm) } }

    /** The same search for a meal of the menu, on Monday 14 (RF-ALI-CARDAPIO-021). */
    fun addToMenu(meal: String = "lunch", room: Int = 10, swap: String? = null, date: String = "2026-12-14") =
        AddFoodViewModel(world.diary, world.useCases, world.changes, world.pickedFoods, world.notices).also { vm -> show { MenuFoodSearchRoute(date, meal, room, swap, vm) } }

    /** The [index]th field called [label], of a sheet with one for each item. */
    private fun fieldAt(label: String, index: Int) = compose.onAllNodes(hasContentDescription(label, substring = true) and hasSetTextAction())[index]
    fun valueAt(label: String, index: Int) = fieldAt(label, index).fetchSemanticsNode().config.getOrElseNullable(androidx.compose.ui.semantics.SemanticsProperties.EditableText) { null }?.text
    fun typeAt(label: String, index: Int, text: String) {
        fieldAt(label, index).performTextReplacement(text)
        idle(400)
    }

    /** Types [text] in the field whose accessible name starts with [label] ("Calorias, kcal", "Descrição, opcional"). */
    fun type(label: String, text: String) {
        compose.onAllNodes(hasContentDescription(label, substring = true) and hasSetTextAction())[0].performTextReplacement(text)
        idle(400)
    }

    /** Back to the top of the screen's scroll, as the prototype states draw it after a tap further down. */
    fun top() {
        // Every scroll on screen: in the wide layouts the day's column is not the first one (the section tabs scroll too).
        val scrolls = compose.onAllNodes(androidx.compose.ui.test.hasScrollToIndexAction() or androidx.compose.ui.test.hasScrollAction())
        // Only lists and columns scrolled down: a sheet's drag also answers ScrollBy, and scrolling it would close it.
        scrolls.fetchSemanticsNodes().forEachIndexed { i, node ->
            val range = node.config.getOrElseNullable(androidx.compose.ui.semantics.SemanticsProperties.VerticalScrollAxisRange) { null }
            if (range != null && range.value() > 0f) {
                scrolls[i].performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.ScrollBy) { it(0f, -100_000f) }
            }
        }
        idle()
    }

    /** Lets the clock of the screen run, for what waits on it. */
    fun settle(ms: Long) {
        compose.mainClock.advanceTimeBy(ms)
        idle()
    }

    /** Runs what is due on the main looper, moving the clock [ms] forward (debounce, reloads). */
    fun idle(ms: Long = 0) {
        compose.waitForIdle()
        if (ms > 0) shadowOf(Looper.getMainLooper()).idleFor(Duration.ofMillis(ms))
        shadowOf(Looper.getMainLooper()).idle()
        compose.waitForIdle()
    }

    fun count(text: String, substring: Boolean = false) = compose.onAllNodesWithText(text, substring = substring, useUnmergedTree = true).fetchSemanticsNodes().size
    fun exists(text: String, substring: Boolean = false) = assertTrue(count(text, substring) > 0, "expected the text \"$text\" on screen")
    fun absent(text: String, substring: Boolean = false) = assertEquals(0, count(text, substring), "did not expect the text \"$text\" on screen")
    fun node(text: String, substring: Boolean = false): SemanticsNodeInteraction = compose.onNodeWithText(text, substring = substring, useUnmergedTree = true)

    /** Taps the element whose accessible name is [label] (icon buttons, the day title). */
    fun tap(label: String, substring: Boolean = false) {
        compose.onAllNodesWithContentDescription(label, substring = substring)[0].press()
    }

    /** Picks [option] of the choice field [label] (the layer over the field answers the tap, DIV-1160). */
    fun pick(label: String, option: String) {
        val nodes = compose.onAllNodesWithContentDescription(label)
        nodes[nodes.fetchSemanticsNodes().size - 1].press()
        clickLast(option)
    }

    /** Back to the top of a long form, where the prototype is drawn. */
    fun scrollToTop() {
        // In the large window the side navigation scrolls too, so every scrollable goes back.
        val scrollables = compose.onAllNodes(androidx.compose.ui.test.hasScrollAction())
        repeat(scrollables.fetchSemanticsNodes().size) { i ->
            scrollables[i].performSemanticsAction(SemanticsActions.ScrollBy) { it(0f, -100_000f) }
        }
        idle(1_000)
    }

    /** Scrolls until [text] is at the middle of the window's height, where a capture script item with `rolar_ate` is drawn. */
    fun scrollToMiddle(text: String) {
        val target = node(text).fetchSemanticsNode()
        val area = generateSequence(target.parent) { it.parent }.first {
            it.config.contains(SemanticsActions.ScrollBy) && it.config.contains(SemanticsProperties.VerticalScrollAxisRange)
        }
        val windowMiddle = compose.onRoot().fetchSemanticsNode().size.height / 2f
        val missing = target.positionInWindow.y + target.size.height / 2f - windowMiddle
        compose.runOnUiThread { area.config[SemanticsActions.ScrollBy].action?.invoke(0f, missing) }
        idle(1_000)
    }

    fun hasLabel(label: String, substring: Boolean = false) =
        compose.onAllNodesWithContentDescription(label, substring = substring, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    /** Clicks the [index]-th element with [text] (one per meal, as "Adicionar" or "Copiar de outro dia"). */
    fun clickAt(text: String, index: Int) {
        compose.onAllNodesWithText(text)[index].press()
    }

    /** Clicks the last element with [text] (an option of the sheet on top of the screen). */
    fun clickLast(text: String, substring: Boolean = false) {
        val nodes = compose.onAllNodesWithText(text, substring = substring)
        nodes[nodes.fetchSemanticsNodes().size - 1].press()
    }

    /** Activates the node by its click action (a touch could land on the floating action over the bottom of the list). */
    private fun SemanticsNodeInteraction.press() {
        runCatching { performScrollTo() }
        val config = fetchSemanticsNode().config
        // A disabled control does nothing, as on the device.
        if (config.contains(androidx.compose.ui.semantics.SemanticsProperties.Disabled)) return idle()
        if (config.contains(SemanticsActions.OnClick)) performSemanticsAction(SemanticsActions.OnClick) else performClick()
        idle()
    }

    /** The finger going sideways over the content, as the hand does: to the left, the next period; to the right, the previous. */
    fun swipeLeft() = swipe { swipeLeft(startX = right * 0.8f, endX = right * 0.2f) }
    fun swipeRight() = swipe { swipeRight(startX = right * 0.2f, endX = right * 0.8f) }
    private fun swipe(gesture: TouchInjectionScope.() -> Unit) {
        compose.onRoot().performTouchInput(gesture)
        idle()
    }

    fun click(text: String, substring: Boolean = false) {
        compose.onAllNodesWithText(text, substring = substring)[0].press()
    }
}
