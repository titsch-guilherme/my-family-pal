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
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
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
import com.myfamilypal.feature.workouts.adapters.outbound.ExerciseCatalogSource
import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.ExerciseOrigin
import com.myfamilypal.feature.workouts.domain.Muscles
import com.myfamilypal.feature.workouts.domain.Workouts
import com.myfamilypal.feature.workouts.fake.FakeHealthStore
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

    private val navigated = mutableListOf<MfpRoute>()
    private var wentBack = false
    private val navigator = object : MfpNavigator {
        override fun navigate(route: MfpRoute) { navigated += route }
        override fun back() { wentBack = true }
    }

    private lateinit var world: HealthWorld
    private lateinit var vm: ExerciseLibraryViewModel
    private val rows get() = (vm.state.value as Load.Ready<LibraryUi>).value.rows

    private fun open(route: MfpRoute.ExerciseLibrary = MfpRoute.ExerciseLibrary(), locale: String = "pt-BR") {
        Locale.setDefault(Locale.forLanguageTag(locale))
        world = HealthWorld()
        vm = ExerciseLibraryViewModel(world.exercises, world.workouts)
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides navigator) {
                MfpTheme { Surface(Modifier.fillMaxSize()) { ExerciseLibraryRoute(route, vm) } }
            }
        }
        compose.waitForIdle()
    }

    private fun type(text: String) {
        compose.onNode(hasSetTextAction()).performTextInput(text)
        compose.waitForIdle()
    }

    private fun tap(text: String) {
        compose.onNodeWithText(text, useUnmergedTree = true).performScrollTo().performClick()
        compose.waitForIdle()
    }

    /** Opens the library, types [text] in the search field and returns the names of the result, in order. */
    private fun search(text: String): List<String> {
        open()
        type(text)
        return rows.map { it.name }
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
    fun `(RF-SAU-EXERCICIO-001) C01 o exercicio unilateral termina a linha com por lado`() {
        search("remada")
        // RN-SAU-EXERCICIO-002: the unilateral base exercise says "por lado"; the bilateral one does not.
        compose.onNodeWithText("Costas · bíceps · halter único · por lado", useUnmergedTree = true).assertIsDisplayed()
        compose.onNodeWithText("Costas · bíceps, lombar · barra", useUnmergedTree = true).assertIsDisplayed()
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C06 Buscar com erro de digitacao na tela`() {
        val names = search("agachameto")
        assertTrue("$names", "Agachamento livre" in names.take(3))
        val tops = names.take(3).map { top(it) }
        assertEquals(tops.sorted(), tops)
        absent("Remada curvada com barra")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C02 Filtrar por grupo muscular e equipamento na tela`() {
        open()
        tap("Costas")
        tap("Halteres")
        top("Pullover com halter")
        absent("Remada curvada com barra")
        assertTrue(rows.isNotEmpty() && rows.all { Muscles.BACK in it.primaryMuscles + it.secondaryMuscles && it.equipment in Equipment.DUMBBELLS })
        // The active chip comes off with a second touch.
        tap("Halteres")
        assertTrue(rows.any { it.equipment !in Equipment.DUMBBELLS })
    }

    @Test
    @Config(qualifiers = "en-rUS-w390dp-h2000dp")
    fun `(RF-SAU-EXERCICIO-001) C03 Busca no idioma do app na tela`() {
        open(locale = "en-US")
        type("row")
        val english = ExerciseCatalogSource.load("en-US").exercises.associate { it.id to it.name }
        val base = rows.filter { it.origin == ExerciseOrigin.Base }
        assertTrue("barbell-bent-over-row" in base.map { it.id })
        base.take(5).forEach { assertEquals(english[it.id], it.name); compose.onNodeWithText(it.name, useUnmergedTree = true).performScrollTo().assertIsDisplayed() }
        absent("Remada curvada com barra")
        compose.onNodeWithText("Back · biceps · single dumbbell · per side", useUnmergedTree = true).performScrollTo().assertIsDisplayed()
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C04 Nada encontrado na tela`() {
        search("Pular no trampolim")
        top("Nenhum exercício com esse nome")
        tap("Criar exercício da família")
        assertEquals(MfpRoute.ExerciseCreate(name = "Pular no trampolim"), navigated.single())
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C05 Escolher varios para o treino na tela`() {
        open(MfpRoute.ExerciseLibrary(mode = "pick", workoutId = FakeHealthStore.PULL1, memberId = FakeHealthStore.GUILHERME))
        val before = world.workout(FakeHealthStore.PULL1).exercises.map { it.exerciseId }
        val chosen = rows.filter { it.id !in before }.take(3)
        chosen.forEach { compose.onNodeWithContentDescription("Escolher ${it.name}").performScrollTo().performClick(); compose.waitForIdle() }
        compose.onNodeWithText("Adicionar 3 ao Dia 2", useUnmergedTree = true).performClick()
        compose.waitForIdle()

        val after = world.workout(FakeHealthStore.PULL1).exercises
        assertEquals(before + chosen.map { it.id }, after.map { it.exerciseId })
        after.takeLast(3).forEach {
            assertEquals(3, it.sets.size)
            assertEquals(Workouts.DEFAULT_REST_SECONDS, it.restSeconds)
        }
        assertTrue("back to the workout", wentBack)
    }
}
