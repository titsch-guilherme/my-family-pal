package com.myfamilypal.feature.menu

import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.text.TextLayoutResult
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** ListItem README: with a large font the name wraps and is never cut, in the suggestions and in "Ver todas" (DIV-2478). */
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w411dp-h2400dp-notnight-xhdpi", fontScale = 2f)
class DishNamesLargeFontTest : MenuScreenTest() {
    private fun assertWhole(name: String) {
        val nodes = compose.onAllNodesWithText(name, useUnmergedTree = true).fetchSemanticsNodes()
        assertTrue("$name is not on screen", nodes.isNotEmpty())
        nodes.forEach { n ->
            val layouts = mutableListOf<TextLayoutResult>()
            n.config.getOrNull(SemanticsActions.GetTextLayoutResult)?.action?.invoke(layouts)
            val text = layouts.single()
            assertEquals("$name is cut", emptyList<Int>(), (0 until text.lineCount).filter { text.isLineEllipsized(it) })
        }
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016, RNF-USAB-005) nomes dos pratos em fonte grande - inteiros na sugestão e em Ver todas`() {
        val s = screens()
        s.plan(resume = true, plan = planOf())
        assertWhole("Pão com ovos mexidos")
        s.click("Ver todas")
        assertWhole("Omelete de legumes")
        s.exists("Café da manhã: todas as receitas")
        assertWhole("Pão com ovos mexidos")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016, RNF-USAB-005) nomes do almoço em fonte grande - inteiros em Ver todas`() {
        val s = screens()
        s.plan(resume = true, plan = planOf(dayOf(NEXT_WEEK).take(1)))
        s.click("Ver todas")
        assertWhole("Frango ao curry com arroz")
    }
}
