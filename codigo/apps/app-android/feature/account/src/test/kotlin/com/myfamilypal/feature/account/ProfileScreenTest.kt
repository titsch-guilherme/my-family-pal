package com.myfamilypal.feature.account

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isDialog
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.account.adapters.inbound.ProfileRoute
import com.myfamilypal.feature.account.adapters.inbound.ProfileViewModel
import com.myfamilypal.feature.account.application.AccountUseCases
import com.myfamilypal.feature.account.fake.FakeAccountGateway
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.test.assertEquals

private object NoRoutes : MfpNavigator {
    override fun navigate(route: MfpRoute) = Unit
    override fun back() = Unit
}

/** Profile without family (PerfilAdulto, semFamilia) rendered on the JVM with Robolectric, in pt-BR and compact size. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class ProfileScreenTest {
    @get:Rule val compose = createComposeRule()

    @Test
    fun `(RF-IDF-AUTH-008) C01 sem ter lido a conta, dá para sair`() {
        val session = FakeSessionProvider()
        val vm = ProfileViewModel(AccountUseCases(FakeAccountGateway().apply { failNext = MfpError.Network() }), session)
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides NoRoutes) { MfpTheme { ProfileRoute(vm) } }
        }
        compose.waitForIdle()
        compose.onNodeWithText("Tentar de novo").assertExists()
        compose.onNodeWithText("Excluir conta").assertDoesNotExist()
        compose.onNodeWithText("Sair da conta").performClick()
        compose.onNode(hasText("Sair da conta") and hasClickAction() and hasAnyAncestor(isDialog())).performClick()
        compose.waitForIdle()
        assertEquals(1, session.signOuts)
    }
}
