package com.myfamilypal.app.ui

import androidx.compose.foundation.text.BasicText
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Home
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.test.assertIsNotSelected
import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isDialog
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.performClick
import com.github.takahirom.roborazzi.ExperimentalRoborazziApi
import com.github.takahirom.roborazzi.captureScreenRoboImage
import com.myfamilypal.core.designsystem.components.MfpNavDestination
import com.myfamilypal.core.designsystem.components.MfpNavTags
import com.myfamilypal.core.designsystem.components.MfpNavigationSuite
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.MfpDestination
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * RF-APP-NAV-010 with seven destinations. No variant has more than five today, so the two future ones (Calendário and
 * Tarefas, the prototype's example) take the first places after Início and push released destinations into "Mais":
 * the real rule ([MfpDestination.arrange]), the real navigation and the real "Mais" sheet.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
class MoreDestinationsMockedTest {
    @get:Rule val compose = createComposeRule()

    private val order: List<Any> = listOf(MfpDestination.Home, "Calendário", "Tarefas", MfpDestination.Nutrition, MfpDestination.Health, MfpDestination.Assistant, MfpDestination.Family)

    private fun label(d: Any) = when (d) {
        MfpDestination.Home -> "Início"
        MfpDestination.Nutrition -> "Alimentação"
        MfpDestination.Health -> "Saúde"
        MfpDestination.Assistant -> "Assistente"
        MfpDestination.Family -> "Família"
        else -> d.toString()
    }

    private var customize = 0

    private fun open(start: Any) = compose.setContent {
        MfpTheme {
            var current by remember { mutableStateOf(start) }
            var more by remember { mutableStateOf(false) }
            val arranged = MfpDestination.arrange(order)
            fun item(d: Any) = MfpNavDestination(key = d, label = label(d), icon = Icons.Filled.Home)
            MfpNavigationSuite(
                destinations = arranged.bar.map(::item) + MfpNavDestination(key = MORE, label = MORE, icon = Icons.Filled.Home),
                selected = MfpDestination.barCurrent(current, order) ?: MORE,
                onSelect = { if (it.key == MORE) more = true else current = it.key!! },
                drawerDestinations = arranged.drawer.map(::item),
                drawerSelected = current,
            ) { BasicText("Tela: ${label(current)}") }
            if (more) {
                MoreSheet(
                    destinations = arranged.more.map(::item),
                    current = current as? MfpDestination ?: MfpDestination.Home,
                    onSelect = { more = false; current = it },
                    onCustomize = { customize++ },
                    onDismiss = { more = false },
                )
            }
        }
    }

    private fun inside(tag: String, text: String) = compose.onNode(hasText(text) and hasAnyAncestor(hasTestTag(tag)))

    private fun inSheet(text: String) = compose.onNode(hasText(text) and hasAnyAncestor(isDialog()))

    @Test
    @Config(qualifiers = "pt-rBR-w390dp-h844dp-port")
    fun `(RF-APP-NAV-010) C03 Mais de cinco destinos na barra`() {
        open(MfpDestination.Home)
        listOf("Início", "Calendário", "Tarefas", "Alimentação", MORE).forEach { inside(MfpNavTags.TAB_BAR, it).assertExists() }
        val others = listOf("Saúde", "Assistente", "Família")
        others.forEach { inside(MfpNavTags.TAB_BAR, it).assertDoesNotExist() }

        inside(MfpNavTags.TAB_BAR, MORE).performClick()
        val rows = (others + "Personalizar navegação").map { inSheet(it).fetchSemanticsNode().positionInRoot.y }
        assertEquals("in the member's order, and the customize option last", rows.sorted(), rows)
        inSheet("Personalizar navegação").performClick()
        assertEquals(1, customize)
    }

    @OptIn(ExperimentalRoborazziApi::class)
    @Test
    @Config(qualifiers = "pt-rBR-w390dp-h844dp-port-xhdpi")
    @GraphicsMode(GraphicsMode.Mode.NATIVE)
    fun `(RF-APP-NAV-010) C05 Destino atual dentro de Mais`() {
        open(MfpDestination.Home)
        inside(MfpNavTags.TAB_BAR, MORE).assertIsNotSelected().performClick()
        inSheet("Saúde").performClick()
        compose.waitForIdle()
        inside(MfpNavTags.TAB_BAR, MORE).assertIsSelected()
        inside(MfpNavTags.TAB_BAR, "Início").assertIsNotSelected()
        compose.onNode(hasText("Tela: Saúde")).assertExists()
        captureScreenRoboImage("build/outputs/roborazzi/and-nav-mais-atual-compact.png")
    }

    @Test
    @Config(qualifiers = "pt-rBR-w1280dp-h800dp-land")
    fun `(RF-APP-NAV-010) C06 Gaveta mostra todos`() {
        open(MfpDestination.Family)
        val rows = order.map { inside(MfpNavTags.DRAWER, label(it)).fetchSemanticsNode().positionInRoot.y }
        assertEquals("the seven, in the member's order", rows.sorted(), rows)
        inside(MfpNavTags.DRAWER, MORE).assertDoesNotExist()
        inside(MfpNavTags.DRAWER, "Família").assertIsSelected()
    }

    private companion object {
        const val MORE = "Mais"
    }
}
