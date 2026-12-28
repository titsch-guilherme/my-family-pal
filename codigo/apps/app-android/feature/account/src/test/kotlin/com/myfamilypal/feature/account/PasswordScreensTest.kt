package com.myfamilypal.feature.account

import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.autofill.ContentType
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.platform.UriHandler
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isToggleable
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.hasClickAction
import com.myfamilypal.core.auth.PasswordConfirmation
import com.myfamilypal.core.auth.PasswordRefusal
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.account.adapters.inbound.ChangePasswordRoute
import com.myfamilypal.feature.account.adapters.inbound.ConfirmEmailRoute
import com.myfamilypal.feature.account.adapters.inbound.CreateAccountRoute
import com.myfamilypal.feature.account.adapters.inbound.ForgotPasswordRoute
import com.myfamilypal.feature.account.adapters.inbound.EmailAutofill
import com.myfamilypal.feature.account.adapters.inbound.IntroRoute
import com.myfamilypal.feature.account.adapters.inbound.NewPasswordRoute
import com.myfamilypal.feature.account.adapters.inbound.ProfileRoute
import com.myfamilypal.feature.account.adapters.inbound.ProfileViewModel
import com.myfamilypal.feature.account.application.AccountUseCases
import com.myfamilypal.feature.account.domain.AccountContext
import com.myfamilypal.feature.account.domain.CURRENT_TERMS_VERSION
import com.myfamilypal.feature.account.domain.PasswordProblem
import com.myfamilypal.feature.account.fake.FakeAccountGateway
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.test.assertEquals
import kotlin.test.assertNull

