package com.myfamilypal.feature.account

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.account.adapters.inbound.TermsRoute
import com.myfamilypal.feature.account.adapters.inbound.TermsViewModel
import com.myfamilypal.feature.account.application.AccountUseCases
import com.myfamilypal.feature.account.domain.AccountContext
import com.myfamilypal.feature.account.domain.AccountRules
import com.myfamilypal.feature.account.domain.CURRENT_TERMS_VERSION
import com.myfamilypal.feature.account.fake.FakeAccountGateway
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertNull

/** The terms screen says the version that accepting records (RN-LND-LEGAL-004, DIV-2842). */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class RfIdfAuth011ScreenTest {
    @get:Rule val compose = createComposeRule()

    private fun open(account: AccountContext?): FakeAccountGateway {
        val gateway = FakeAccountGateway(account)
        val vm = TermsViewModel(AccountUseCases(gateway), FakeSessionProvider(Session("u-1", null, null)), AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true))
        val navigation = object : MfpNavigator {
            override fun navigate(route: MfpRoute) = Unit
            override fun back() = Unit
        }
        compose.setContent { CompositionLocalProvider(LocalMfpNavigator provides navigation) { MfpTheme { TermsRoute(vm) } } }
        compose.waitForIdle()
        return gateway
    }

    @Test
    fun `(RF-IDF-AUTH-011) C01 the first access shows the version of each document, the one that is accepted`() {
        val gateway = open(account = null)
        val shown = assertNotNull(AccountRules.legalVersions(CURRENT_TERMS_VERSION))
        compose.onNode(hasText("Termos de Uso") and hasText("Versão ${shown.terms}")).assertExists()
        compose.onNode(hasText("Política de Privacidade") and hasText("Versão ${shown.privacy}")).assertExists()
        compose.onNodeWithText("Aceitar e criar conta").performClick()
        compose.waitForIdle()
        assertEquals("terms-${shown.terms}+privacy-${shown.privacy}", gateway.acceptedVersion)
    }

    @Test
    fun `(RF-IDF-AUTH-011) C03 a new version shows the number of each document, as the service says`() {
        val served = "terms-0.3+privacy-0.2"
        val gateway = open(AccountContext("u-1", "Guilherme Silva", "Família de Guilherme", "m-1", termsAcceptedVersion = CURRENT_TERMS_VERSION, currentTermsVersion = served))
        compose.onNode(hasText("Termos de Uso") and hasText("Versão 0.3 · o que mudou está no início")).assertExists()
        compose.onNode(hasText("Política de Privacidade") and hasText("Versão 0.2 · o que mudou está no início")).assertExists()
        compose.onNodeWithText("Aceitar e continuar").performClick()
        compose.waitForIdle()
        assertEquals(served, gateway.acceptedVersion)
    }

    @Test
    fun `(RF-IDF-AUTH-011) C03 a version published with the screen open is shown before it is accepted`() {
        val gateway = open(AccountContext("u-1", "Guilherme Silva", "Família de Guilherme", "m-1", termsAcceptedVersion = CURRENT_TERMS_VERSION, currentTermsVersion = "terms-0.2+privacy-0.2"))
        gateway.context = gateway.context?.copy(currentTermsVersion = "terms-0.3+privacy-0.2")
        compose.onNodeWithText("Aceitar e continuar").performClick()
        compose.waitForIdle()
        assertNull(gateway.acceptedVersion)
        compose.onNodeWithText("Uma versão nova entrou em vigor. Confira e aceite de novo.").assertExists()
        compose.onNode(hasText("Termos de Uso") and hasText("Versão 0.3 · o que mudou está no início")).assertExists()
        compose.onNode(hasText("Política de Privacidade") and hasText("Versão 0.2 · o que mudou está no início")).assertExists()
        compose.onNodeWithText("Aceitar e continuar").performClick()
        compose.waitForIdle()
        assertEquals("terms-0.3+privacy-0.2", gateway.acceptedVersion)
    }

    @Test
    fun `(RF-IDF-AUTH-011) C03 a version in another format shows no number rather than a wrong one`() {
        assertNull(AccountRules.legalVersions("2"))
    }
}
