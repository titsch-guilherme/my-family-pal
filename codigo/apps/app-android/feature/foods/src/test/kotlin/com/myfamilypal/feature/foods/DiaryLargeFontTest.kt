package com.myfamilypal.feature.foods

import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsNode
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.isRoot
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.text.TextLayoutResult
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * The diary, "Comi o planejado" and "Quanto?" in a larger system font, on usual and narrow phones: every text whole, no
 * word broken in the middle and nothing over another (05-design/adaptatividade §8, "Fonte em 200 %"; DIV-2478).
 */
@RunWith(ParameterizedRobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR")
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class DiaryLargeFontTest(private val width: Int, private val fontScale: Float) {
    companion object {
        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0} dp, fonte {1}")
        fun cases() = listOf(411, 360).flatMap { w -> listOf(1.3f, 2f).map { arrayOf<Any>(w, it) } }
    }

    @get:Rule
    val compose = createComposeRule()
    private val s = FoodsScreens(compose)

    @Before
    fun larger() {
        RuntimeEnvironment.setQualifiers("pt-rBR-w${width}dp-h2400dp-notnight-xhdpi")
        RuntimeEnvironment.setFontScale(fontScale)
    }

    private fun nodes(): List<SemanticsNode> {
        val roots = compose.onAllNodes(isRoot(), useUnmergedTree = true)
        fun all(n: SemanticsNode): List<SemanticsNode> = listOf(n) + n.children.flatMap(::all)
        return (0 until roots.fetchSemanticsNodes().size).flatMap { all(roots[it].fetchSemanticsNode()) }
    }

    private fun layoutOf(n: SemanticsNode): TextLayoutResult? =
        mutableListOf<TextLayoutResult>().also { out -> n.config.getOrNull(SemanticsActions.GetTextLayoutResult)?.action?.invoke(out) }.firstOrNull()

    private fun assertTextsWhole() {
        val texts = nodes().mapNotNull { n -> layoutOf(n)?.let { n to it } }
        assertTrue("no text was measured", texts.isNotEmpty())
        val wrong = texts.mapNotNull { (n, t) ->
            val text = t.layoutInput.text.text
            val broken = (0 until t.lineCount - 1).any { line ->
                val end = t.getLineEnd(line)
                end in 1 until text.length && text[end - 1].isLetterOrDigit() && text[end].isLetterOrDigit()
            }
            val field = n.config.contains(SemanticsProperties.EditableText)
            val room = n.size.width - if (field) 56 else 0
            val cut = (0 until t.lineCount).any { t.isLineEllipsized(it) || t.getLineRight(it) - t.getLineLeft(it) > room + 1 }
            if (broken || cut) "$text ${n.boundsInRoot} broken=$broken cut=$cut" else null
        }
        assertEquals("texts cut or with a word broken", emptyList<String>(), wrong)
    }

    /** The words of the summary do not cross each other nor leave the screen. */
    private fun assertSummaryApart() {
        val ring = nodes().first { n -> n.config.getOrNull(SemanticsProperties.ContentDescription)?.any { it.startsWith("Consumido 1.247 de") } == true }.boundsInRoot
        val side = { text: String -> nodes().first { n -> n.config.getOrNull(SemanticsProperties.Text)?.any { it.text == text } == true }.boundsInRoot }
        val words = listOf("Consumido", "1.247", "Meta", "2.200").map { it to side(it) }
        words.forEach { (word, at) ->
            assertTrue("$word $at is over the ring $ring", !at.overlaps(ring))
            assertTrue("$word $at leaves the screen", at.left >= 0 && at.right <= width * 2)
        }
        words.forEach { (a, at) -> words.forEach { (b, other) -> if (a != b) assertTrue("$a is over $b", !at.overlaps(other)) } }
    }

    @Test
    fun `(RF-ALI-DIARIO-001, RNF-USAB-005) o Diário em fonte grande - resumo e refeições inteiros`() {
        s.diary()
        assertSummaryApart()
        assertTextsWhole()
    }

    @Test
    fun `(RF-ALI-DIARIO-006, RNF-USAB-005) Comi o planejado em fonte grande - os campos inteiros`() {
        s.diary()
        s.click("Comi o planejado")
        s.exists("Registrar tudo")
        assertTextsWhole()
    }

    @Test
    fun `(RF-ALI-DIARIO-005, RNF-USAB-005) Quanto em fonte grande - a medida inteira`() {
        s.add(meal = "breakfast")
        s.click("Requeijão")
        s.exists("Quanto?")
        s.exists("colher de sopa (15 g)")
        assertTextsWhole()
    }

    @Test
    fun `(RF-ALI-DIARIO-006, RNF-USAB-004) Comi o planejado no leitor de tela - a quantidade antes da medida`() {
        s.diary()
        s.click("Comi o planejado")
        val group = SemanticsMatcher.expectValue(SemanticsProperties.IsTraversalGroup, true)
        val field = nodes().first { n -> n.config.contains(SemanticsProperties.EditableText) && n.config.getOrNull(SemanticsProperties.ContentDescription) == listOf("Quantidade") }
        val holder = generateSequence(field.parent) { it.parent }.first { group.matches(it) }
        fun texts(n: SemanticsNode): List<String> = n.config.getOrNull(SemanticsProperties.Text).orEmpty().map { it.text } + n.children.flatMap(::texts)
        assertEquals("read together: the label and the field, nothing else", listOf("Quantidade"), texts(holder))
    }
}
