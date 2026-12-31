package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.text.TextLayoutResult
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

/** What was still cut or broken in the food module with the font in 200% (DIV-2621). */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-xhdpi")
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class MfpLargeFontDetailsTest {
    @get:Rule
    val compose = createComposeRule()

    private val sections = listOf("Diário", "Cardápio", "Receitas", "Alimentos")

    private fun text(text: String) = compose.onNodeWithText(text, useUnmergedTree = true)

    private fun SemanticsNodeInteraction.layout(): TextLayoutResult {
        val layouts = mutableListOf<TextLayoutResult>()
        fetchSemanticsNode().config[SemanticsActions.GetTextLayoutResult].action?.invoke(layouts)
        return layouts.single()
    }

    private fun showSections(selected: Int) = compose.setContent {
        MfpTheme { MfpSectionNav("Seções", sections.mapIndexed { i, s -> s to (i == selected) }, {}, Modifier.padding(16.dp)) }
    }

    private fun assertWhole(names: List<String>) = names.forEach { text(it).layout().let { l -> assertTrue("cut: ${l.layoutInput.text}", l.multiParagraph.intrinsics.maxIntrinsicWidth <= l.size.width + 1) } }

    @Test
    @Config(fontScale = 2f)
    fun `(RNF-USAB-005) fonte em 200% - as seções viram abas que rolam, com a atual à vista`() {
        showSections(3)
        assertWhole(sections)
        text("Alimentos").assertIsDisplayed()
        assertTrue("the current one is inside the window", text("Alimentos").getUnclippedBoundsInRoot().right <= 374.dp)
    }

    @Test
    fun `(RNF-USAB-005) fonte normal - as quatro seções ficam lado a lado, sem rolar`() {
        showSections(0)
        assertWhole(sections)
        assertTrue(text("Alimentos").getUnclippedBoundsInRoot().right <= 374.dp)
    }

    @Test
    @Config(fontScale = 2f)
    fun `(RNF-USAB-005) fonte em 200% - o filtro também não corta o rótulo, e o que cabe não muda`() {
        compose.setContent {
            MfpTheme {
                Column(Modifier.padding(16.dp)) {
                    MfpSegmentedControl("Quanto", listOf("Gramas", "Porcentagem"), 0, {})
                    MfpSegmented(listOf("Peso", "Cintura", "Massa magra"), 0, {}, label = "Medida")
                    MfpSegmentedControl("Sexo", listOf("A", "B"), 0, {})
                }
            }
        }
        assertWhole(listOf("Gramas", "Porcentagem", "Peso", "Cintura", "Massa magra", "A", "B"))
        assertTrue("what fits keeps sharing the width", text("B").getUnclippedBoundsInRoot().left > 195.dp)
    }

    @Test
    @Config(fontScale = 2f)
    fun `(RNF-USAB-005) fonte em 200% - as calorias do ingrediente ficam em uma linha`() {
        val dish = MfpMealLogIngredients("Ingredientes", listOf(MfpMealLogIngredient("Peito de frango", "125 g", "206 kcal"), MfpMealLogIngredient("Requeijão", "15 g", "1.264 kcal")), 4, "Mais", "Menos")
        compose.setContent { MfpTheme { MfpMealLog("Almoço", "690", "kcal", listOf(MfpMealLogItem("1", "Frango ao curry", "620 kcal", ingredients = dish))) } }
        listOf("206 kcal", "1.264 kcal").forEach { assertEquals(it, 1, text(it).layout().lineCount) }
        assertEquals("no broken word", 1, text("Requeijão").layout().lineCount)
    }

    @Test
    @Config(fontScale = 2f)
    fun `(RNF-USAB-005) fonte em 200% - a inicial fica no meio do círculo`() {
        compose.setContent { MfpTheme { Column(Modifier.padding(16.dp)) { MfpAvatar("Guilherme", diameter = 24.dp) } } }
        val b = text("G").getUnclippedBoundsInRoot()
        assertFalse("the line is cut", text("G").layout().didOverflowHeight)
        assertEquals("the center of the circle", 28f, ((b.top + b.bottom) / 2).value, 0.6f)
    }

    @Test
    @Config(fontScale = 2f)
    fun `(RNF-USAB-005) fonte em 200% - a inicial não passa da borda do círculo, também no filtro de pessoas`() {
        compose.setContent {
            MfpTheme {
                Column(Modifier.padding(16.dp)) {
                    MfpMiniAvatar("Marina", 2)
                    MfpAvatar("William", diameter = 40.dp)
                }
            }
        }
        listOf("M" to 16.dp..38.dp, "W" to 38.dp..78.dp).forEach { (letter, circle) ->
            val b = text(letter).getUnclippedBoundsInRoot()
            assertFalse("$letter is cut", text(letter).layout().didOverflowHeight)
            assertTrue("$letter is ${b.right - b.left} wide", b.right - b.left <= (circle.endInclusive - circle.start) * 0.85f)
            assertEquals("the center of the circle", ((circle.start + circle.endInclusive) / 2).value, ((b.top + b.bottom) / 2).value, 0.6f)
        }
    }

    @Test
    @Config(fontScale = 2f)
    fun `(RNF-USAB-005) fonte em 200% - um pedaço da próxima aba mostra que há mais`() {
        showSections(2)
        assertTrue("the current one is whole", text("Receitas").getUnclippedBoundsInRoot().right <= 374.dp)
        assertTrue("and the next one shows", text("Alimentos").getUnclippedBoundsInRoot().left <= 356.dp)
    }
}
