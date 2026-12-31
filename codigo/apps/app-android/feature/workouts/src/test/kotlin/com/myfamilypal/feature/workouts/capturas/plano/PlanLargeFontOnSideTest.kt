package com.myfamilypal.feature.workouts.capturas.plano

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.core.designsystem.components.MfpNavigationSuite
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.HealthWorld
import com.myfamilypal.feature.workouts.cutTexts
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowLooper
import java.util.Locale
import kotlin.test.assertEquals

/**
 * Every state of the captures on a phone on its side with the font at 200%: one column, and a name that does not fit goes
 * on to the next line, with no ellipsis and no broken word (SAU-P-49, RNF-USAB-005).
 */
@RunWith(ParameterizedRobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w914dp-h411dp-land-420dpi", fontScale = 2f)
class PlanLargeFontOnSideTest(private val case: PlanCase) {
    @get:Rule val compose = createComposeRule()

    @Test
    fun `(RNF-USAB-005) Celular deitado com letra em dobro, nenhum nome cortado`() {
        Locale.setDefault(Locale.forLanguageTag("pt-BR"))
        val world = HealthWorld()
        case.prepare(world)
        val screen = case.build(world)
        val act = screen.act
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides object : MfpNavigator {
                override fun navigate(route: MfpRoute) = Unit
                override fun back() = Unit
            }) {
                MfpTheme {
                    MfpNavigationSuite(destinations = emptyList(), selected = null, onSelect = {}, showTabBar = false) { Surface(Modifier.fillMaxSize()) { screen.content() } }
                }
            }
        }
        compose.waitForIdle()
        compose.mainClock.autoAdvance = false
        compose.runOnIdle { act() }
        repeat(4) { compose.mainClock.advanceTimeBy(500); ShadowLooper.idleMainLooper() }
        val any = SemanticsMatcher("any") { true }
        assertEquals(emptyList(), cutTexts(compose.onAllNodes(any, useUnmergedTree = true).fetchSemanticsNodes()))
    }

    companion object {
        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0}")
        fun states(): List<Array<Any>> = PlanScreenshotTest.cases.map { arrayOf(it) }
    }
}
