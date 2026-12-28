package com.myfamilypal.feature.account

import com.myfamilypal.core.auth.PasswordChange
import com.myfamilypal.core.auth.PasswordConfirmation
import com.myfamilypal.core.auth.PasswordLogin
import com.myfamilypal.core.auth.PasswordOutcome
import com.myfamilypal.core.auth.PasswordRefusal
import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.account.adapters.inbound.ChangePasswordViewModel
import com.myfamilypal.feature.account.adapters.inbound.ConfirmEmailViewModel
import com.myfamilypal.feature.account.adapters.inbound.CreateAccountViewModel
import com.myfamilypal.feature.account.adapters.inbound.ForgotPasswordViewModel
import com.myfamilypal.feature.account.adapters.inbound.IntroViewModel
import com.myfamilypal.feature.account.adapters.inbound.NewPasswordViewModel
import com.myfamilypal.feature.account.application.CodeFor
import com.myfamilypal.feature.account.application.PasswordFlow
import com.myfamilypal.feature.account.domain.PasswordGateway
import com.myfamilypal.feature.account.domain.PasswordProblem
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.yield

const val ANA = "ana.lima@exemplo.com"
const val GOOD_PASSWORD = "minha frase "

/** The e-mail and password screens over a scripted Cognito and a scripted service. */
class PasswordWorld(on: Boolean = true) : PasswordLogin, PasswordGateway {
    val config = AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true)
    val calls = mutableListOf<String>()
    var time = 1_000_000L
    val flow = PasswordFlow { time }

    var entering: PasswordOutcome = PasswordOutcome.Success
    var confirming: PasswordRefusal? = null
    var answering: PasswordProblem? = null
    var current = PasswordConfirmation.Confirmed

    /** Who is signed in, for "Trocar senha". */
    val account = FakeSessionProvider(Session("u-ana", null, null, email = ANA, hasPassword = true))
    val change = PasswordChange(account, this)

    /** Like the network, it answers later: a second tap finds the first one still on its way. */
    private suspend fun <T> answered(call: String, answer: () -> T): T {
        calls += call
        yield()
        return answer()
    }

    override val available = MutableStateFlow(on)
    override suspend fun signInWithPassword(email: String, password: String) = answered("enter $email $password") { entering }
    override suspend fun confirmSignUp(email: String, code: String) = answered("confirm $email $code") { confirming }
    override suspend fun confirmPassword(password: String) = answered("check $password") { current }
    override suspend fun signUp(name: String, email: String, password: String, locale: String) = answered("signUp $name $email $password $locale") { answering }
    override suspend fun resendSignUpCode(email: String) = answered("resend $email") { answering }
    override suspend fun requestPasswordCode(email: String) = answered("request $email") { answering }
    override suspend fun confirmPasswordReset(email: String, code: String, password: String) = answered("reset $email $code $password") { answering }
    override suspend fun changePassword(current: String, new: String) = answered("change $current $new") { answering }

    fun refusing(reason: PasswordRefusal) = apply { entering = PasswordOutcome.Refused(reason) }

    fun intro() = IntroViewModel(FakeSessionProvider(session = null, token = null), config, this, this, flow)
    fun create() = CreateAccountViewModel(this, this, flow, config)
    fun changePassword() = ChangePasswordViewModel(account, this, this, change)
    private val nobody = FakeSessionProvider(session = null, token = null)
    fun forgot(session: FakeSessionProvider = nobody) = ForgotPasswordViewModel(this, this, flow, session)

    /** The session of the account that has just entered with its password. */
    val entered = FakeSessionProvider(Session("u-ana", null, null))

    /** After "Criar conta", or after the sign-in of who had not confirmed (`terms = false`). */
    fun confirm(terms: Boolean = true, sentSecondsAgo: Int = 12, resent: Boolean = false): ConfirmEmailViewModel {
        flow.update { it.copy(name = "Ana Lima", email = ANA, password = GOOD_PASSWORD, termsAccepted = terms, codeFor = CodeFor.SignUp, codeSentAt = time - sentSecondsAgo * 1000L, codeResent = resent) }
        return ConfirmEmailViewModel(this, this, flow, entered)
    }

    fun newPassword(sentSecondsAgo: Int = 12, session: FakeSessionProvider = nobody): NewPasswordViewModel {
        flow.update { it.copy(email = ANA, codeFor = CodeFor.Reset, codeSentAt = time - sentSecondsAgo * 1000L) }
        return NewPasswordViewModel(this, this, flow, session)
    }
}
