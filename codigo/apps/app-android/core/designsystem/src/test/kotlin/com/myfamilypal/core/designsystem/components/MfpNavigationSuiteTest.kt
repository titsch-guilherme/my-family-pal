package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.text.BasicText
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Home
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsNotSelected
import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.text.TextLayoutResult
import com.myfamilypal.core.designsystem.theme.MfpTheme
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/**
 * Shape, current destination and badge of the main navigation (00-compartilhado, navegacao-principal), rendered on the JVM.
 * The window size comes from the Robolectric qualifiers: the width decides, not the device type.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
class MfpNavigationSuiteTest {
    @get:Rule val compose = createComposeRule()

    private val labels = listOf("Início", "Alimentação", "Saúde", "Assistente", "Família")

    private fun destinations(badge: Pair<Int, String>? = null) = labels.mapIndexed { i, label ->
        MfpNavDestination(
            key = label,
            label = label,
            icon = Icons.Filled.Home,
            badge = if (i == 4) badge?.first else null,
            badgeLabel = if (i == 4) badge?.second else null,
        )
    }

    private fun show(selected: String = "Família", badge: Pair<Int, String>? = null, onSelect: (MfpNavDestination) -> Unit = {}) {
        compose.setContent {
            MfpTheme {
                MfpNavigationSuite(destinations = destinations(badge), selected = selected, onSelect = onSelect) { BasicText("conteúdo") }
            }
        }
    }

    private fun assertForm(tabBar: Boolean, rail: Boolean) {
        assertEquals(tabBar, compose.onAllNodesWithTagCount(MfpNavTags.TAB_BAR) > 0, "barra")
        assertEquals(rail, compose.onAllNodesWithTagCount(MfpNavTags.RAIL) > 0, "rail")
        assertEquals(!tabBar && !rail, compose.onAllNodesWithTagCount(MfpNavTags.DRAWER) > 0, "gaveta")
        labels.forEach { compose.onNodeWithText(it).assertExists() }
    }

    private fun androidx.compose.ui.test.junit4.ComposeContentTestRule.onAllNodesWithTagCount(tag: String) =
        onAllNodes(SemanticsMatcher.expectValue(SemanticsProperties.TestTag, tag)).fetchSemanticsNodes().size

    @Test
    @Config(qualifiers = "pt-rBR-w390dp-h844dp-port")
    fun `RF-APP-NAV-002 C01 celular em retrato mostra a barra`() {
        show()
        assertForm(tabBar = true, rail = false)
    }

    @Test
    @Config(qualifiers = "pt-rBR-w700dp-h900dp-port")
    fun `RF-APP-NAV-002 C02 foldable aberto mostra o rail`() {
        show()
        assertForm(tabBar = false, rail = true)
    }

    @Test
    @Config(qualifiers = "pt-rBR-w1280dp-h800dp-land")
    fun `RF-APP-NAV-002 C03 tela larga mostra a gaveta com os destinos`() {
        show()
        assertForm(tabBar = false, rail = false)
    }

    @Test
    @Config(qualifiers = "pt-rBR-w1280dp-h800dp-land")
    fun `RF-APP-NAV-004 the drawer carries the logo, the current destination and the badge read aloud`() {
        show(selected = "Família", badge = 1 to "1 convite falhou")
        compose.onNodeWithText("My Family Pal").assertIsDisplayed()
        compose.onNodeWithText("Família").assertIsSelected()
        compose.onNodeWithText("Início").assertIsNotSelected()
        compose.onNodeWithContentDescription("1 convite falhou").assertExists()
    }

    @Test
    @Config(qualifiers = "pt-rBR-w844dp-h390dp-land")
    fun `RF-APP-NAV-002 C02 celular em paisagem mostra o rail`() {
        show()
        assertForm(tabBar = false, rail = true)
    }

    @Test
    @Config(qualifiers = "pt-rBR-w420dp-h1000dp-port")
    fun `RF-APP-NAV-002 C04 the width decides - tablet in split screen with compact width uses the bar`() {
        show()
        assertForm(tabBar = true, rail = false)
    }

    @Test
    @Config(qualifiers = "pt-rBR-w390dp-h844dp-port")
    fun `RF-APP-NAV-004 C01 destino atual destacado e C02 anunciado como aba selecionada`() {
        var picked: String? = null
        show(selected = "Família") { picked = it.label }
        compose.onNodeWithText("Família", useUnmergedTree = false).assertIsSelected()
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.Tab))
        compose.onNodeWithText("Início").assertIsNotSelected()
        compose.onNodeWithText("Saúde").performClick()
        assertEquals("Saúde", picked)
    }

    @Test
    @Config(qualifiers = "pt-rBR-w390dp-h844dp-port", fontScale = 2.0f)
    @GraphicsMode(GraphicsMode.Mode.NATIVE)
    fun `RF-APP-NAV-004 C04 fonte grande mostra todos os rótulos`() {
        show()
        assertLabelsWhole()
    }

    @Test
    @Config(qualifiers = "pt-rBR-w700dp-h900dp-port", fontScale = 2.0f)
    @GraphicsMode(GraphicsMode.Mode.NATIVE)
    fun `RF-APP-NAV-004 C04 fonte grande no rail`() {
        show()
        assertLabelsWhole()
    }

    /** Every label whole, in one line, the same size for all and never under 12 dp. */
    private fun assertLabelsWhole() {
        val sizes = labels.map { label ->
            val results = mutableListOf<TextLayoutResult>()
            compose.onNodeWithText(label, useUnmergedTree = true).assertIsDisplayed()
                .performSemanticsAction(SemanticsActions.GetTextLayoutResult) { it(results) }
            val text = results.single()
            assertEquals(1, text.lineCount, label)
            assertEquals(label.length, text.getLineEnd(0, visibleEnd = true), "$label cortado")
            with(text.layoutInput.density) { text.layoutInput.style.fontSize.toPx() }
        }
        assertEquals(1, sizes.distinct().size, "tamanhos: $sizes")
        assertTrue(sizes.first() >= 12 * compose.density.density - 0.1f, "menor que 12 dp: ${sizes.first()}")
    }

    @Test
    @Config(qualifiers = "pt-rBR-w390dp-h844dp-port")
    fun `RF-APP-NAV-006 C01 badge with number and text for the screen reader`() {
        show(badge = 1 to "1 convite falhou")
        compose.onNodeWithText("1").assertExists()
        compose.onNodeWithContentDescription("1 convite falhou").assertExists()
    }

    @Test
    @Config(qualifiers = "pt-rBR-w390dp-h844dp-port")
    fun `RF-APP-NAV-006 C02 sem falha nenhum destino leva selo`() {
        show(badge = null)
        assertEquals(0, compose.onAllNodesWithText("1").fetchSemanticsNodes().size)
    }

    @Test
    @Config(qualifiers = "pt-rBR-w390dp-h844dp-port")
    fun `RF-APP-NAV-005 C05 a tela guarda o que lembra quando o teclado esconde a barra`() {
        var showTabBar by mutableStateOf(true)
        compose.setContent {
            MfpTheme {
                MfpNavigationSuite(destinations = destinations(), selected = "Família", onSelect = {}, showTabBar = showTabBar) {
                    var open by remember { mutableStateOf(false) }
                    BasicText(if (open) "diálogo aberto" else "abrir", Modifier.clickable { open = true })
                }
            }
        }
        compose.onNodeWithText("abrir").performClick()
        showTabBar = false
        compose.waitForIdle()
        assertEquals(0, compose.onAllNodesWithTagCount(MfpNavTags.TAB_BAR), "barra")
        compose.onNodeWithText("diálogo aberto").assertExists()
        showTabBar = true
        compose.waitForIdle()
        compose.onNodeWithText("diálogo aberto").assertExists()
    }

    @Test
    @Config(qualifiers = "pt-rBR-w390dp-h844dp-port")
    fun `a tela com Scaffold e BoxWithConstraints fica no mesmo lugar quando o teclado esconde a barra`() {
        var showTabBar by mutableStateOf(true)
        compose.setContent {
            MfpTheme {
                MfpNavigationSuite(destinations = destinations(), selected = "Alimentação", onSelect = {}, showTabBar = showTabBar) {
                    androidx.compose.material3.Scaffold { padding ->
                        androidx.compose.foundation.layout.BoxWithConstraints(Modifier.padding(padding)) {
                            androidx.compose.foundation.layout.Column { BasicText("busca") }
                        }
                    }
                }
            }
        }
        repeat(3) {
            showTabBar = false
            compose.waitForIdle()
            compose.onNodeWithText("busca").assertExists()
            showTabBar = true
            compose.waitForIdle()
            compose.onNodeWithText("busca").assertExists()
        }
    }
}
