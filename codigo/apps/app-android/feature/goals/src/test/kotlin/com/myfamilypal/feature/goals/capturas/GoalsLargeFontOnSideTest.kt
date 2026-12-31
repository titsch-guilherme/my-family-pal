package com.myfamilypal.feature.goals.capturas

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.core.designsystem.components.MfpNavigationSuite
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpDestinationMember
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.goals.fake.FakeHealthGateway.FakeState
import com.myfamilypal.feature.goals.cutTexts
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
class GoalsLargeFontOnSideTest(private val case: Caso) {
    @get:Rule val compose = createComposeRule()

    @Test
    fun `(RNF-USAB-005) Celular deitado com letra em dobro, nenhum nome cortado`() {
        Locale.setDefault(Locale.forLanguageTag("pt-BR"))
        MfpDestinationMember.select(null)
        val state = FakeState.seed(viewerId = case.viewer)
        case.preparar(state)
        val (screen, act) = case.montar(Mundo(state))
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides object : MfpNavigator {
                override fun navigate(route: MfpRoute) = Unit
                override fun back() = Unit
            }) {
                MfpTheme {
                    MfpNavigationSuite(destinations = emptyList(), selected = null, onSelect = {}, showTabBar = false) { Surface(Modifier.fillMaxSize()) { screen() } }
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
        fun states(): List<Array<Any>> = GoalsScreenshotTest.casos.map { arrayOf(it) }
    }
}