/** The e-mail and password screens rendered on the JVM, in pt-BR and compact size (RF-IDF-SENHA-001 to -007 and -009). */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class PasswordScreensTest {
    @get:Rule val compose = createComposeRule()

    private val moves = mutableListOf<String>()
    private val navigator = object : MfpNavigator {
        override fun navigate(route: MfpRoute) { moves += "open $route" }
        override fun back() { moves += "back" }
        override fun reset(route: MfpRoute) { moves += "reset $route" }
    }

    private fun show(screen: @Composable () -> Unit) {
        compose.setContent { CompositionLocalProvider(LocalMfpNavigator provides navigator) { MfpTheme { screen() } } }
        compose.waitForIdle()
    }

    private fun count(text: String) = compose.onAllNodesWithText(text, substring = true).fetchSemanticsNodes().size
    private fun button(text: String) = compose.onNode(hasText(text) and hasClickAction() and !hasSetTextAction())
    private fun type(field: String, value: String) {
        compose.onNodeWithContentDescription(field).performScrollTo().performTextInput(value)
        compose.waitForIdle()
    }
    private fun autofillOf(field: String) = compose.onNodeWithContentDescription(field).fetchSemanticsNode().config.getOrNull(SemanticsProperties.ContentType)

    @Test
    fun `(RF-IDF-SENHA-001, RF-IDF-SENHA-003) C01-C04 the entry screen offers Google, e-mail and password, and a new account`() {
        val vm = PasswordWorld().intro()
        show { IntroRoute(vm) }
        assertEquals(1, count("Continuar com Google"))
        button("Entrar com e-mail").assertIsNotEnabled()
        assertEquals(1, count("Ainda não tem conta? Criar conta com e-mail"))
        type("E-mail", ANA)
        button("Entrar com e-mail").assertIsNotEnabled()
        type("Senha", GOOD_PASSWORD)
        button("Entrar com e-mail").assertIsEnabled()
    }

    @Test
    fun `(RF-IDF-TESTE-002) C01 a test account uses the form of the product, with no form or notice of its own`() {
        val vm = PasswordWorld().intro()
        show { IntroRoute(vm) }
        assertEquals(2, compose.onAllNodes(hasSetTextAction()).fetchSemanticsNodes().size)
        button("Entrar com e-mail").assertExists()
        assertEquals(0, count("contas de teste"))
        assertEquals(0, count("conta de teste"))
    }

    @Test
    fun `(RF-IDF-SENHA-009) C01 with the toggle off there is only Google`() {
        val vm = PasswordWorld(on = false).intro()
        show { IntroRoute(vm) }
        assertEquals(1, count("Continuar com Google"))
        assertEquals(0, compose.onAllNodes(hasSetTextAction()).fetchSemanticsNodes().size)
        assertEquals(0, count("Criar conta"))
    }

    @Test
    fun `(RF-IDF-SENHA-003) C03 the wrong password is told without saying which one was wrong`() {
        val vm = PasswordWorld().refusing(PasswordRefusal.WrongCredentials).intro()
        show { IntroRoute(vm) }
        type("E-mail", ANA)
        type("Senha", "errada")
        button("Entrar com e-mail").performScrollTo().performClick()
        compose.waitForIdle()
        assertEquals(1, count("E-mail ou senha incorretos."))
        assertEquals(emptyList(), moves)
    }

    @Test
    fun `(RF-IDF-SENHA-006) C01 too many attempts point to a new password`() {
        val vm = PasswordWorld().refusing(PasswordRefusal.TooManyAttempts).intro()
        show { IntroRoute(vm) }
        vm.setEmail(ANA)
        vm.setPassword("errada")
        vm.signInWithPassword()
        compose.waitForIdle()
        assertEquals(1, count("Muitas tentativas. Espere alguns minutos e tente de novo, ou use \"Esqueci minha senha\"."))
    }

    @Test
    fun `(RF-IDF-SENHA-003) C05 the eye shows the password until it is tapped again`() {
        val vm = PasswordWorld().intro()
        show { IntroRoute(vm) }
        type("Senha", GOOD_PASSWORD)
        compose.onNodeWithContentDescription("Mostrar senha").performScrollTo().performClick()
        compose.onNodeWithContentDescription("Ocultar senha").performClick()
        compose.onNodeWithContentDescription("Mostrar senha").assertExists()
    }

    @Test
    fun `(RF-IDF-SENHA-003) C06 the entry fields say to the password manager what they are`() {
        val vm = PasswordWorld().intro()
        show { IntroRoute(vm) }
        assertEquals(EmailAutofill, autofillOf("E-mail"))
        assertEquals(ContentType.Password, autofillOf("Senha"))
    }

    @Test
    fun `(RF-IDF-SENHA-003) C06 the new account takes the password that the system suggests`() {
        val vm = PasswordWorld().create()
        show { CreateAccountRoute(vm) }
        assertEquals(ContentType.NewPassword, autofillOf("Senha"))
    }

    @Test
    fun `(RF-IDF-SENHA-001) C03-C06 a new account asks for name, e-mail and password only, and waits for the terms`() {
        val opened = mutableListOf<String>()
        val vm = PasswordWorld().create()
        show { CompositionLocalProvider(LocalUriHandler provides object : UriHandler { override fun openUri(uri: String) { opened += uri } }) { CreateAccountRoute(vm) } }
        assertEquals(3, compose.onAllNodes(hasSetTextAction()).fetchSemanticsNodes().size)
        button("Criar conta").assertIsNotEnabled()
        compose.onNode(isToggleable()).performScrollTo().performClick()
        button("Criar conta").assertIsEnabled()
        val label = compose.onNode(isToggleable()).fetchSemanticsNode().config[SemanticsProperties.Text].first { "Li e aceito" in it.text }
        assertEquals(listOf("Termos de Uso", "Política de Privacidade"), label.getLinkAnnotations(0, label.length).map { label.substring(it.start, it.end) })
    }

    @Test
    fun `(RF-IDF-SENHA-005) C05 the help of the new password says whether the size is right`() {
        val vm = PasswordWorld().create()
        show { CreateAccountRoute(vm) }
        assertEquals(1, count("Uma frase fácil de lembrar funciona bem."))
        type("Senha", "minha f")
        assertEquals(1, count("De 10 a 64 caracteres · faltam 3"))
        type("Senha", "rase")
        assertEquals(1, count("De 10 a 64 caracteres · tamanho certo"))
    }

    @Test
    fun `(RF-IDF-SENHA-005) C04 a common password is told beside the field`() {
        val w = PasswordWorld().apply { answering = PasswordProblem.PasswordCommon }
        val vm = w.create()
        show { CreateAccountRoute(vm) }
        vm.setName("Ana Lima")
        vm.setEmail(ANA)
        vm.setPassword("1234567890")
        vm.setAccepted(true)
        vm.submit("pt-BR")
        compose.waitForIdle()
        assertEquals(1, count("Essa senha é muito comum. Escolha outra."))
    }

    @Test
    fun `(RF-IDF-SENHA-002) C04 the code screen says where the code went and when another one may be asked for`() {
        val w = PasswordWorld()
        val vm = w.confirm(sentSecondsAgo = 12)
        show { ConfirmEmailRoute(vm) }
        assertEquals(1, count("Enviamos um código de 6 dígitos para $ANA."))
        button("Reenviar em 0:48").assertIsNotEnabled()
        assertEquals(0, count("Enviamos um novo código."))
    }

    @Test
    fun `(RF-IDF-SENHA-006) C05 the limit of codes is told on the screen that asked for one`() {
        val w = PasswordWorld().apply { answering = PasswordProblem.TooManyAttempts }
        val vm = w.forgot()
        show { ForgotPasswordRoute(vm) }
        vm.setEmail(ANA)
        vm.submit()
        compose.waitForIdle()
        assertEquals(1, count("Muitas tentativas. Espere alguns minutos e tente de novo."))
        assertEquals(emptyList(), moves)
    }

    @Test
    fun `(RF-IDF-SENHA-004) C02 the new password screen says the same whether or not there is an account`() {
        val vm = PasswordWorld().newPassword()
        show { NewPasswordRoute(vm) }
        assertEquals(1, count("Se houver uma conta com este e-mail, enviamos um código."))
        assertNull(vm.problem.value)
        compose.onNodeWithContentDescription("Voltar").performClick()
        assertEquals(listOf("back"), moves)
    }

    @Test
    fun `(RF-IDF-SENHA-001) C04 the owner of an e-mail that was signed up by someone else is told to make a password`() {
        val vm = PasswordWorld().refusing(PasswordRefusal.WrongCredentials).confirm()
        show { ConfirmEmailRoute(vm) }
        vm.setCode("482913")
        vm.submit()
        compose.waitForIdle()
        assertEquals(listOf("reset Intro", "open PasswordForgot"), moves)
    }

    @Test
    fun `(RF-IDF-SENHA-007) C04 Trocar senha tells the wrong current password on its field`() {
        val w = PasswordWorld().apply { current = PasswordConfirmation.Wrong }
        val vm = w.changePassword()
        show { ChangePasswordRoute(vm) }
        assertEquals(1, count("Você continua conectado aqui. Saímos da sua conta nos outros aparelhos."))
        assertEquals(ContentType.Password, autofillOf("Senha atual"))
        assertEquals(ContentType.NewPassword, autofillOf("Nova senha"))
        type("Senha atual", "errada")
        type("Nova senha", GOOD_PASSWORD)
        button("Salvar").performClick()
        compose.waitForIdle()
        assertEquals(1, count("Senha atual incorreta."))
        assertEquals(emptyList(), moves)
    }

    @Test
    fun `(RF-IDF-SENHA-007) C01-C03 the profile opens Trocar senha and, back from it, says that the password changed`() {
        val w = PasswordWorld()
        val gateway = FakeAccountGateway(context = AccountContext("u-ana", "Ana Lima", null, null, CURRENT_TERMS_VERSION))
        val vm = ProfileViewModel(AccountUseCases(gateway), w.account, passwordChange = w.change)
        show { ProfileRoute(vm) }
        assertEquals(1, count("E-mail e senha"))
        button("Trocar senha").performScrollTo().performClick()
        assertEquals(listOf("open AccountPassword"), moves)
        w.change.done()
        compose.waitForIdle()
        assertEquals(1, count("Senha trocada. Saímos da sua conta nos outros aparelhos."))
        w.available.value = false
        compose.waitForIdle()
        assertEquals(0, count("Trocar senha"))
    }

    @Test
    fun `(RF-IDF-SENHA-003) C07 the entry screen opened from an invite says whose it is`() {
        val vm = PasswordWorld().intro()
        show { IntroRoute(vm, inviter = "Guilherme") }
        assertEquals(1, count("Entre para aceitar o convite de Guilherme."))
        assertEquals(0, count("Tem um convite?"))
        button("Entrar com e-mail").assertIsNotEnabled()
    }
}
