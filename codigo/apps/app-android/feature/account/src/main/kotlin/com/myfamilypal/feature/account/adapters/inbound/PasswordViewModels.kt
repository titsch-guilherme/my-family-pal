package com.myfamilypal.feature.account.adapters.inbound

import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.auth.PasswordChange
import com.myfamilypal.core.auth.PasswordConfirmation
import com.myfamilypal.core.auth.PasswordLogin
import com.myfamilypal.core.auth.PasswordOutcome
import com.myfamilypal.core.auth.PasswordRefusal
import com.myfamilypal.core.auth.SessionProvider
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.LegalPage
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.account.application.CodeFor
import com.myfamilypal.feature.account.application.PasswordFlow
import com.myfamilypal.feature.account.application.PasswordNotice
import com.myfamilypal.feature.account.domain.PasswordGateway
import com.myfamilypal.feature.account.domain.PasswordProblem
import com.myfamilypal.feature.account.domain.PasswordRules
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/** What the e-mail and password screens share: one request at a time, and what it answered. */
abstract class PasswordScreenViewModel(
    protected val passwords: PasswordLogin,
    val flow: PasswordFlow,
    /** Opened over the own profile, by who has to confirm "Excluir conta" and forgot the password (RF-IDF-AUTH-010 C05). */
    protected val signedIn: Boolean = false,
) : AccountBaseViewModel() {
    protected val busyState = MutableStateFlow(false)
    val busy: StateFlow<Boolean> = busyState.asStateFlow()
    protected val problemState = MutableStateFlow<PasswordProblem?>(null)
    val problem: StateFlow<PasswordProblem?> = problemState.asStateFlow()

    init {
        // Opened again by the system with the toggle off (RF-IDF-SENHA-009 C01).
        if (!passwords.available.value && !signedIn) go(MfpRoute.Intro, reset = true)
    }

    private val _finished = MutableStateFlow(signedIn && !passwords.available.value)
    /** Nothing more to do here: back to the profile it was opened from. */
    val finished: StateFlow<Boolean> = _finished.asStateFlow()

    protected fun backToProfile() {
        flow.clear()
        _finished.value = true
    }

    /** Runs `request`, unless another one is on its way or `refusal` says that the form is not ready. */
    protected fun send(refusal: PasswordProblem? = null, request: suspend () -> PasswordProblem?) {
        if (busyState.value) return
        problemState.value = refusal
        if (refusal != null) return
        busyState.value = true
        viewModelScope.launch {
            problemState.value = request()
            busyState.value = false
        }
    }

    protected fun enter(session: SessionProvider) {
        flow.signedIn(session.session.value?.userId)
        go(MfpRoute.AccountStart, reset = true)
    }

    open fun setEmail(value: String) {
        flow.update { it.copy(email = value) }
        if (problemState.value == PasswordProblem.EmailInvalid) problemState.value = null
    }
}

/** "Criar conta" (RF-IDF-SENHA-001). */
@HiltViewModel
class CreateAccountViewModel @Inject constructor(
    passwords: PasswordLogin,
    private val gateway: PasswordGateway,
    flow: PasswordFlow,
    config: AppConfig,
) : PasswordScreenViewModel(passwords, flow) {
    enum class EmailError { Missing, Invalid }

    /** `missingName` and `emailError`: only after "Criar conta" was tapped, all the errors at once. */
    data class Form(val password: String = "", val accepted: Boolean = false, val missingName: Boolean = false, val emailError: EmailError? = null) {
        override fun toString() = "Form(accepted=$accepted)"
    }

    private val _form = MutableStateFlow(Form())
    val form: StateFlow<Form> = _form.asStateFlow()
    val termsUrl: String = config.legalUrl(LegalPage.Terms)
    val policyUrl: String = config.legalUrl(LegalPage.Privacy)

    fun setName(value: String) {
        flow.update { it.copy(name = value) }
        _form.value = _form.value.copy(missingName = false)
    }

    override fun setEmail(value: String) {
        super.setEmail(value)
        _form.value = _form.value.copy(emailError = null)
    }

    fun setPassword(value: String) {
        _form.value = _form.value.copy(password = value)
        problemState.value = null
    }

    fun setAccepted(value: Boolean) {
        _form.value = _form.value.copy(accepted = value)
    }

    /** `locale`: the language of the e-mail with the code. */
    fun submit(locale: String) {
        val typed = _form.value
        val account = flow.state.value
        if (!typed.accepted || busyState.value) return
        val checked = typed.copy(
            missingName = account.name.isBlank(),
            emailError = if (account.email.isBlank()) EmailError.Missing else EmailError.Invalid.takeUnless { PasswordRules.isEmail(account.email) },
        )
        _form.value = checked
        val badPassword = PasswordRules.refusal(typed.password, account.email)
        if (checked.missingName || checked.emailError != null) {
            problemState.value = badPassword
            return
        }
        send(badPassword) {
            gateway.signUp(account.name, account.email, typed.password, locale).also { refused ->
                if (refused == PasswordProblem.EmailInvalid) _form.value = _form.value.copy(emailError = EmailError.Invalid)
                if (refused == null) {
                    flow.update {
                        it.copy(email = account.email.trim(), password = typed.password, termsAccepted = true, codeFor = CodeFor.SignUp, codeSentAt = flow.now(), codeResent = false, notice = null)
                    }
                    push(MfpRoute.PasswordConfirmEmail)
                }
            }
        }
    }
}

