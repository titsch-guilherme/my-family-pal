package com.myfamilypal.feature.workouts

import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.text.TextLayoutResult
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsPlanViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsRoute
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.LEGS1
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import kotlin.math.abs
import kotlin.test.assertTrue

/** The rows of the "Séries" sheet are on the columns of its head (DIV-2416). */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class SetsSheetColumnsTest {
    @get:Rule(order = 0) val main = MainDispatcherRule(UnconfinedTestDispatcher())
    @get:Rule(order = 1) val compose = createComposeRule()

    private fun aligned() {
        val world = HealthWorld()
        val vm = WorkoutsPlanViewModel(world.workouts, world.exercises)
        compose.setContent { MfpTheme { WorkoutsRoute(vm) } }
        compose.waitForIdle()
        val press = world.workout(LEGS1).exercises.first { it.exerciseId == "leg-press-45" }
        compose.runOnIdle { vm.openDay(2); vm.editSets(press.id) }
        compose.waitForIdle()
        val head = compose.onNodeWithText("Repetições").getBoundsInRoot().left.value
        val field = compose.onNodeWithContentDescription("Repetições da série 1", substring = true).getBoundsInRoot().left.value
        val headLoad = compose.onNodeWithText("Carga", substring = true).getBoundsInRoot().left.value
        val fieldLoad = compose.onNodeWithContentDescription("Carga da série 1", substring = true).getBoundsInRoot().left.value
        assertTrue(abs(head - field) < 1 && abs(headLoad - fieldLoad) < 1, "repeticoes $head x $field, carga $headLoad x $fieldLoad")
    }

    @Test
    @Config(sdk = [36], qualifiers = "pt-rBR-w411dp-h914dp-420dpi")
    fun `(RF-SAU-TREINO-011) Colunas da folha de series alinhadas`() = aligned()

    @Test
    @Config(sdk = [36], qualifiers = "pt-rBR-w411dp-h914dp-420dpi", fontScale = 2f)
    fun `(RF-SAU-TREINO-011) Colunas da folha de series alinhadas com a letra em dobro`() = aligned()

    @Test
    @Config(sdk = [36], qualifiers = "pt-rBR-w411dp-h914dp-420dpi", fontScale = 2f)
    fun `(RF-SAU-TREINO-011) Unidade da carga e do descanso inteiras com a letra em dobro`() {
        aligned()
        listOf("Carga (kg)", "min").forEach { text ->
            val layouts = mutableListOf<TextLayoutResult>()
            compose.onNodeWithText(text, useUnmergedTree = true).performSemanticsAction(SemanticsActions.GetTextLayoutResult) { it(layouts) }
            val laid = layouts.single()
            val widest = (0 until laid.lineCount).maxOf { laid.getLineRight(it) - laid.getLineLeft(it) }
            assertTrue(laid.getLineEnd(laid.lineCount - 1) == text.length && widest <= laid.layoutInput.constraints.maxWidth, "$text cortado")
        }
    }
}
