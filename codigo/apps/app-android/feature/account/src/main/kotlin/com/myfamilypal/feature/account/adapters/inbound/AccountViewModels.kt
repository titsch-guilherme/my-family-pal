package com.myfamilypal.feature.account.adapters.inbound

import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.LegalPage
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.auth.PasswordConfirmation
import com.myfamilypal.core.auth.PasswordPrompt
import com.myfamilypal.core.auth.Reauthentication
import com.myfamilypal.core.auth.SessionProvider
import com.myfamilypal.core.auth.NoTestSignIn
import com.myfamilypal.core.auth.SignInOutcome
import com.myfamilypal.core.auth.TestSignIn
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.NewAccount
import com.myfamilypal.core.common.code
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.StoredFamily
import com.myfamilypal.feature.account.application.AccountUseCases
import com.myfamilypal.feature.account.domain.AccountContext
import com.myfamilypal.feature.account.domain.AccountRules
import com.myfamilypal.feature.account.domain.StartDestination
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import javax.inject.Inject

/** Navigation requested by the ViewModel: replaces the current screen, or starts the stack over with `reset`. */
data class AccountNav(val route: MfpRoute, val reset: Boolean = false)

abstract class AccountBaseViewModel : ViewModel() {
    private val navs = Channel<AccountNav>(Channel.BUFFERED)
    val navigation = navs.receiveAsFlow()
    protected fun go(route: MfpRoute, reset: Boolean = false) {
        navs.trySend(AccountNav(route, reset))
    }
}

/** Intro and login (RF-IDF-AUTH-002/-003/-007/-009). Cancelling comes back here without an error message. */
@HiltViewModel
class IntroViewModel @Inject constructor(
    private val session: SessionProvider,
    config: AppConfig,
    private val testSignIn: TestSignIn,
) : AccountBaseViewModel() {
    constructor(session: SessionProvider, config: AppConfig) : this(session, config, NoTestSignIn)

    /** Links of the legal note: public pages of the same environment (RF-LND-LEGAL-002). */
    val termsUrl: String = config.legalUrl(LegalPage.Terms)
    val policyUrl: String = config.legalUrl(LegalPage.Privacy)

    private val _busy = MutableStateFlow(false)
    val busy: StateFlow<Boolean> = _busy.asStateFlow()
    private val _outcome = MutableStateFlow<SignInOutcome?>(null)
    /** Last result with a notice (Failed or Restricted); `null` without a notice. */
    val outcome: StateFlow<SignInOutcome?> = _outcome.asStateFlow()

    fun signIn() {
        if (_busy.value) return
        viewModelScope.launch {
            _busy.value = true
            _outcome.value = null
            _testFailed.value = false
            val result = session.signIn()
            _busy.value = false
            when (result) {
                SignInOutcome.Success -> go(MfpRoute.AccountStart, reset = true)
                // Blocked: the shell shows the blocked screen in place of the app (RF-IDF-AUTH-012).
                SignInOutcome.Cancelled, SignInOutcome.Blocked -> Unit
                SignInOutcome.Failed, SignInOutcome.Restricted -> _outcome.value = result
                // Only a reauthentication is refused; here it would be one more failure.
                SignInOutcome.Refused -> _outcome.value = SignInOutcome.Failed
            }
        }
    }

    /** E-mail and password form of E2E test accounts (RF-IDF-TESTE-002): only in the dev build with the toggle on. */
    val testSignInAvailable: StateFlow<Boolean> = testSignIn.available
    private val _testBusy = MutableStateFlow(false)
    val testBusy: StateFlow<Boolean> = _testBusy.asStateFlow()
    private val _testFailed = MutableStateFlow(false)
    /** One notice for every refusal, without saying which part was wrong (RN-IDF-TESTE-007). */
    val testFailed: StateFlow<Boolean> = _testFailed.asStateFlow()

    fun signInWithPassword(email: String, password: String) {
        if (_busy.value || _testBusy.value || email.isBlank() || password.isEmpty()) return
        viewModelScope.launch {
            _testBusy.value = true
            _outcome.value = null
            _testFailed.value = false
            val result = testSignIn.signIn(email.trim(), password)
            _testBusy.value = false
            when (result) {
                SignInOutcome.Success -> go(MfpRoute.AccountStart, reset = true)
                SignInOutcome.Blocked -> Unit
                else -> _testFailed.value = true
            }
        }
    }
}

/** "Sua conta está bloqueada" (RF-IDF-AUTH-012): leaving it goes back to the intro, to sign in with another account. */
@HiltViewModel
class BlockedAccountViewModel @Inject constructor(private val session: SessionProvider) : AccountBaseViewModel() {
    fun backToSignIn() {
        viewModelScope.launch {
            session.signOut()
            go(MfpRoute.Intro, reset = true)
        }
    }
}

