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

/** Conteúdo da introdução (TELA-IDF-LOGIN) renderizado na JVM com Robolectric, em pt-BR e no tamanho compact. */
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
    fun `(RF-IDF-AUTH-002) C01 a introdução mostra o nome, um único botão, a orientação do convite e os termos com links`() {
        val vm = show()
        assertEquals(1, compose.onAllNodes(isHeading() and androidx.compose.ui.test.hasText("My Family Pal")).fetchSemanticsNodes().size)
        compose.onNodeWithText("Continuar com Google").assertExists()
        assertEquals(1, compose.onAllNodes(buttons).fetchSemanticsNodes().size, "um único botão de ação")
        assertEquals(1, count("Tem um convite? Abra o link recebido."))
        val legal = compose.onNodeWithText("Ao continuar, você concorda com os Termos de Uso e a Política de Privacidade.").fetchSemanticsNode()
        val text = legal.config[SemanticsProperties.Text].single()
        val links = text.getLinkAnnotations(0, text.length).map { text.substring(it.start, it.end) }
        assertEquals(listOf("Termos de Uso", "Política de Privacidade"), links)
        assertEquals("https://dev.my-family-pal.com/pt-br/terms/", vm.termsUrl)
        assertEquals("https://dev.my-family-pal.com/pt-br/privacy/", vm.policyUrl)
    }

    @Test
    fun `(RF-IDF-AUTH-002) C02 não há e-mail e senha, outros provedores nem cadastro separado`() {
        show()
        assertEquals(0, compose.onAllNodes(hasSetTextAction()).fetchSemanticsNodes().size, "nenhum campo de texto")
        listOf("E-mail", "Senha", "Apple", "Facebook", "Microsoft", "Cadastr", "Criar conta").forEach {
            assertEquals(0, count(it, substring = true), "não esperava \"$it\"")
        }
        assertEquals(1, compose.onAllNodes(buttons).fetchSemanticsNodes().size)
    }

    @Test
    fun `(RF-IDF-AUTH-007) C02 falha de rede ou do provedor mostra a mensagem e a opção de tentar de novo`() {
        val session = FakeSessionProvider(session = null, token = null).apply { nextSignIn = SignInOutcome.Failed }
        val vm = show(session)
        compose.onNodeWithText("Continuar com Google").performClick()
        compose.waitForIdle()
        assertEquals(SignInOutcome.Failed, vm.outcome.value)
        assertEquals(1, count("Não foi possível entrar. Tente de novo."))
        // O mesmo botão tenta de novo.
        compose.onNodeWithText("Continuar com Google").assertExists()
        assertTrue(session.session.value == null)
    }

    @Test
    fun `(RF-IDF-CONVITE-004) C03 sem o convite recuperado, a introdução orienta a abrir o link de novo`() {
        show()
        assertEquals(1, count("Tem um convite? Abra o link recebido."))
    }
}
