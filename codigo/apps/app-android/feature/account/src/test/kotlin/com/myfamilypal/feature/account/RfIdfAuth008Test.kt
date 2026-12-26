package com.myfamilypal.feature.account

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isDialog
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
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

/** Sair da conta (RF-IDF-AUTH-008) when the account cannot be read, rendered on the JVM in pt-BR and compact size. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class RfIdfAuth008Test {
    @get:Rule val compose = createComposeRule()

    private val resets = mutableListOf<MfpRoute>()
    private val navigator = object : MfpNavigator {
        override fun navigate(route: MfpRoute) = Unit
        override fun back() = Unit
        override fun reset(route: MfpRoute) { resets += route }
    }

    @Test
    fun `(RF-IDF-AUTH-008) C01 without a connection the profile still lets the person sign out (DIV-2165)`() {
        val session = FakeSessionProvider()
        val gateway = FakeAccountGateway().apply { failNext = MfpError.Network() }
        val vm = ProfileViewModel(AccountUseCases(gateway), session)
        compose.setContent { CompositionLocalProvider(LocalMfpNavigator provides navigator) { MfpTheme { ProfileRoute(vm) } } }

        compose.onNodeWithText("Não foi possível abrir sua conta").assertExists()
        compose.onNodeWithText("Tentar de novo").assertExists()
        compose.onNodeWithText("Sair da conta").performScrollTo().performClick()
        compose.onNodeWithText("Sair da conta neste dispositivo?").assertExists()
        assertEquals(0, session.signOuts)

        compose.onNode(hasText("Sair da conta") and hasAnyAncestor(isDialog())).performClick()
        compose.waitForIdle()
        assertEquals(1, session.signOuts)
        assertEquals(listOf<MfpRoute>(MfpRoute.Intro), resets)
    }
}
