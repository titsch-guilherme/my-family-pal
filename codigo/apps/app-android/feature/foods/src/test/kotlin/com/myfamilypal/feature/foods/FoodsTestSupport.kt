package com.myfamilypal.feature.foods

import android.os.Looper
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.junit4.ComposeContentTestRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.adapters.inbound.FamilyFoodViewModel
import com.myfamilypal.feature.foods.adapters.inbound.FoodAllergensRoute
import com.myfamilypal.feature.foods.adapters.inbound.FoodDetailRoute
import com.myfamilypal.feature.foods.adapters.inbound.FoodDetailViewModel
import com.myfamilypal.feature.foods.adapters.inbound.FoodFormRoute
import com.myfamilypal.feature.foods.adapters.inbound.FoodFormViewModel
import com.myfamilypal.feature.foods.adapters.inbound.FoodMeasuresRoute
import com.myfamilypal.feature.foods.adapters.inbound.FoodsChanges
import com.myfamilypal.feature.foods.adapters.inbound.FoodsListViewModel
import com.myfamilypal.feature.foods.adapters.inbound.FoodsRoute
import com.myfamilypal.feature.foods.application.FoodsUseCases
import com.myfamilypal.feature.foods.fake.FakeFoodsGateway
import com.myfamilypal.feature.foods.fake.FakeFoodsState
import com.myfamilypal.feature.foods.fake.FakePersona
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

/** The example family of the prototypes (Guilherme, Marina and Lia) over the in-memory gateway. */
class FoodsWorld(persona: FakePersona = FakePersona.Adult) {
    val state = FakeFoodsState(persona)
    val gateway = FakeFoodsGateway(state)
    val useCases = FoodsUseCases(gateway)
    val changes = FoodsChanges()
    val navigator = RecordingNavigator()

    fun food(id: String) = state.family.firstOrNull { it.foodId == id }
}

/** Renders a food screen in pt-BR with the world's navigator. */
class FoodsScreens(private val compose: ComposeContentTestRule, val world: FoodsWorld = FoodsWorld()) {
    private var current by mutableStateOf<(@Composable () -> Unit)?>(null)
    private var started = false

    /** Shows [screen]; a second call swaps the screen (the rule sets the content only once). */
    fun show(screen: @Composable () -> Unit) {
        current = screen
        if (!started) {
            started = true
            compose.setContent { CompositionLocalProvider(LocalMfpNavigator provides world.navigator) { MfpTheme { key(current) { current?.invoke() } } } }
        }
        idle()
    }

    fun list() = FoodsListViewModel(world.useCases, world.changes).also { vm -> show { FoodsRoute(vm) } }
    fun detail(id: String) = FoodDetailViewModel(world.useCases, world.changes).also { vm -> show { FoodDetailRoute(id, vm) } }
    fun form(id: String? = null) = FoodFormViewModel(world.useCases, world.changes).also { vm -> show { FoodFormRoute(id, vm) } }
    fun measures(id: String) = FamilyFoodViewModel(world.useCases, world.changes).also { vm -> show { FoodMeasuresRoute(id, vm) } }
    fun allergens(id: String) = FamilyFoodViewModel(world.useCases, world.changes).also { vm -> show { FoodAllergensRoute(id, vm) } }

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

    fun click(text: String, substring: Boolean = false) {
        compose.onAllNodesWithText(text, substring = substring)[0].apply { runCatching { performScrollTo() } }.performClick()
        idle()
    }
}
