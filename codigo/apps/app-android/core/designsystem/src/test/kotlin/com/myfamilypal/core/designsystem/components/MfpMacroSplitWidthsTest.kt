package com.myfamilypal.core.designsystem.components

import android.content.res.Configuration
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.requiredWidth
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import kotlin.test.assertEquals

/**
 * Every text of the MacroSplit legend stays in one line at each width from 220 to 460 dp (RNF-USAB-005). The density comes from
 * the context, as in the app: it carries the font scale of Android 14, which is not proportional, and densities that round.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w600dp-h1200dp-xhdpi")
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class MfpMacroSplitWidthsTest {
    @get:Rule val compose = createComposeRule()

    private data class Case(val width: Int, val fontScale: Float, val dpi: Int)

    @Test
    fun `no text of the legend breaks at any width, font scale or density`() {
        var case by mutableStateOf(Case(300, 1f, 320))
        compose.setContent {
            val context = LocalContext.current
            val configuration = Configuration(context.resources.configuration).apply { fontScale = case.fontScale; densityDpi = case.dpi }
            CompositionLocalProvider(LocalDensity provides Density(context.createConfigurationContext(configuration))) {
                MfpTheme {
                    Box(Modifier.requiredWidth(case.width.dp)) {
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
            }
        }
        val broken = mutableListOf<String>()
        for (dpi in listOf(320, 408, 420, 440)) for (fontScale in listOf(1f, 1.3f, 1.5f, 1.8f, 2f)) for (width in 220..460) {
            case = Case(width, fontScale, dpi)
            compose.waitForIdle()
            val texts = compose.onAllNodes(SemanticsMatcher.keyIsDefined(SemanticsProperties.Text), useUnmergedTree = true).fetchSemanticsNodes().map { node ->
                buildList<TextLayoutResult> { node.config.getOrNull(SemanticsActions.GetTextLayoutResult)?.action?.invoke(this) }.single()
            }
            assertEquals(9, texts.size, "$case")
            texts.filter { it.lineCount > 1 }.mapTo(broken) { "$case ${it.layoutInput.text}" }
        }
        assertEquals(emptyList(), broken)
    }
}
