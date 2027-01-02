package com.myfamilypal.feature.recipes

import android.os.Looper
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.junit4.ComposeContentTestRule
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performTextReplacement
import com.myfamilypal.core.designsystem.components.LocalMfpOnline
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.CreatedFood
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.networking.FixedConnectivity
import com.myfamilypal.feature.recipes.adapters.inbound.AppRecipeRoute
import com.myfamilypal.feature.recipes.adapters.inbound.AppRecipeViewModel
import com.myfamilypal.feature.recipes.adapters.inbound.RecipeDetailRoute
import com.myfamilypal.feature.recipes.adapters.inbound.RecipeDetailViewModel
import com.myfamilypal.feature.recipes.adapters.inbound.RecipeFormRoute
import com.myfamilypal.feature.recipes.adapters.inbound.RecipeFormViewModel
import com.myfamilypal.feature.recipes.adapters.inbound.RecipesChanges
import com.myfamilypal.feature.recipes.adapters.inbound.RecipesListViewModel
import com.myfamilypal.feature.recipes.adapters.inbound.RecipesRoute
import com.myfamilypal.feature.recipes.application.RecipesUseCases
import com.myfamilypal.feature.recipes.domain.RecipesGateway
import com.myfamilypal.feature.recipes.fake.FakeRecipesGateway
import com.myfamilypal.feature.recipes.fake.FakeRecipesPersona
import com.myfamilypal.feature.recipes.fake.FakeRecipesState
import java.time.Duration
import kotlin.test.assertEquals
import kotlin.test.assertTrue
import org.junit.Rule
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config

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
class RecipesWorld(persona: FakeRecipesPersona = FakeRecipesPersona.Adult, service: (RecipesGateway) -> RecipesGateway = { it }) {
    val state = FakeRecipesState(persona)
    val gateway = FakeRecipesGateway(state)
    val useCases = RecipesUseCases(service(gateway))
    val changes = RecipesChanges()
    val createdFood = CreatedFood()
    val connectivity = FixedConnectivity()
    val navigator = RecordingNavigator()

    fun recipe(id: String) = state.recipes.firstOrNull { it.recipeId == id }
}

/** Recipe screens rendered on the JVM with Robolectric, in pt-BR and compact, over the example family. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
abstract class RecipesScreenTest {
    @get:Rule val compose = createComposeRule()
    protected open fun world() = RecipesWorld()
    protected val s by lazy { RecipesScreens(compose, world()) }
}

class RecipesScreens(
    private val compose: ComposeContentTestRule,
    val world: RecipesWorld = RecipesWorld(),
    /** What wraps the screen: the theme here; the captures add the app frame (theme, navigation suite). */
    private val frame: @Composable (@Composable () -> Unit) -> Unit = { MfpTheme { it() } },
) {
    private var current by mutableStateOf<(@Composable () -> Unit)?>(null)
    private var started = false

    fun show(screen: @Composable () -> Unit) {
        current = screen
        if (!started) {
            started = true
            compose.setContent { CompositionLocalProvider(LocalMfpNavigator provides world.navigator, LocalMfpOnline provides world.connectivity.online.collectAsState().value) { frame { key(current) { current?.invoke() } } } }
        }
        idle()
    }

    fun list(meal: String? = null) = RecipesListViewModel(world.useCases, world.changes).also { vm -> show { RecipesRoute(vm, meal) } }
    fun detail(id: String = CURRY) = RecipeDetailViewModel(world.useCases, world.changes).also { vm -> show { RecipeDetailRoute(id, vm) } }
    fun appRecipe(id: String = "receita-feijao-caseiro", useCases: RecipesUseCases = world.useCases) =
        AppRecipeViewModel(useCases, world.changes).also { vm -> show { AppRecipeRoute(id, vm) } }
    fun form(id: String? = null) = RecipeFormViewModel(world.useCases, world.changes, world.createdFood).also { vm -> show { RecipeFormRoute(id, vm) } }

    fun type(label: String, text: String) {
        compose.onAllNodes(hasContentDescription(label, substring = true) and hasSetTextAction())[0].performTextReplacement(text)
        idle(400)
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

    fun tap(label: String, substring: Boolean = false) = compose.onAllNodesWithContentDescription(label, substring = substring)[0].press()
    fun hasLabel(label: String, substring: Boolean = false) =
        compose.onAllNodesWithContentDescription(label, substring = substring, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    fun click(text: String, substring: Boolean = false) = compose.onAllNodesWithText(text, substring = substring)[0].press()

    fun clickLast(text: String, substring: Boolean = false) {
        val nodes = compose.onAllNodesWithText(text, substring = substring)
        nodes[nodes.fetchSemanticsNodes().size - 1].press()
    }

    private fun SemanticsNodeInteraction.press() {
        runCatching { performScrollTo() }
        val config = fetchSemanticsNode().config
        if (config.contains(SemanticsProperties.Disabled)) return idle()
        if (config.contains(SemanticsActions.OnClick)) performSemanticsAction(SemanticsActions.OnClick) else performClick()
        idle()
    }

    companion object {
        const val CURRY = "receita-frango-ao-curry-com-arroz"
    }
}
