package com.myfamilypal.app.ui

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.NavigationOrderStore
import kotlinx.coroutines.flow.MutableStateFlow
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** Personalizar navegação in a larger font: every control at the end of a row stays on the screen (DIV-2620). */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-xhdpi")
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class CustomizeNavigationLargeFontTest {
    @get:Rule val compose = createComposeRule()

    private val order = object : NavigationOrderStore {
        override val order = MutableStateFlow<List<String>?>(null)
        override suspend fun save(order: List<String>?) { this.order.value = order }
    }

    private fun bothButtonsWork() {
        compose.setContent { MfpTheme { CustomizeNavigationScreen(order, preferences = null, onBack = {}) } }
        listOf("Mover Saúde para cima", "Mover Saúde para baixo").forEach {
            compose.onNodeWithContentDescription(it).performScrollTo().assertIsDisplayed().performClick()
        }
    }

    @Test
    @Config(fontScale = 1.15f)
    fun `(RNF-USAB-005) fonte em 115% - subir e descer continuam na linha`() = bothButtonsWork()

    @Test
    @Config(fontScale = 2f)
    fun `(RNF-USAB-005) fonte em 200% - subir e descer continuam na linha`() = bothButtonsWork()

    /** Drags Saúde down by [dp] from its handle, 52 dp after the center of the button that moves it down. */
    private fun dragHealth(dp: Int) {
        compose.onNodeWithContentDescription("Mover Saúde para baixo").performTouchInput {
            down(center + Offset(52.dp.toPx(), 0f))
            repeat(dp) { moveBy(Offset(0f, 1.dp.toPx())) }
            up()
        }
        compose.waitForIdle()
    }

    private fun top(name: String) = compose.onNodeWithContentDescription("Mover $name para cima").getUnclippedBoundsInRoot().top

    @Test
    @Config(fontScale = 1.15f)
    fun `(RNF-USAB-005) fonte em 115% - arrastar troca de lugar só depois de passar a linha inteira`() {
        compose.setContent { MfpTheme { CustomizeNavigationScreen(order, preferences = null, onBack = {}) } }
        val start = top("Saúde")
        dragHealth(105)
        assertEquals("less than a row does not move it", start, top("Saúde"))
        dragHealth(150)
        assertTrue("a row and more moves it", top("Saúde") > start)
    }
}
