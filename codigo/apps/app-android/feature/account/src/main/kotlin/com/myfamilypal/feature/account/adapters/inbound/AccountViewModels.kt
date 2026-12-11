package com.myfamilypal.feature.account.adapters.inbound

import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.LegalPage
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.auth.SessionProvider
import com.myfamilypal.core.auth.SignInOutcome
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.code
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.account.application.AccountUseCases
import com.myfamilypal.feature.account.domain.AccountContext
import com.myfamilypal.feature.account.domain.StartDestination
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/** Navegação pedida pelo ViewModel: troca a tela atual, ou recomeça a pilha com `reset`. */
data class AccountNav(val route: MfpRoute, val reset: Boolean = false)

abstract class AccountBaseViewModel : ViewModel() {
    private val navs = Channel<AccountNav>(Channel.BUFFERED)
    val navigation = navs.receiveAsFlow()
    protected fun go(route: MfpRoute, reset: Boolean = false) {
        navs.trySend(AccountNav(route, reset))
    }
}

/** Introdução e login (RF-IDF-AUTH-002/-003/-007/-009). Cancelar volta para cá sem mensagem de erro. */
@HiltViewModel
class IntroViewModel @Inject constructor(private val session: SessionProvider, config: AppConfig) : AccountBaseViewModel() {
    /** Links da nota legal: páginas públicas do mesmo ambiente (RF-LND-LEGAL-002). */
    val termsUrl: String = config.legalUrl(LegalPage.Terms)
    val policyUrl: String = config.legalUrl(LegalPage.Privacy)

    private val _busy = MutableStateFlow(false)
    val busy: StateFlow<Boolean> = _busy.asStateFlow()
    private val _outcome = MutableStateFlow<SignInOutcome?>(null)
    /** Último resultado com aviso (Failed ou Restricted); `null` sem aviso. */
    val outcome: StateFlow<SignInOutcome?> = _outcome.asStateFlow()

    fun signIn() {
        if (_busy.value) return
        viewModelScope.launch {
            _busy.value = true
            _outcome.value = null
            val result = session.signIn()
            _busy.value = false
            when (result) {
                SignInOutcome.Success -> go(MfpRoute.AccountStart, reset = true)
                SignInOutcome.Cancelled -> Unit
                SignInOutcome.Failed, SignInOutcome.Restricted -> _outcome.value = result
            }
        }
    }
}

/** Destino depois do login (RF-IDF-AUTH-005): termos, criar família ou início. */
@HiltViewModel
class AccountStartViewModel @Inject constructor(private val useCases: AccountUseCases) : AccountBaseViewModel() {
    private val _failed = MutableStateFlow(false)
    val failed: StateFlow<Boolean> = _failed.asStateFlow()

    init {
        retry()
    }

    fun retry() {
        _failed.value = false
        viewModelScope.launch {
            when (val r = useCases.start()) {
                is MfpResult.Failure -> _failed.value = true
                is MfpResult.Success -> go(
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

/** Termos de Uso e Política de Privacidade no primeiro acesso (RF-IDF-AUTH-011). */
@HiltViewModel
class TermsViewModel @Inject constructor(
    private val useCases: AccountUseCases,
    private val session: SessionProvider,
    config: AppConfig,
) : AccountBaseViewModel() {
    /** Links "Termos de Uso" e "Política de Privacidade": páginas públicas do mesmo ambiente (RF-LND-LEGAL-002). */
    val termsUrl: String = config.legalUrl(LegalPage.Terms)
    val policyUrl: String = config.legalUrl(LegalPage.Privacy)

    /** Primeiro nome do ID token do Google ("Olá, Guilherme"); vazio se o provedor não mandou o nome. */
    val firstName: String = com.myfamilypal.feature.account.domain.AccountRules.firstName(session.session.value?.displayName.orEmpty())

    private val _busy = MutableStateFlow(false)
    val busy: StateFlow<Boolean> = _busy.asStateFlow()
    private val _error = MutableStateFlow(false)
    val error: StateFlow<Boolean> = _error.asStateFlow()
    private val _refused = MutableStateFlow(false)
    val refused: StateFlow<Boolean> = _refused.asStateFlow()

    fun accept() {
        if (_busy.value) return
        viewModelScope.launch {
            _busy.value = true
            _error.value = false
            val r = useCases.acceptTerms()
            _busy.value = false
            if (r is MfpResult.Success) go(MfpRoute.FamilyCreate, reset = true) else _error.value = true
        }
    }

    /** Recusar não cria conta; a sessão termina e a pessoa volta à introdução. */
    fun refuse() {
        _refused.value = true
    }

    fun backToStart() {
        viewModelScope.launch {
            session.signOut()
            go(MfpRoute.Intro, reset = true)
        }
    }
}

/** Perfil da conta (RF-IDF-AUTH-008 e -010). Com família, o perfil é o de membro (módulo família). */
@HiltViewModel
class ProfileViewModel @Inject constructor(private val useCases: AccountUseCases, private val session: SessionProvider) : AccountBaseViewModel() {
    /** E-mail da conta Google (ID token), mostrado no perfil sem família. */
    val email: String? get() = session.session.value?.email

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

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            when (val r = useCases.gateway.getMyContext()) {
                is MfpResult.Failure -> _state.value = State.Failed
                is MfpResult.Success -> {
                    val context = r.value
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
            val r = useCases.deleteAccount()
            _busy.value = false
            when {
                r is MfpResult.Success -> signOut()
                (r as MfpResult.Failure).error.code == REAUTH -> _needsReauth.value = true
                else -> _error.value = true
            }
        }
    }

    fun reauthenticate() {
        _needsReauth.value = false
        viewModelScope.launch { session.signIn() }
    }

    fun dismissReauth() {
        _needsReauth.value = false
    }

    companion object {
        const val REAUTH = "reauthentication-required"
    }
}
