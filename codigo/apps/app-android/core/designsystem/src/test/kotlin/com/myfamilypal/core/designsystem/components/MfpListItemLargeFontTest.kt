package com.myfamilypal.core.designsystem.components

import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.text.TextLayoutResult
import com.myfamilypal.core.designsystem.theme.MfpTheme
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** ListItem README, "Com fonte grande": the name whole and the badge below what it would squeeze (DIV-2620). */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-xhdpi")
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class MfpListItemLargeFontTest {
    @get:Rule
    val compose = createComposeRule()

    private fun show(badge: String) = compose.setContent {
        MfpTheme { MfpListItem("Pedro", meta = META, leading = { MfpListItemIcon(MfpGlyphs.Add) }, trailing = { MfpBadge(badge, tone = MfpTone.Warning) }, onClick = {}) }
    }

    private fun bounds(text: String) = compose.onNodeWithText(text, useUnmergedTree = true).getUnclippedBoundsInRoot()

    private fun brokenWords(text: String): List<Int> {
        val layouts = mutableListOf<TextLayoutResult>()
        compose.onNodeWithText(text, useUnmergedTree = true).fetchSemanticsNode().config[SemanticsActions.GetTextLayoutResult].action?.invoke(layouts)
        val t = layouts.single()
        return (0 until t.lineCount - 1).map { t.getLineEnd(it) }.filter { text[it - 1].isLetterOrDigit() && text[it].isLetterOrDigit() }
    }

    @Test
    @Config(fontScale = 2f)
    fun `(RNF-USAB-005) fonte em 200% - o selo largo desce e nenhuma palavra se parte`() {
        show("Pendente")
        assertEquals(emptyList<Int>(), brokenWords(META))
        assertTrue("the badge is below the text", bounds("Pendente").top >= bounds(META).bottom)
    }

    @Test
    @Config(fontScale = 2f)
    fun `(RNF-USAB-005) fonte em 200% - o que cabe fica ao lado`() {
        show("2")
        assertEquals(emptyList<Int>(), brokenWords(META))
        assertTrue("the badge is beside the text", bounds("2").left >= bounds(META).right)
    }

    @Test
    fun `(RNF-USAB-005) fonte normal - o selo fica ao lado, como no desenho`() {
        show("Pendente")
        assertTrue(bounds("Pendente").left >= bounds(META).right)
    }

    private companion object {
        const val META = "Convite compartilhado · expira em 7 dias"
    }
}