/** Destination after login (RF-IDF-AUTH-005): terms, create family or home. */
@HiltViewModel
class AccountStartViewModel @Inject constructor(
    private val useCases: AccountUseCases,
    private val stored: StoredFamily = StoredFamily.None,
) : AccountBaseViewModel() {
    private val _failed = MutableStateFlow(false)
    val failed: StateFlow<Boolean> = _failed.asStateFlow()

    init {
        retry()
    }

    fun retry() {
        _failed.value = false
        viewModelScope.launch {
            when (val r = useCases.start()) {
                // FL-IDF-AUTH-02 E2: without a connection the app opens with what is stored (DIV-2210).
                is MfpResult.Failure -> if (r.error is MfpError.Network && stored.exists()) go(MfpRoute.Home, reset = true) else _failed.value = true
                is MfpResult.Success -> {
                    when (r.value) {
                        // Opening offline would skip the new terms (RF-IDF-AUTH-011 C03).
                        StartDestination.Terms -> stored.remember(mayOpen = false)
                        StartDestination.CreateFamily -> stored.forget()
                        StartDestination.Home -> stored.remember(mayOpen = true)
                    }
                    go(
                        when (r.value) {
                            StartDestination.Terms -> MfpRoute.AccountTerms
                            StartDestination.CreateFamily -> MfpRoute.FamilyCreate
                            StartDestination.Home -> MfpRoute.Home
                        },
                        reset = true,
                    )
                }
            }
        }
    }
}

/**
 * Terms of Use and Privacy Policy on first access (RF-IDF-AUTH-011). An account that accepted an older version sees
 * "Os termos mudaram" (Termos `novaVersao`, C03) and, refusing, goes back to the intro: its account stays.
 */
@HiltViewModel
class TermsViewModel @Inject constructor(
    private val useCases: AccountUseCases,
    private val session: SessionProvider,
    config: AppConfig,
) : AccountBaseViewModel() {
    /** "Termos de Uso" and "Política de Privacidade" links: public pages of the same environment (RF-LND-LEGAL-002). */
    val termsUrl: String = config.legalUrl(LegalPage.Terms)
    val policyUrl: String = config.legalUrl(LegalPage.Privacy)

    /** First name from the Google ID token ("Olá, Guilherme"); empty if the provider did not send the name. */
    val firstName: String = AccountRules.firstName(session.session.value?.displayName.orEmpty())

    private val _busy = MutableStateFlow(false)
    val busy: StateFlow<Boolean> = _busy.asStateFlow()
    private val _error = MutableStateFlow(false)
    val error: StateFlow<Boolean> = _error.asStateFlow()
    private val _refused = MutableStateFlow(false)
    val refused: StateFlow<Boolean> = _refused.asStateFlow()

    /**
     * Whether this is a new version for who already has an account; `null` until the account is read. Asking for the first
     * acceptance of who already has an account, even for a moment, would say that it does not exist.
     */
    private val _newVersion = MutableStateFlow<Boolean?>(null)
    val newVersion: StateFlow<Boolean?> = _newVersion.asStateFlow()

    init {
        viewModelScope.launch {
            val context = (useCases.gateway.getMyContext() as? MfpResult.Success)?.value
            _newVersion.value = context != null && AccountRules.needsNewAcceptance(context)
        }
    }

    fun accept() {
        if (_busy.value) return
        viewModelScope.launch {
            _busy.value = true
            _error.value = false
            NewAccount.userId = session.session.value?.userId
            val r = useCases.acceptTerms()
            _busy.value = false
            when {
                r !is MfpResult.Success -> _error.value = true
                r.value == StartDestination.Home -> go(MfpRoute.Home, reset = true)
                else -> go(MfpRoute.FamilyCreate, reset = true)
            }
        }
    }

    /** Refusing does not create an account ("Conta não criada"); a new version refused signs out, and the account stays. */
    fun refuse() {
        if (_newVersion.value == true) backToStart() else _refused.value = true
    }

    fun backToStart() {
        viewModelScope.launch {
            session.signOut()
            go(MfpRoute.Intro, reset = true)
        }
    }
}

