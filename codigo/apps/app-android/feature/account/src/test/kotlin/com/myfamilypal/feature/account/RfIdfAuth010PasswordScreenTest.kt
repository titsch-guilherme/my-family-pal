package com.myfamilypal.feature.account

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isDialog
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextInput
import com.myfamilypal.core.auth.PasswordConfirmation
import com.myfamilypal.core.auth.PasswordLogin
import com.myfamilypal.core.auth.Reauthentication
import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.auth.SignInOutcome
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.account.adapters.inbound.ProfileRoute
import com.myfamilypal.feature.account.adapters.inbound.ProfileViewModel
import com.myfamilypal.feature.account.application.AccountUseCases
import com.myfamilypal.feature.account.domain.AccountContext
import com.myfamilypal.feature.account.fake.FakeAccountGateway
import kotlinx.coroutines.flow.MutableStateFlow
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.test.assertEquals
import kotlin.test.assertNull

/** What the person sees and taps in "Confirme que é você" (RF-IDF-AUTH-010 C05 to C08), rendered on the JVM in pt-BR and compact size. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class RfIdfAuth010PasswordScreenTest {
    @get:Rule val compose = createComposeRule()

    private val opened = mutableListOf<MfpRoute>()
    private val navigation = object : MfpNavigator {
        override fun navigate(route: MfpRoute) {
            opened += route
        }
        override fun back() = Unit
    }

    private val noFamily = AccountContext("u-1", "Marina Costa", null, null)
    private val gateway = FakeAccountGateway(noFamily, recentSignIn = false)
    private var answer = PasswordConfirmation.Confirmed

    /** Opens the profile and goes through the reinforced confirmation, more than 5 minutes after the sign-in. */
    private fun askToDelete(hasPassword: Boolean = true, hasGoogle: Boolean = false): FakeSessionProvider {
        val session = FakeSessionProvider(Session("u-1", null, null, email = "marina@example.test", hasPassword = hasPassword, hasGoogle = hasGoogle))
        val passwords = object : PasswordLogin {
            override val available = MutableStateFlow(true)
            override suspend fun confirmPassword(password: String): PasswordConfirmation {
                if (answer == PasswordConfirmation.Confirmed) gateway.recentSignIn = true
                return answer
            }
        }
        val vm = ProfileViewModel(AccountUseCases(gateway), session, reauthentication = Reauthentication(session, passwords))
        compose.setContent { CompositionLocalProvider(LocalMfpNavigator provides navigation) { MfpTheme { ProfileRoute(vm) } } }
        compose.onNodeWithText("Excluir conta").performScrollTo().performClick()
        inDialog("Excluir minha conta").performClick()
        compose.onNodeWithText("Confirme que é você").assertExists()
        return session
    }

    private fun inDialog(text: String) = compose.onNode(hasText(text) and hasAnyAncestor(isDialog()))

    private fun confirmWith(password: String) {
        compose.onNodeWithContentDescription("Senha atual").performTextInput(password)
        inDialog("Excluir minha conta").performClick()
        compose.waitForIdle()
    }

    @Test
    fun `(RF-IDF-AUTH-010) C05 the current password deletes the account without repeating the steps`() {
        val session = askToDelete()
        compose.onNodeWithText("Para excluir a conta, digite a sua senha atual.").assertExists()
        compose.onNodeWithText("Confirmar com o Google").assertDoesNotExist()
        inDialog("Excluir minha conta").assertIsNotEnabled()
        confirmWith("a-certa")
        assertNull(gateway.context)
        assertEquals(1, session.signOuts)
    }

    @Test
    fun `(RF-IDF-AUTH-010) C06 a wrong password is said below the field and too many attempts in the notice`() {
        answer = PasswordConfirmation.Wrong
        val session = askToDelete()
        confirmWith("errada")
        compose.onNodeWithText("Senha atual incorreta.").assertExists()
        answer = PasswordConfirmation.TooManyAttempts
        confirmWith("-de-novo")
        compose.onNodeWithText("Senha atual incorreta.").assertDoesNotExist()
        compose.onNodeWithText("Muitas tentativas. Espere alguns minutos e tente de novo.").assertExists()
        inDialog("Excluir minha conta").assertIsEnabled()
        assertEquals(noFamily, gateway.context)
        assertEquals(0, session.signOuts)
    }

    @Test
    fun `(RF-IDF-AUTH-010) C05 Esqueci minha senha opens its screen and asks for the password again later`() {
        askToDelete()
        compose.onNodeWithText("Esqueci minha senha").performClick()
        compose.waitForIdle()
        assertEquals(listOf<MfpRoute>(MfpRoute.PasswordForgot), opened)
        compose.onNodeWithText("Confirme que é você").assertDoesNotExist()
        assertEquals(noFamily, gateway.context)
    }

    @Test
    fun `(RF-IDF-AUTH-010) C07 an account with both chooses Google in the same dialog`() {
        askToDelete(hasGoogle = true)
        compose.onNodeWithText("Confirmar com o Google").performClick()
        compose.onNodeWithContentDescription("Senha atual").assertDoesNotExist()
        inDialog("Entrar de novo").assertExists()
    }

    @Test
    fun `(RF-IDF-AUTH-010) C08 another Google account deletes nothing and the profile says why`() {
        val session = askToDelete(hasPassword = false)
        compose.onNodeWithContentDescription("Senha atual").assertDoesNotExist()
        session.nextSignIn = SignInOutcome.Refused
        inDialog("Entrar de novo").performClick()
        compose.waitForIdle()
        compose.onNodeWithText("Não deu para confirmar que é você, e a conta não foi excluída. Use a mesma conta deste perfil.").assertExists()
        assertEquals(noFamily, gateway.context)
        assertEquals(0, session.signOuts)
    }
}
