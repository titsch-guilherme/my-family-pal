package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.width
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import kotlin.test.assertEquals

/** The legend of the MacroSplit never breaks the name of a macro in the middle of the word, up to 200% (RNF-USAB-005). */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-xhdpi")
@GraphicsMode(GraphicsMode.Mode.NATIVE) // real text measuring: the legacy mode never wraps the line
class MfpMacroSplitTest {
    @get:Rule val compose = createComposeRule()

    /** Height of the component at [width] and of one line of its legend. */
    private fun heights(width: Dp): Pair<Float, Float> {
        compose.setContent {
            MfpTheme {
                Box(Modifier.width(width)) {
                    Box(Modifier.testTag("split")) {
                        MfpMacroSplit(
                            listOf(
                                MfpMacroSplitRow(MfpMacro.Kind.Carboidrato, "Carboidrato", 45, "45%", "210 g"),
                                MfpMacroSplitRow(MfpMacro.Kind.Proteina, "Proteína", 30, "30%", "140 g"),
                                MfpMacroSplitRow(MfpMacro.Kind.Gordura, "Gordura", 25, "25%", "52 g"),
                            ),
                            label = "Carboidrato 45%, proteína 30%, gordura 25%",
                        )
                    }
                }
                Text("Carboidrato", style = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp, lineHeight = 18.2.sp), modifier = Modifier.testTag("line"))
            }
        }
        fun height(tag: String) = compose.onNodeWithTag(tag).getUnclippedBoundsInRoot().run { bottom - top }.value
        return height("split") to height("line")
    }

    @Test
    fun `at the usual size the legend stays beside the donut`() {
        assertEquals(96f, heights(326.dp).first, 0.5f)
    }

    @Test
    fun `in the narrow column of the wide screens the legend stays whole beside the donut`() {
        assertEquals(96f, heights(268.dp).first, 0.5f)
        assertEquals(MacroSplitPlacement.Beside to 1f, macroSplitPlacement(available = 268.dp, names = 70.dp, others = 90.dp, gap = 8.dp))
        val (placement, scale) = macroSplitPlacement(available = 268.dp, names = 80.dp, others = 90.dp, gap = 8.dp)
        assertEquals(MacroSplitPlacement.Beside, placement)
        assertEquals(73f / 80f, scale, 0.001f)
    }

    @Test
    @Config(fontScale = 1.3f)
    fun `at 130 percent the legend goes below the donut with one line per macro`() {
        val (split, line) = heights(326.dp)
        assertEquals(96f + 16f + 3 * line + 2 * 6f, split, 1.5f)
    }

    @Test
    @Config(fontScale = 2f)
    fun `at 200 percent the legend still has one line per macro`() {
        val (split, line) = heights(326.dp)
        assertEquals(96f + 16f + 3 * line + 2 * 6f, split, 1.5f)
    }

    @Test
    @Config(fontScale = 2f)
    fun `at 200 percent in a narrow column the numbers go below the name`() {
        val (split, line) = heights(220.dp)
        assertEquals(96f + 8f + 6 * line + 2 * 6f, split, 3f)
    }
}
