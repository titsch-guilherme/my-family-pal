package com.myfamilypal.app.ui

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.StateRestorationTester
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.NavigationOrderStore
import kotlinx.coroutines.flow.MutableStateFlow
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** Personalizar navegação keeps hold of the row that moves (DIV-2670, DIV-2671) and of the order not saved yet (DIV-2672). */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-xhdpi")
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class CustomizeNavigationReorderTest {
    @get:Rule val compose = createComposeRule()

    private val order = object : NavigationOrderStore {
        override val order = MutableStateFlow<List<String>?>(null)
        override suspend fun save(order: List<String>?) { this.order.value = order }
    }

    private fun open() = compose.setContent { MfpTheme { CustomizeNavigationScreen(order, preferences = null, onBack = {}) } }

    /** The rows that can move, from top to bottom. */
    private fun rows() = MOVABLE.sortedBy { compose.onNodeWithContentDescription("Mover $it para cima").getUnclippedBoundsInRoot().top }

    /** Drags the row by [dp] in a single gesture, from its handle, 52 dp after the center of the button that moves it down. */
    private fun drag(name: String, dp: Int) {
        val step = if (dp > 0) 1.dp else (-1).dp
        compose.onNodeWithContentDescription("Mover $name para baixo").performScrollTo().performTouchInput {
            down(center + Offset(52.dp.toPx(), 0f))
        }
        // One frame for each movement, as on the device: the row changes place with the finger still down.
        repeat(kotlin.math.abs(dp) / 4) {
            compose.onNodeWithContentDescription("Mover $name para baixo").performTouchInput { moveBy(Offset(0f, step.toPx() * 4)) }
            compose.waitForIdle()
        }
        compose.onNodeWithContentDescription("Mover $name para baixo").performTouchInput { up() }
        compose.waitForIdle()
    }

    @Test
    fun `(RF-APP-NAV-010) C01 Reordenar os destinos - one drag takes the row two places down and back up`() {
        open()
        val before = rows()
        drag(before[0], 170)
        assertEquals(listOf(before[1], before[2], before[0]) + before.drop(3), rows())
        drag(before[0], -170)
        assertEquals(before, rows())
    }

    @Test
    fun `(RF-APP-NAV-010) C01 Reordenar os destinos - the same drag goes from one end of the list to the other`() {
        open()
        val before = rows()
        drag(before[0], 100 * before.size)
        assertEquals(before.drop(1) + before[0], rows())
    }

    @Test
    @Config(fontScale = 2f)
    fun `(RF-APP-NAV-010) C01 Reordenar os destinos - in the largest font the row does not drop after the first place`() {
        open()
        val before = rows()
        val place = compose.onNodeWithContentDescription("Mover ${before[1]} para cima").getUnclippedBoundsInRoot().top -
            compose.onNodeWithContentDescription("Mover ${before[0]} para cima").getUnclippedBoundsInRoot().top
        drag(before[0], (place.value * 2.4f).toInt())
        assertEquals(listOf(before[1], before[2], before[0]) + before.drop(3), rows())
    }

    @Test
    fun `(RF-APP-NAV-010) Leitor de tela - the focus stays on the item that moved, from one end to the other`() {
        open()
        val before = rows()
        val down = "Mover ${before[0]} para baixo"
        // TalkBack keeps its focus by the id of the node: another id is another control for it.
        val focused = compose.onNodeWithContentDescription(down).fetchSemanticsNode().id
        repeat(before.size - 1) {
            compose.onNodeWithContentDescription(down).performScrollTo().performClick()
            assertEquals(focused, compose.onNodeWithContentDescription(down).fetchSemanticsNode().id)
        }
        assertEquals(before.drop(1) + before[0], rows())
    }

    @Test
    @Config(fontScale = 2f)
    fun `(RF-APP-NAV-010) Leitor de tela - the new place is announced from a part of the screen that is always in sight`() {
        open()
        val name = rows()[0]
        compose.onNodeWithContentDescription("Mover $name para baixo").performScrollTo().performClick()
        compose.onNode(SemanticsMatcher.expectValue(SemanticsProperties.LiveRegion, LiveRegionMode.Polite))
            .assertIsDisplayed().assertTextEquals("$name, posição 3")
    }

    @Test
    fun `(RF-APP-NAV-010) C01 Reordenar os destinos - turning the device before saving keeps the order chosen`() {
        val device = StateRestorationTester(compose)
        device.setContent { MfpTheme { CustomizeNavigationScreen(order, preferences = null, onBack = {}) } }
        val before = rows()
        compose.onNodeWithContentDescription("Mover ${before[0]} para baixo").performClick()
        val chosen = rows()
        device.emulateSavedInstanceStateRestore()
        assertEquals(chosen, rows())
        assertNull("nothing is saved before Salvar", order.order.value)
        compose.onNodeWithText("Salvar").assertIsEnabled()
    }

    @Test
    fun `(RF-APP-NAV-010) Restaurar padrão - undoes also the order that was not saved yet`() {
        open()
        val factory = rows()
        compose.onNodeWithContentDescription("Mover ${factory[0]} para baixo").performClick()
        compose.onNodeWithText("Restaurar padrão").performScrollTo().performClick()
        compose.onNode(hasText("Restaurar")).performClick()
        compose.waitForIdle()
        assertEquals(factory, rows())
    }

    private companion object {
        val MOVABLE = com.myfamilypal.core.navigation.AvailableDestinations.All.ordered.drop(1)
            .map { androidx.test.core.app.ApplicationProvider.getApplicationContext<android.content.Context>().getString(TopLevelDestination.of(it).label) }
    }
}