/** A screen that asks for the code sent by e-mail, and for another one after the wait (RN-IDF-SENHA-006). */
abstract class CodeViewModel(passwords: PasswordLogin, flow: PasswordFlow, signedIn: Boolean = false) : PasswordScreenViewModel(passwords, flow, signedIn) {
    private val _code = MutableStateFlow("")
    val code: StateFlow<String> = _code.asStateFlow()
    private val _resending = MutableStateFlow(false)
    val resending: StateFlow<Boolean> = _resending.asStateFlow()
    private val _resendRefused = MutableStateFlow(false)
    /** The banner is about the code asked for again, not about the form. */
    val resendRefused: StateFlow<Boolean> = _resendRefused.asStateFlow()

    fun setCode(typed: String) {
        _code.value = PasswordRules.codeOf(typed)
        problemState.value = null
    }

    protected fun submitCode(refusal: PasswordProblem? = null, request: suspend (String) -> PasswordProblem?) {
        _resendRefused.value = false
        val typed = _code.value
        send(if (PasswordRules.isCode(typed)) refusal else PasswordProblem.CodeMismatch) { request(typed) }
    }

    protected abstract suspend fun askForCode(email: String): PasswordProblem?

    fun resend() {
        val sent = flow.state.value
        if (_resending.value || busyState.value || PasswordRules.resendWait(sent.codeSentAt, flow.now()) > 0) return
        _resending.value = true
        viewModelScope.launch {
            problemState.value = null
            val refused = askForCode(sent.email)
            _resendRefused.value = refused != null
            problemState.value = refused
            if (refused == null) flow.update { it.copy(codeSentAt = flow.now(), codeResent = true) }
            _resending.value = false
        }
    }
}

/** "Confirme seu e-mail" (RF-IDF-SENHA-002): confirms and signs in, without asking for the password again. */
@HiltViewModel
class ConfirmEmailViewModel @Inject constructor(
    passwords: PasswordLogin,
    private val gateway: PasswordGateway,
    flow: PasswordFlow,
    private val session: SessionProvider,
) : CodeViewModel(passwords, flow) {
    /** The code works once: after it, trying again only signs in. */
    private var confirmed = false

    init {
        // Opened again by the system: what was typed is gone, and the entry screen asks for a new code when needed.
        if (flow.state.value.codeFor != CodeFor.SignUp) go(MfpRoute.Intro, reset = true)
    }

    override suspend fun askForCode(email: String) = gateway.resendSignUpCode(email)

    fun submit() = submitCode { code ->
        val account = flow.state.value
        val refused = if (confirmed) null else passwords.confirmSignUp(account.email, code)
        if (refused != null) return@submitCode refused.toProblem()
        confirmed = true
        when (val entered = passwords.signInWithPassword(account.email, account.password)) {
            PasswordOutcome.Success -> null.also { enter(session) }
            // The shell shows the blocked screen in place of the app (RF-IDF-AUTH-012).
            PasswordOutcome.Blocked -> null
            is PasswordOutcome.Refused -> if (entered.reason == PasswordRefusal.WrongCredentials) {
                // The account was someone else's sign-up with this e-mail: its owner makes a password (RN-IDF-SENHA-005).
                flow.update { it.copy(password = "", termsAccepted = false, notice = PasswordNotice.ConfirmedNoMatch) }
                push(MfpRoute.PasswordForgot, over = MfpRoute.Intro)
                null
            } else {
                entered.reason.toProblem()
            }
        }
    }
}

/** "Esqueci minha senha" (RF-IDF-SENHA-004): the answer is the same whether or not there is an account. */
@HiltViewModel
class ForgotPasswordViewModel @Inject constructor(
    passwords: PasswordLogin,
    private val gateway: PasswordGateway,
    flow: PasswordFlow,
    session: SessionProvider,
) : PasswordScreenViewModel(passwords, flow, signedIn = session.session.value != null) {
    init {
        val own = session.session.value?.email
        if (own != null && flow.state.value.codeFor == null) flow.update { PasswordFlow.State(email = own) }
    }

    /** Nothing typed over the profile is left for the entry screen. */
    override fun onCleared() {
        if (signedIn) flow.clear()
    }

    fun submit() {
        val email = flow.state.value.email
        send(PasswordProblem.EmailInvalid.takeUnless { PasswordRules.isEmail(email) }) {
            gateway.requestPasswordCode(email).also { refused ->
                if (refused == null) {
                    flow.update {
                        it.copy(email = email.trim(), password = "", termsAccepted = false, codeFor = CodeFor.Reset, codeSentAt = flow.now(), codeResent = false, notice = null)
                    }
                    push(MfpRoute.PasswordNew)
                }
            }
        }
    }
}

