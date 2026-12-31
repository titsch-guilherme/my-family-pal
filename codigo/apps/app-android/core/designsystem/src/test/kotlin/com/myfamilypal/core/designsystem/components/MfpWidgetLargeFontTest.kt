package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.requiredWidth
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.assertHeightIsEqualTo
import androidx.compose.ui.test.assertWidthIsEqualTo
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** The panel with an accessibility font (Widget README, DEC-2388): one widget per row and every text whole. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w1200dp-h3000dp-xhdpi")
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class MfpWidgetLargeFontTest {
    @get:Rule val compose = createComposeRule()

    private fun panel(width: Dp) = compose.setContent {
        MfpTheme {
            Box(Modifier.requiredWidth(width)) {
                MfpWidgetGrid {
                    MfpWidget(MfpWidgetFormat.Rect, Modifier.testTag("rect")) {
                        MfpWidgetHead(TITLE, end = { MfpBadge("Rascunho", tone = MfpTone.Warning) })
                        MfpWidgetMeals(
                            listOf(
                                MfpWidgetMeal("Almoço", "Frango grelhado com arroz e legumes", MfpWidgetMealState.Past),
                                MfpWidgetMeal("Jantar", DISH, MfpWidgetMealState.Next),
                            ),
                        )
                    }
                    MfpWidget(MfpWidgetFormat.Circle, Modifier.testTag("day"), progress = 0.6f) {
                        MfpWidgetHead("Dia completo", icon = MfpGlyphs.CheckCircle)
                        MfpWidgetValue("3 de 5")
                        MfpWidgetMeta(MISSING)
                    }
                    MfpWidget(MfpWidgetFormat.Circle, Modifier.testTag("streak")) { MfpWidgetValue("6 dias") }
                    MfpWidget(MfpWidgetFormat.Square, Modifier.testTag("week"), empty = true) { MfpWidgetMeta(NONE) }
                }
            }
        }
    }

    private fun box(tag: String) = compose.onNodeWithTag(tag).getUnclippedBoundsInRoot()

    private fun text(text: String) = compose.onNodeWithText(text, useUnmergedTree = true, ignoreCase = true)

    private fun layoutOf(text: String): TextLayoutResult {
        val layouts = mutableListOf<TextLayoutResult>()
        text(text).fetchSemanticsNode().config[SemanticsActions.GetTextLayoutResult].action?.invoke(layouts)
        return layouts.single()
    }

    /** The text is all there, with no word split between two lines. */
    private fun whole(text: String) {
        val t = layoutOf(text)
        assertFalse("\"$text\" is cut", (0 until t.lineCount).any(t::isLineEllipsized) || t.getLineEnd(t.lineCount - 1) != text.length)
        assertEquals("\"$text\" has a split word", emptyList<Int>(), (0 until t.lineCount - 1).map { t.getLineEnd(it) }.filter { text[it - 1].isLetterOrDigit() && text[it].isLetterOrDigit() })
    }

    private fun oneWidgetPerRow(width: Dp) {
        val tags = listOf("rect", "day", "streak", "week")
        tags.forEach { compose.onNodeWithTag(it).assertWidthIsEqualTo(width) }
        tags.zipWithNext { above, below -> assertTrue("$below is below $above", box(below).top >= box(above).bottom) }
        listOf(TITLE, DISH, "Dia completo", "3 de 5", MISSING, NONE).forEach(::whole)
        assertTrue("the text is inside the card", text(MISSING).getUnclippedBoundsInRoot().bottom < box("day").bottom)
        assertTrue("the meals go one below the other", text("Jantar").getUnclippedBoundsInRoot().top > text("Almoço").getUnclippedBoundsInRoot().bottom)
        // The ring keeps its 72 dp: the head above it and the texts 16 dp beside it, inside a padding of 17 dp.
        val (head, value) = listOf("Dia completo", "3 de 5").map { text(it).getUnclippedBoundsInRoot() }
        assertTrue("the head is above the value", value.top > head.bottom)
        assertEquals(box("day").left + 17.dp + 72.dp + 16.dp, value.left)
        // Without a head, as when it fails: the ring still beside the text, from the top of the card.
        val alone = text("6 dias").getUnclippedBoundsInRoot()
        assertEquals(box("streak").left + 17.dp + 72.dp + 16.dp, alone.left)
        assertTrue("nothing above the ring and the text", (alone.top + alone.bottom) / 2 < box("streak").top + 17.dp + maxOf(72.dp, alone.bottom - alone.top))
    }

    @Test
    @Config(fontScale = 2f)
    fun `RF-INI-PAINEL-001 fonte em 200% - cada widget ocupa a linha inteira e o texto cabe`() = panel(358.dp).also { oneWidgetPerRow(358.dp) }

    @Test
    @Config(fontScale = 2f)
    fun `RF-INI-PAINEL-001 fonte em 200% no celular mais estreito`() = panel(288.dp).also { oneWidgetPerRow(288.dp) }

    @Test
    @Config(fontScale = 2f)
    fun `RF-INI-PAINEL-001 fonte em 200% - a situação do treino que não cabe ao lado do nome desce inteira`() {
        compose.setContent {
            MfpTheme {
                Box(Modifier.requiredWidth(288.dp)) {
                    MfpWidgetGrid {
                        MfpWidget(MfpWidgetFormat.Rect) {
                            MfpWidgetList(listOf(MfpWidgetListItem("g", "Guilherme", 0, "em andamento"), MfpWidgetListItem("l", "Lia", 1, "folga")))
                        }
                    }
                }
            }
        }
        listOf("Guilherme", "em andamento", "Lia", "folga").forEach(::whole)
        fun bounds(of: String) = text(of).getUnclippedBoundsInRoot()
        assertTrue("the state is below the name", bounds("em andamento").top >= bounds("Guilherme").bottom)
        assertEquals("a state that fits stays beside the name", bounds("Lia").top, bounds("folga").top)
    }

    @Test
    @Config(fontScale = 1.5f)
    fun `RF-INI-PAINEL-001 a primeira fonte de acessibilidade, numa área larga`() = panel(1040.dp).also { oneWidgetPerRow(1040.dp) }

    @Test
    @Config(fontScale = 1.3f)
    fun `RF-INI-PAINEL-001 C02 a maior fonte comum guarda os três formatos`() {
        panel(358.dp)
        listOf("day", "streak").forEach { compose.onNodeWithTag(it).assertWidthIsEqualTo(173.dp).assertHeightIsEqualTo(173.dp) }
        compose.onNodeWithTag("week").assertWidthIsEqualTo(173.dp)
        assertEquals(text("Almoço").getUnclippedBoundsInRoot().top, text("Jantar").getUnclippedBoundsInRoot().top)
    }

    private companion object {
        const val TITLE = "Cardápio de hoje"
        const val DISH = "Salada de grão-de-bico"
        const val MISSING = "Falta o jantar e o treino"
        const val NONE = "Nenhum treino nesta semana"
    }
}
