package com.myfamilypal.core.designsystem.components

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import com.myfamilypal.core.designsystem.theme.MfpTheme
import kotlin.test.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** The rail of a phone on its side that is lower than the five destinations (DIV-2730). */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w700dp-h320dp-land")
class MfpNavRailLowTest {
    @get:Rule val compose = createComposeRule()

    @Test
    fun `(RF-APP-NAV-001) the last destination is reached by scrolling when the rail is low`() {
        val names = listOf("Início", "Alimentação", "Saúde", "Assistente", "Família")
        var chosen: Any? = null
        compose.setContent {
            MfpTheme { MfpNavRail(names.map { MfpNavDestination(it, it, MfpIcons.ChevronLeft) }, "Saúde", { chosen = it.key }) }
        }
        compose.onNodeWithText("Família").performScrollTo().assertIsDisplayed().performClick()
        assertEquals("Família", chosen)
    }
}
