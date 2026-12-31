package com.myfamilypal.core.designsystem.components

import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.text.TextLayoutResult
import com.myfamilypal.core.designsystem.theme.MfpTheme
import org.junit.Rule
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import kotlin.test.Test
import kotlin.test.assertTrue

@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class MfpFieldUnitTest {
    @get:Rule val compose = createComposeRule()

    /** DIV-2634: "mm" said "m" and "min" said "mi" with the font of the system in 200%. */
    @Test
    @Config(sdk = [36], qualifiers = "w411dp-h914dp-420dpi", fontScale = 2f)
    fun `the unit is whole with the largest font`() {
        val units = listOf("mm", "min", "kcal")
        compose.setContent { MfpTheme { androidx.compose.foundation.layout.Column { units.forEach { MfpField("Campo $it", "12", {}, unit = it) } } } }
        units.forEach { text ->
            val layouts = mutableListOf<TextLayoutResult>()
            compose.onNodeWithText(text, useUnmergedTree = true).fetchSemanticsNode().config.getOrNull(SemanticsActions.GetTextLayoutResult)!!.action!!(layouts)
            val laid = layouts.single()
            assertTrue(laid.multiParagraph.maxIntrinsicWidth <= laid.layoutInput.constraints.maxWidth, "$text cortado")
        }
    }
}
