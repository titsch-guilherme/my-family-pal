package com.myfamilypal.feature.account

import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.platform.UriHandler
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isHeading
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.auth.SignInOutcome
import com.myfamilypal.core.auth.PasswordLogin
import com.myfamilypal.core.auth.PasswordOutcome
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.account.adapters.inbound.BlockedAccountRoute
import com.myfamilypal.feature.account.adapters.inbound.BlockedAccountViewModel
import com.myfamilypal.feature.account.adapters.inbound.IntroRoute
import com.myfamilypal.feature.account.adapters.inbound.IntroViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

private const val TITLE = "Sua conta está bloqueada"
private const val EMAIL = "support@my-family-pal.com"

/** Conta bloqueada (RF-IDF-AUTH-012) in the account module, rendered on the JVM in pt-BR and compact size. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class RfIdfAuth012Test {
    @get:Rule val compose = createComposeRule()

    private val config = AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true)

    private val resets = mutableListOf<MfpRoute>()
    private val navigator = object : MfpNavigator {
        override fun navigate(route: MfpRoute) = Unit
        override fun back() = Unit
        override fun reset(route: MfpRoute) { resets += route }
    }

    private val blocked = FakeSessionProvider().also { runBlocking { it.block() } }

    private fun showBlocked(uriHandler: UriHandler? = null) {
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides navigator) {
                MfpTheme {
                    if (uriHandler == null) BlockedAccountRoute(BlockedAccountViewModel(blocked))
                    else CompositionLocalProvider(LocalUriHandler provides uriHandler) { BlockedAccountRoute(BlockedAccountViewModel(blocked)) }
                }
            }
        }
        compose.waitForIdle()
    }

    private fun showIntro(viewModel: IntroViewModel) {
        compose.setContent { CompositionLocalProvider(LocalMfpNavigator provides navigator) { MfpTheme { IntroRoute(viewModel) } } }
        compose.waitForIdle()
    }

    private fun count(text: String) = compose.onAllNodesWithText(text, substring = true).fetchSemanticsNodes().size

    private fun clipboard(): String? =
        ApplicationProvider.getApplicationContext<Context>().getSystemService(ClipboardManager::class.java).primaryClip?.getItemAt(0)?.text?.toString()

    @Test
    fun `(RF-IDF-AUTH-012) C01 the screen says the account is blocked, that the data is saved and where to write`() {
        showBlocked()
        assertEquals(1, compose.onAllNodes(isHeading() and hasText(TITLE)).fetchSemanticsNodes().size)
        assertEquals(1, count("Seus dados continuam guardados."))
        assertEquals(1, count("escreva para o suporte"))
        assertNull(blocked.session.value)
    }

    @Test
    fun `(RF-IDF-AUTH-012) C02 a blocked Google sign-in creates no session and is not shown as a failed login`() {
        val session = FakeSessionProvider(session = null, token = null).apply { nextSignIn = SignInOutcome.Blocked }
        val vm = IntroViewModel(session, config)
        showIntro(vm)
        compose.onNodeWithText("Continuar com Google").performScrollTo().performClick()
        compose.waitForIdle()
        assertNull(vm.outcome.value)
        assertFalse(vm.busy.value)
        assertNull(session.session.value)
        assertTrue(session.blocked.value)
        assertEquals(emptyList(), resets)
    }

    @Test
    fun `(RF-IDF-AUTH-012) C02 the right e-mail and password of a blocked account do not say the login failed`() {
        val passwords = object : PasswordLogin {
            override val available = MutableStateFlow(true)
            override suspend fun signInWithPassword(email: String, password: String) = PasswordOutcome.Blocked
        }
        val vm = IntroViewModel(FakeSessionProvider(session = null, token = null), config, passwords)
        showIntro(vm)
        vm.setEmail("a@example.test")
        vm.setPassword("secret")
        vm.signInWithPassword()
        compose.waitForIdle()
        assertNull(vm.passwordRefusal.value)
        assertNull(vm.outcome.value)
        assertFalse(vm.passwordBusy.value)
        assertEquals(emptyList(), resets)
    }

    @Test
    fun `(RF-IDF-AUTH-012) C03 a blocked family gets the same text, without the reason nor whether it is the family`() {
        for ((locale, family) in listOf("pt-rBR" to "família", "en-rUS" to "family")) {
            RuntimeEnvironment.setQualifiers("+$locale")
            val context = RuntimeEnvironment.getApplication()
            val texts = listOf(R.string.blocked_title, R.string.blocked_body, R.string.blocked_help).map(context::getString)
            assertTrue(texts.none { it.replace("My Family Pal", "").contains(family, ignoreCase = true) }, "$texts")
        }
    }

    @Test
    fun `(RF-IDF-AUTH-012) C04 the support address can be copied and the screen confirms it`() {
        showBlocked()
        compose.onNodeWithText(EMAIL).assertExists()
        compose.onNodeWithContentDescription("Copiar endereço de e-mail").performScrollTo().performClick()
        compose.waitForIdle()
        assertEquals(EMAIL, clipboard())
        assertEquals(1, count("Endereço copiado"))
    }

    @Test
    fun `(RF-IDF-AUTH-012) C04 writing to the support opens the e-mail app with the address`() {
        showBlocked()
        compose.onNodeWithText("Escrever para o suporte").performScrollTo().performClick()
        val started = assertNotNull(shadowOf(RuntimeEnvironment.getApplication()).nextStartedActivity)
        assertEquals(Intent.ACTION_VIEW, started.action)
        assertEquals("mailto:$EMAIL", started.dataString)
        assertEquals(0, count("Endereço copiado"))
    }

    @Test
    fun `(RF-IDF-AUTH-012) C04 without an e-mail app the address is copied instead`() {
        showBlocked(object : UriHandler {
            override fun openUri(uri: String) = throw IllegalArgumentException("Can't open $uri.")
        })
        compose.onNodeWithText("Escrever para o suporte").performScrollTo().performClick()
        compose.waitForIdle()
        assertEquals(EMAIL, clipboard())
        assertEquals(1, count("Endereço copiado"))
    }

    @Test
    fun `(RF-IDF-AUTH-012) C05 back to the login goes to the intro and ends the blocked state`() {
        showBlocked()
        compose.onNodeWithText("Voltar para o login").performScrollTo().performClick()
        compose.waitForIdle()
        assertEquals(listOf<MfpRoute>(MfpRoute.Intro), resets)
        assertFalse(blocked.blocked.value)
    }

    @Test
    fun `(RF-IDF-AUTH-012) C06 after the unblock the next sign-in goes to the account destination`() {
        runBlocking { blocked.signOut() }
        val vm = IntroViewModel(blocked, config)
        showIntro(vm)
        compose.onNodeWithText("Continuar com Google").performScrollTo().performClick()
        compose.waitForIdle()
        assertEquals(listOf<MfpRoute>(MfpRoute.AccountStart), resets)
        assertEquals(Session(userId = "user-1", familyId = null, role = null), blocked.session.value)
        assertFalse(blocked.blocked.value)
    }
}
