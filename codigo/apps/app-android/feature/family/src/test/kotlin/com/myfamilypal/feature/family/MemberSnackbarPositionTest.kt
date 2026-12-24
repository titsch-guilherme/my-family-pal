package com.myfamilypal.feature.family

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.family.adapters.inbound.MemberRoute
import com.myfamilypal.feature.family.adapters.inbound.MemberViewModel
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.math.abs
import kotlin.test.assertTrue

/**
 * How far above the window's bottom edge the snackbar of a profile sits: 24 when the profile is alone on the screen
 * (Snackbar spec, internal screen without the TabBar), 84 for an adult beside the family list (DEC-751).
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class MemberSnackbarPositionTest {
    @get:Rule val compose = createComposeRule()

    private object NoNavigation : MfpNavigator {
        override fun navigate(route: MfpRoute) = Unit
        override fun back() = Unit
    }

    /** Opens the profile, provokes the "offline" snackbar and checks its distance from the bottom edge. */
    private fun assertSnackbarAt(expected: Float, memberId: String) {
        val w = World()
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        var windowHeight = 0f
        compose.setContent {
            windowHeight = LocalConfiguration.current.screenHeightDp.toFloat()
            CompositionLocalProvider(LocalMfpNavigator provides NoNavigation) { MfpTheme { MemberRoute(memberId, vm) } }
        }
        compose.waitForIdle()
        w.connectivity.set(false)
        compose.waitForIdle()
        compose.mainClock.autoAdvance = false
        vm.requireOnline()
        compose.mainClock.advanceTimeBy(500)
        val text = compose.onNodeWithText("Sem conexão. Tente quando estiver online").getBoundsInRoot()
        // One line of text, centred in the 48 dp of the snackbar.
        val actual = windowHeight - ((text.top + text.bottom).value / 2 + 24f)
        assertTrue(abs(expected - actual) <= 1.5f, "aviso a $actual da borda de baixo, esperado $expected")
    }

    @Test fun `no celular, o perfil de outro adulto deixa o aviso a 24`() = assertSnackbarAt(24f, "m-marina1")

    @Test fun `no celular, o seu perfil deixa o aviso a 24`() = assertSnackbarAt(24f, "m-guilherme")

    @Test
    @Config(qualifiers = "pt-rBR-w673dp-h841dp-port-notnight-xhdpi")
    fun `de 600 a 839, o perfil de outro adulto deixa o aviso a 24`() = assertSnackbarAt(24f, "m-marina1")

    @Test
    @Config(qualifiers = "pt-rBR-w673dp-h841dp-port-notnight-xhdpi")
    fun `de 600 a 839, o perfil do dependente deixa o aviso a 24`() = assertSnackbarAt(24f, "m-lia1")

    @Test
    @Config(qualifiers = "pt-rBR-w1024dp-h768dp-land-notnight-xhdpi")
    fun `a partir de 840, o seu perfil continua sozinho e deixa o aviso a 24`() = assertSnackbarAt(24f, "m-guilherme")
}