/** "Criar nova senha" (RF-IDF-SENHA-004): the code and the new password together, and then the app signs in with it. */
@HiltViewModel
class NewPasswordViewModel @Inject constructor(
    passwords: PasswordLogin,
    private val gateway: PasswordGateway,
    flow: PasswordFlow,
    private val session: SessionProvider,
) : CodeViewModel(passwords, flow, signedIn = session.session.value != null) {
    private val _password = MutableStateFlow("")
    val password: StateFlow<String> = _password.asStateFlow()

    init {
        if (flow.state.value.codeFor != CodeFor.Reset) go(MfpRoute.PasswordForgot)
    }

    override suspend fun askForCode(email: String) = gateway.requestPasswordCode(email)

    fun setPassword(value: String) {
        _password.value = value
        problemState.value = null
    }

    fun submit() {
        val email = flow.state.value.email
        val typed = _password.value
        submitCode(PasswordRules.refusal(typed, email)) { code ->
            val refused = gateway.confirmPasswordReset(email, code, typed)
            if (refused == null && signedIn) {
                // Only the same account: the e-mail of another one never switches the session under the open profile. The
                // password is already the new one, so if this fails the profile just asks for it again.
                passwords.confirmPassword(typed)
                backToProfile()
            } else if (refused == null) {
                when (passwords.signInWithPassword(email, typed)) {
                    PasswordOutcome.Success -> enter(session)
                    PasswordOutcome.Blocked -> Unit
                    is PasswordOutcome.Refused -> {
                        // The password is already the new one: the entry screen says so and asks for it.
                        flow.update { it.copy(codeFor = null, notice = PasswordNotice.PasswordCreated) }
                        go(MfpRoute.Intro, reset = true)
                    }
                }
            }
            refused
        }
    }
}

/** "Trocar senha" (RF-IDF-SENHA-007). */
@HiltViewModel
class ChangePasswordViewModel @Inject constructor(
    private val session: SessionProvider,
    private val passwords: PasswordLogin,
    private val gateway: PasswordGateway,
    private val change: PasswordChange,
) : AccountBaseViewModel() {
    data class Form(val current: String = "", val password: String = "") {
        override fun toString() = "Form"
    }

    private val _form = MutableStateFlow(Form())
    val form: StateFlow<Form> = _form.asStateFlow()
    private val _busy = MutableStateFlow(false)
    val busy: StateFlow<Boolean> = _busy.asStateFlow()
    private val _problem = MutableStateFlow<PasswordProblem?>(null)
    val problem: StateFlow<PasswordProblem?> = _problem.asStateFlow()

    /** Nothing more to do here: the password changed, or this account has none to change. */
    private val _finished = MutableStateFlow(!change.hasPassword || !change.signInOn.value)
    val finished: StateFlow<Boolean> = _finished.asStateFlow()

    fun setCurrent(value: String) = edit { it.copy(current = value) }

    fun setPassword(value: String) = edit { it.copy(password = value) }

    private fun edit(change: (Form) -> Form) {
        _form.value = change(_form.value)
        _problem.value = null
    }

    fun submit() {
        if (_busy.value || _finished.value) return
        val (current, new) = _form.value
        val email = session.session.value?.email.orEmpty()
        _problem.value = if (current.isEmpty()) PasswordProblem.CurrentWrong else PasswordRules.refusal(new, email)
        if (_problem.value != null) return
        _busy.value = true
        viewModelScope.launch {
            val refused = refusalOf(current) ?: gateway.changePassword(current, new)
            _problem.value = refused
            if (refused == null) {
                // Every session ended, this one too. The password is already the new one: if this sign-in fails, the app
                // asks for it when the token expires.
                passwords.signInWithPassword(email, new)
                change.done()
                _finished.value = true
            }
            _busy.value = false
        }
    }

    /**
     * Checks the current password, and gives a token that Cognito lets change it: the one of a Google sign-in, for an
     * account linked to it, does not have that permission.
     */
    private suspend fun refusalOf(current: String): PasswordProblem? = when (passwords.confirmPassword(current)) {
        PasswordConfirmation.Confirmed -> null
        PasswordConfirmation.Wrong -> PasswordProblem.CurrentWrong
        PasswordConfirmation.TooManyAttempts -> PasswordProblem.TooManyAttempts
        PasswordConfirmation.Refused, PasswordConfirmation.Failed -> PasswordProblem.Failed
    }
}

/** What Cognito refused, as a code screen tells it: anything it cannot explain is a failure to sign in. */
private fun PasswordRefusal.toProblem(): PasswordProblem = when (this) {
    PasswordRefusal.CodeMismatch -> PasswordProblem.CodeMismatch
    PasswordRefusal.CodeExpired -> PasswordProblem.CodeExpired
    PasswordRefusal.TooManyAttempts -> PasswordProblem.TooManyAttempts
    else -> PasswordProblem.Failed
}
