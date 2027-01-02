package com.myfamilypal.feature.workouts

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.click
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTouchInput
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsPlanViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsRoute
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import kotlinx.coroutines.runBlocking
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
 * RF-SAU-TREINO-014, mocked layer (DEC-261): the Treinos screen drawn over the in-memory store, in Portuguese, on a
 * phone, and tapped the way a person swaps an exercise. The rule alone is in [RfSauTreino014Test].
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class RfSauTreino014ScreenTest {
    @get:Rule val compose = createComposeRule()

    private val navigated = mutableListOf<MfpRoute>()
    private val navigator = object : MfpNavigator {
        override fun navigate(route: MfpRoute) { navigated += route }
        override fun back() = Unit
    }

    private val world = HealthWorld()
    private val row get() = world.workout(PULL1).exercises.first { it.name == ROW }

    /** Day 2 (Puxar 1) → "Ações de Remada curvada com barra" → "Trocar por outro". */
    private fun openSwapSheet() {
        Locale.setDefault(Locale.forLanguageTag("pt-BR"))
        val vm = WorkoutsPlanViewModel(world.workouts, world.exercises)
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides navigator) {
                MfpTheme { Surface(Modifier.fillMaxSize()) { WorkoutsRoute(vm) } }
            }
        }
        compose.waitForIdle()
        compose.runOnIdle { vm.openDay(1) }
        compose.waitForIdle()
        compose.onNodeWithContentDescription("Ações de $ROW").performScrollTo().performClick()
        compose.waitForIdle()
        compose.onNodeWithText("Trocar por outro", useUnmergedTree = true).performClick()
        compose.waitForIdle()
    }

    private fun text(t: String): SemanticsNodeInteraction = compose.onNodeWithText(t, useUnmergedTree = true)

    @Test
    fun `(RF-SAU-TREINO-014) C01 Sugestoes de troca na tela`() {
        val expected = runBlocking { world.workouts.swapSuggestions(PULL1, row.id).ok() }
        assertTrue(expected.isNotEmpty())
        openSwapSheet()

        text("Trocar $ROW").assertIsDisplayed()
        compose.onNodeWithText("Mesmos músculos · costas", substring = true, ignoreCase = true, useUnmergedTree = true).assertIsDisplayed()
        // The suggestions of the rule, in its order, and none that the workout already has.
        val tops = expected.map { text(it.name).assertIsDisplayed().getUnclippedBoundsInRoot().top }
        assertEquals(tops.sorted(), tops)
        val inWorkout = world.workout(PULL1).exercises.map { it.exerciseId }
        assertTrue(expected.none { it.id in inWorkout })

        text("Buscar outro exercício").performClick()
        compose.waitForIdle()
        val library = navigated.single() as MfpRoute.ExerciseLibrary
        assertEquals("swap", library.mode)
        assertEquals(row.id, library.workoutExerciseId)
    }

    @Test
    fun `(RF-SAU-TREINO-014) C02 Troca mantem as series na tela`() {
        val before = row
        val choice = runBlocking { world.workouts.swapSuggestions(PULL1, before.id).ok() }.first { it.equipment != before.equipment }
        openSwapSheet()

        text(choice.name).performClick()
        compose.waitForIdle()

        val after = world.workout(PULL1).exercises.first { it.id == before.id }
        assertEquals(choice.id, after.exerciseId)
        assertEquals(before.sets.map { it.reps }, after.sets.map { it.reps })
        assertTrue("blank target weight: the equipment changed", after.sets.all { it.loadKg == null })
        // The sheet closed and the day shows the new exercise in place of the old one.
        compose.onAllNodesWithText("Trocar $ROW", useUnmergedTree = true).fetchSemanticsNodes().let { assertTrue(it.isEmpty()) }
        compose.onNodeWithContentDescription("Ações de ${choice.name}").performScrollTo().assertIsDisplayed()
    }

    @Test
    fun `(RF-SAU-TREINO-014) C03 Buscar na troca um exercicio que o treino ja tem`() {
        val before = world.workout(PULL1)
        val x = LibraryScreens(compose, world)
        x.open(MfpRoute.ExerciseLibrary(mode = "swap", workoutId = PULL1, workoutExerciseId = row.id, memberId = before.memberId))
        // The suggestions leave out what the workout has.
        x.doesNotSee(THERE)
        for ((typed, name) in listOf("remada unilateral" to "Remada unilateral com halter", "remada curvada" to ROW)) {
            x.type("Buscar exercício", typed)
            x.noLabel(name)
            compose.onNode(hasText(name) and hasText(THERE)).assertIsNotEnabled().assert(!hasClickAction()).performTouchInput { click() }
            compose.waitForIdle()
        }
        // What the workout does not have can still be chosen.
        x.type("Buscar exercício", "remada baixa no cabo")
        x.tap("Remada baixa no cabo")
        assertEquals(before, world.workout(PULL1))
        x.tap("Trocar")
        assertEquals("seated-cable-row", world.workout(PULL1).exercises.first { it.id == before.exercises[1].id }.exerciseId)
    }

    private companion object {
        const val THERE = "Já está no treino"
        const val ROW = "Remada curvada com barra"
    }
}
