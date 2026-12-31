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
class MfpSetTableTest {
    @get:Rule val compose = createComposeRule()

    /** DIV-2416: the head said "Sér" with the font of the system in 200%. */
    @Test
    @Config(sdk = [36], qualifiers = "w411dp-h914dp-420dpi", fontScale = 2f)
    fun `the head is whole with the largest font`() {
        val head = listOf("Série", "kg", "Repetições", "")
        compose.setContent { MfpTheme { MfpSetTableHead(head) } }
        head.filter { it.isNotEmpty() }.forEach { text ->
            val layouts = mutableListOf<TextLayoutResult>()
            compose.onNodeWithText(text).fetchSemanticsNode().config.getOrNull(SemanticsActions.GetTextLayoutResult)!!.action!!(layouts)
            val laid = layouts.single()
            assertTrue(laid.multiParagraph.maxIntrinsicWidth <= laid.layoutInput.constraints.maxWidth, "$text cortado")
        }
    }
}