/** Account profile (RF-IDF-AUTH-008 and -010). With a family, the profile is the member one (family module). */
@HiltViewModel
class ProfileViewModel @Inject constructor(
    private val useCases: AccountUseCases,
    private val session: SessionProvider,
    private val stored: StoredFamily = StoredFamily.None,
    private val reauthentication: Reauthentication = Reauthentication(session),
) : AccountBaseViewModel() {
    /** E-mail of the Google account (ID token), shown on the profile without family. */
    val email: String? get() = session.session.value?.email
    val hasPassword: Boolean get() = session.session.value?.hasPassword == true

    sealed interface State {
        data object Loading : State
        data object Failed : State
        data class Ready(val context: AccountContext) : State
    }

    private val _state = MutableStateFlow<State>(State.Loading)
    val state: StateFlow<State> = _state.asStateFlow()
    private val _busy = MutableStateFlow(false)
    val busy: StateFlow<Boolean> = _busy.asStateFlow()
    private val _error = MutableStateFlow(false)
    val error: StateFlow<Boolean> = _error.asStateFlow()
    private val _needsReauth = MutableStateFlow(false)
    val needsReauth: StateFlow<Boolean> = _needsReauth.asStateFlow()
    private val _refused = MutableStateFlow(false)
    /** The reauthentication did not confirm who the person is: nothing was deleted (RF-IDF-AUTH-010 C08). */
    val refused: StateFlow<Boolean> = _refused.asStateFlow()
    private val _passwordPrompt = MutableStateFlow<PasswordPrompt?>(null)
    /** The current password being asked before the account is deleted (RF-IDF-AUTH-010 C05); `null` when it is not. */
    val passwordPrompt: StateFlow<PasswordPrompt?> = _passwordPrompt.asStateFlow()
    val forgotPasswordUrl: String get() = reauthentication.forgotPasswordUrl

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            when (val r = useCases.gateway.getMyContext()) {
                is MfpResult.Failure -> {
                    // RF-APP-DADOS-003: without a connection, the stored profile opens with the time of its data (DIV-2166).
                    val memberId = if (r.error is MfpError.Network) stored.ownProfileId() else null
                    if (memberId != null) go(MfpRoute.FamilyMember(memberId), reset = false) else _state.value = State.Failed
                }
                is MfpResult.Success -> {
                    val context = r.value
                    if (context?.memberId == null) stored.forget()
                    else stored.remember(mayOpen = AccountRules.startDestination(context) == StartDestination.Home)
                    when {
                        context == null -> go(MfpRoute.AccountTerms, reset = true)
                        context.memberId != null -> go(MfpRoute.FamilyMember(context.memberId), reset = false)
                        else -> _state.value = State.Ready(context)
                    }
                }
            }
        }
    }

    fun signOut() {
        viewModelScope.launch {
            session.signOut()
            go(MfpRoute.Intro, reset = true)
        }
    }

    fun deleteAccount() {
        if (_busy.value) return
        viewModelScope.launch {
            _busy.value = true
            _error.value = false
            _refused.value = false
            val r = useCases.deleteAccount()
            _busy.value = false
            when {
                r is MfpResult.Success -> signOut()
                (r as MfpResult.Failure).error.code == REAUTH -> reauthentication.passwordPrompt().let { if (it != null) _passwordPrompt.value = it else _needsReauth.value = true }
                else -> _error.value = true
            }
        }
    }

    fun reauthenticate() {
        _needsReauth.value = false
        viewModelScope.launch {
            // FL-IDF-AUTH-05 E1: refused, or with another account (DIV-2140), is not the same as without a connection.
            when (reauthentication.withGoogle()) {
                SignInOutcome.Refused -> _refused.value = true
                SignInOutcome.Failed -> _error.value = true
                else -> Unit
            }
        }
    }

    /** The right password deletes the account at once, without repeating the steps (RF-IDF-AUTH-010 C05). */
    fun deleteWithPassword(password: String) {
        val prompt = _passwordPrompt.value ?: return
        if (prompt.busy) return
        _passwordPrompt.value = prompt.copy(problem = null, busy = true)
        viewModelScope.launch {
            when (val answer = reauthentication.confirm(password)) {
                PasswordConfirmation.Wrong, PasswordConfirmation.TooManyAttempts -> _passwordPrompt.value = prompt.copy(problem = answer)
                PasswordConfirmation.Confirmed -> {
                    val deleted = useCases.deleteAccount() is MfpResult.Success
                    _passwordPrompt.value = null
                    if (deleted) signOut() else _error.value = true
                }
                else -> {
                    _passwordPrompt.value = null
                    if (answer == PasswordConfirmation.Refused) _refused.value = true else _error.value = true
                }
            }
        }
    }

    /** What was said about the last password is gone once it is edited. */
    fun editPassword() {
        _passwordPrompt.update { it?.copy(problem = null) }
    }

    fun dismissPassword() {
        _passwordPrompt.value = null
    }

    /** RF-IDF-AUTH-010 C07: an account with both chooses Google instead. */
    fun confirmWithGoogle() {
        _passwordPrompt.value = null
        _needsReauth.value = true
    }

    fun dismissReauth() {
        _needsReauth.value = false
    }

    companion object {
        const val REAUTH = "reauthentication-required"
    }
}
