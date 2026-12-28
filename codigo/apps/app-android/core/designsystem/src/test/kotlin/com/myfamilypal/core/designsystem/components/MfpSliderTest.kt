package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableDoubleStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.click
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.performImeAction
import androidx.compose.ui.test.performKeyInput
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performTextInputSelection
import androidx.compose.ui.test.performTextReplacement
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.pressKey
import androidx.compose.ui.test.requestFocus
import androidx.compose.ui.text.TextRange
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.test.assertEquals

/** Slider (3-aprovado): the rice of the prototype Cardapio, 0 to 140 g by 5 g, with the recipe's 46 g marked. */
@OptIn(ExperimentalTestApi::class)
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "w390dp-h844dp-xhdpi")
class MfpSliderTest {
    @get:Rule val compose = createComposeRule()
    private val scale = MfpSliderScale(0.0, 140.0, 5.0, 46.0)
    private var value by mutableDoubleStateOf(80.0)

    private fun show(enabled: Boolean = true) = compose.setContent {
        MfpTheme {
            Box(Modifier.padding(16.dp)) {
                MfpSlider(
                    "Arroz branco cru", value, scale, "${value.toInt()} g, na receita: 46 g", { it.toInt().toString() }, { it.toDoubleOrNull() }, "g",
                    "Arroz branco cru, em gramas", "Na receita: 46 g", { value = it }, effect = "290 kcal", enabled = enabled,
                )
            }
        }
    }

    private val bar get() = compose.onNodeWithContentDescription("Arroz branco cru")
    private val field get() = compose.onNodeWithContentDescription("Arroz branco cru, em gramas")

    @Test
    fun `the value snaps to the step and to the mark`() {
        assertEquals(listOf(45.0, 46.0, 46.0, 50.0, 140.0), listOf(43.0, 44.0, 48.0, 49.0, 200.0).map(scale::snap))
        assertEquals(listOf(1.25, 0.5), listOf(1.3, 0.1).map(MfpSliderScale(0.5, 3.0, 0.25, 1.0)::snap))
    }

    @Test
    fun `one step goes to the next multiple and stops at the mark`() {
        assertEquals(listOf(85.0, 46.0, 50.0), listOf(80.0, 45.0, 46.0).map { scale.move(it, 1) })
        assertEquals(listOf(75.0, 46.0, 45.0, 0.0), listOf(80.0, 50.0, 46.0, 0.0).map { scale.move(it, -1) })
        assertEquals(105.0, scale.move(80.0, 5))
        assertEquals(135.0, scale.move(150.0, -1)) // typed past the end of the bar
    }

    @Test
    fun `dragging changes the amount by the step`() {
        show()
        bar.performTouchInput {
            down(center)
            moveTo(centerRight)
            up()
        }
        assertEquals(140.0, compose.runOnIdle { value })
    }

    @Test
    fun `a slow drag of many small moves goes through every step`() {
        show()
        val seen = mutableListOf<Double>()
        bar.performTouchInput {
            down(center)
            moveBy(Offset(viewConfiguration.touchSlop + 1, 0f))
        }
        repeat(60) {
            bar.performTouchInput { moveBy(Offset(4f, 0f)) }
            compose.runOnIdle { seen += value }
        }
        bar.performTouchInput { up() }
        assertEquals(seen.sorted(), seen)
        assertEquals(true, seen.distinct().size >= 8, seen.distinct().toString())
        assertEquals(emptyList(), seen.filter { it % 5 != 0.0 })
    }

    @Test
    fun `a reader hears the amount and moves one step`() {
        show()
        assertEquals("80 g, na receita: 46 g", bar.fetchSemanticsNode().config.getOrNull(SemanticsProperties.StateDescription))
        val range = bar.fetchSemanticsNode().config[SemanticsProperties.ProgressBarRangeInfo]
        assertEquals(5f, (range.range.endInclusive - range.range.start) / (range.steps + 1))
        bar.performSemanticsAction(SemanticsActions.SetProgress) { it(85f) }
        assertEquals(85.0, compose.runOnIdle { value })
        compose.runOnIdle { value = 46.0 }
        bar.performSemanticsAction(SemanticsActions.SetProgress) { it(51f) }
        assertEquals(50.0, compose.runOnIdle { value })
    }

    @Test
    fun `the keyboard moves one step, five or to the ends`() {
        show()
        bar.requestFocus()
        val seen = listOf(
            Key.DirectionRight, Key.DirectionDown, Key.PageUp,
            Key.MoveHome, Key.MoveEnd,
        ).map { key ->
            bar.performKeyInput { pressKey(key) }
            compose.runOnIdle { value }
        }
        assertEquals(listOf(85.0, 80.0, 105.0, 0.0, 140.0), seen)
    }

    @Test
    fun `the value typed may go past the end of the bar`() {
        show()
        field.performTextReplacement("150")
        assertEquals(150.0, compose.runOnIdle { value })
        field.performTextReplacement("abc")
        assertEquals(150.0, compose.runOnIdle { value })
        field.performImeAction()
        assertEquals("150", field.fetchSemanticsNode().config[SemanticsProperties.EditableText].text)
    }

    @Test
    fun `touching the field without typing keeps the exact amount`() {
        value = 46.25
        show()
        field.requestFocus()
        assertEquals("46", field.fetchSemanticsNode().config[SemanticsProperties.EditableText].text)
        assertEquals(46.25, compose.runOnIdle { value })
        field.performTextInputSelection(TextRange(1))
        assertEquals(46.25, compose.runOnIdle { value })
        field.performImeAction()
        assertEquals(46.25, compose.runOnIdle { value })
    }

    @Test
    fun `disabled, nothing changes the amount`() {
        show(enabled = false)
        bar.performTouchInput { click(centerRight) }
        assertEquals(80.0, compose.runOnIdle { value })
        assertEquals(true, bar.fetchSemanticsNode().config.contains(SemanticsProperties.Disabled))
        assertEquals(false, hasSetTextAction().matches(field.fetchSemanticsNode()))
    }
}
