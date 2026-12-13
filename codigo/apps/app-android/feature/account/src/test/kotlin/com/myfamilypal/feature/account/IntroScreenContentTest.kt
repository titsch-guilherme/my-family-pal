package com.myfamilypal.feature.account

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.isHeading
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import com.myfamilypal.core.auth.SignInOutcome
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.account.adapters.inbound.IntroRoute
import com.myfamilypal.feature.account.adapters.inbound.IntroViewModel
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.test.assertEquals
import kotlin.test.assertTrue

private object NoNavigation : MfpNavigator {
    override fun navigate(route: MfpRoute) = Unit
    override fun back() = Unit
}

/** Intro content (TELA-IDF-LOGIN) rendered on the JVM with Robolectric, in pt-BR and compact size. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class IntroScreenContentTest {
    @get:Rule val compose = createComposeRule()

    private val config = AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true)

    private fun show(session: FakeSessionProvider = FakeSessionProvider(session = null, token = null)): IntroViewModel {
        val vm = IntroViewModel(session, config)
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides NoNavigation) { MfpTheme { IntroRoute(vm) } }
        }
        compose.waitForIdle()
        return vm
    }

    private fun count(text: String, substring: Boolean = false) = compose.onAllNodesWithText(text, substring = substring).fetchSemanticsNodes().size
    private val buttons = SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.Button)

    @Test
    fun `(RF-IDF-AUTH-002) C01 the intro shows the name, a single button, the invite guidance and the terms with links`() {
        val vm = show()
        assertEquals(1, compose.onAllNodes(isHeading() and androidx.compose.ui.test.hasText("My Family Pal")).fetchSemanticsNodes().size)
        compose.onNodeWithText("Continuar com Google").assertExists()
        assertEquals(1, compose.onAllNodes(buttons).fetchSemanticsNodes().size, "a single action button")
        assertEquals(1, count("Tem um convite? Abra o link recebido."))
        val legal = compose.onNodeWithText("Ao continuar, você concorda com os Termos de Uso e a Política de Privacidade.").fetchSemanticsNode()
        val text = legal.config[SemanticsProperties.Text].single()
        val links = text.getLinkAnnotations(0, text.length).map { text.substring(it.start, it.end) }
        assertEquals(listOf("Termos de Uso", "Política de Privacidade"), links)
        assertEquals("https://dev.my-family-pal.com/pt-br/terms/", vm.termsUrl)
        assertEquals("https://dev.my-family-pal.com/pt-br/privacy/", vm.policyUrl)
    }

    @Test
    fun `(RF-IDF-AUTH-002) C02 there is no e-mail and password, other providers or separate sign-up`() {
        show()
        assertEquals(0, compose.onAllNodes(hasSetTextAction()).fetchSemanticsNodes().size, "nenhum campo de texto")
        listOf("E-mail", "Senha", "Apple", "Facebook", "Microsoft", "Cadastr", "Criar conta").forEach {
            assertEquals(0, count(it, substring = true), "did not expect \"$it\"")
        }
        assertEquals(1, compose.onAllNodes(buttons).fetchSemanticsNodes().size)
    }

    @Test
    fun `(RF-IDF-AUTH-007) C02 a network or provider failure shows the message and the option to try again`() {
        val session = FakeSessionProvider(session = null, token = null).apply { nextSignIn = SignInOutcome.Failed }
        val vm = show(session)
        compose.onNodeWithText("Continuar com Google").performClick()
        compose.waitForIdle()
        assertEquals(SignInOutcome.Failed, vm.outcome.value)
        assertEquals(1, count("Não foi possível entrar. Tente de novo."))
        // The same button tries again.
        compose.onNodeWithText("Continuar com Google").assertExists()
        assertTrue(session.session.value == null)
    }

    @Test
    fun `(RF-IDF-CONVITE-004) C03 without the recovered invite, the intro guides to open the link again`() {
        show()
        assertEquals(1, count("Tem um convite? Abra o link recebido."))
    }
}
