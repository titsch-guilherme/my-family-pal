package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.layout.Box
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.text.AnnotatedString
import com.myfamilypal.core.designsystem.theme.MfpTheme
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import kotlin.test.assertEquals

/** The planned strip of the approved MealLog (`.mfp-meal-log__planned`: 10 px above and below its content). */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "w390dp-h844dp-xhdpi")
@GraphicsMode(GraphicsMode.Mode.NATIVE) // real text measuring: the legacy mode never wraps the line
class MfpMealLogTest {
    @get:Rule val compose = createComposeRule()

    /** Space between the planned text and the end of the card, which the strip closes. */
    private fun spaceBelow(planned: String): Float {
        compose.setContent {
            MfpTheme {
                Box(Modifier.testTag("card")) {
                    MfpMealLog(
                        name = "Jantar",
                        total = "0",
                        unit = "kcal",
                        items = emptyList(),
                        planned = AnnotatedString(planned),
                        plannedAction = { MfpButton("Comi o planejado", {}, style = MfpButtonStyle.Secondary, size = MfpButtonSize.Small) },
                    )
                }
            }
        }
        return (compose.onNodeWithTag("card").getUnclippedBoundsInRoot().bottom - compose.onNodeWithText(planned).getUnclippedBoundsInRoot().bottom).value
    }

    @Test
    fun `a planned text taller than the button keeps the 10 dp of the prototype`() {
        assertEquals(10f, spaceBelow("No cardápio: Omelete de legumes com queijo branco, tomate seco e manjericão da horta · 1,25 porção · 410 kcal"), 0.5f)
    }

    @Test
    fun `a planned text of one line stays centred in the 60 dp strip of the button`() {
        // 60 dp strip, line of 13 sp x 1.35 = 17.55 dp.
        assertEquals((60f - 17.55f) / 2, spaceBelow("Omelete"), 1f)
    }
}
