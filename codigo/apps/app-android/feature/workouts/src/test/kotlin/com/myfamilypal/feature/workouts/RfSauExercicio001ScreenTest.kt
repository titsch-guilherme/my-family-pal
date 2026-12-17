package com.myfamilypal.feature.workouts

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextInput
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseLibraryRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseLibraryViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.LibraryUi
import com.myfamilypal.feature.workouts.adapters.inbound.Load
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.util.Locale

/**
 * RF-SAU-EXERCICIO-001, mocked layer (DEC-261): the exercise library drawn over the in-memory store, in Portuguese, on a
 * phone, with the search typed in its field. The rule alone is in [RfSauExercicio001Test].
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class RfSauExercicio001ScreenTest {
    @get:Rule val compose = createComposeRule()

    private val navigator = object : MfpNavigator {
        override fun navigate(route: MfpRoute) = Unit
        override fun back() = Unit
    }

    /** Opens the library, types [text] in the search field and returns the names of the result, in order. */
    private fun search(text: String): List<String> {
        Locale.setDefault(Locale.forLanguageTag("pt-BR"))
        val world = HealthWorld()
        val vm = ExerciseLibraryViewModel(world.exercises, world.workouts)
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides navigator) {
                MfpTheme { Surface(Modifier.fillMaxSize()) { ExerciseLibraryRoute(MfpRoute.ExerciseLibrary(), vm) } }
            }
        }
        compose.waitForIdle()
        compose.onNode(hasSetTextAction()).performTextInput(text)
        compose.waitForIdle()
        return (vm.state.value as Load.Ready<LibraryUi>).value.rows.map { it.name }
    }

    private fun top(name: String) = compose.onNodeWithText(name, useUnmergedTree = true).assertIsDisplayed().getUnclippedBoundsInRoot().top

    private fun absent(name: String) = assertTrue(compose.onAllNodesWithText(name, useUnmergedTree = true).fetchSemanticsNodes().isEmpty())

    @Test
    fun `(RF-SAU-EXERCICIO-001) C01 Buscar por nome na tela`() {
        val names = search("remada")
        // The screen shows the results of the rule, in its order: the names that start with the word first.
        val tops = names.take(5).map { top(it) }
        assertEquals(tops.sorted(), tops)
        assertTrue(names.take(5).all { it.startsWith("Remada") })
        compose.onNodeWithText("Remada curvada com barra", useUnmergedTree = true).performScrollTo().assertIsDisplayed()
        absent("Agachamento livre")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C06 Buscar com erro de digitacao na tela`() {
        val names = search("agachameto")
        assertTrue("$names", "Agachamento livre" in names.take(3))
        val tops = names.take(3).map { top(it) }
        assertEquals(tops.sorted(), tops)
        absent("Remada curvada com barra")
    }
}
