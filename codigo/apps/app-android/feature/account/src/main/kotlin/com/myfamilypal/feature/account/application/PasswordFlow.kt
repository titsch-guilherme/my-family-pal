package com.myfamilypal.feature.account.application

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

/** What the last code asked for is for: each code screen needs its own. */
enum class CodeFor { SignUp, Reset }

enum class PasswordNotice {
    /** The new password is saved, but the sign-in after it failed. */
    PasswordCreated,

    /** The e-mail is confirmed, but the account was someone else's sign-up with it (RN-IDF-SENHA-005). */
    ConfirmedNoMatch,
}

/**
 * What the e-mail and password screens hand to each other. In memory only: neither the e-mail nor the password is saved
 * with the navigation or on the device (ADR-0071 §5). Once signed in, nothing of it is left.
 */
class PasswordFlow(val now: () -> Long = System::currentTimeMillis) {
    data class State(
        val name: String = "",
        val email: String = "",
        /** Typed at sign-up or at sign-in, to enter by itself once the e-mail is confirmed. */
        val password: String = "",
        /** Accepted in "Criar conta": the terms screen is not asked again (RF-IDF-AUTH-011). */
        val termsAccepted: Boolean = false,
        val codeFor: CodeFor? = null,
        /** When the last code was asked for (epoch ms). */
        val codeSentAt: Long = 0,
        /** The code on its way is not the first one ("Enviamos um novo código."). */
        val codeResent: Boolean = false,
        val notice: PasswordNotice? = null,
    ) {
        /** Never the password, nor who it is of, in a log. */
        override fun toString(): String = "PasswordFlow.State(codeFor=$codeFor, notice=$notice)"
    }

    private val _state = MutableStateFlow(State())
    val state: StateFlow<State> = _state.asStateFlow()
    private var accountToRegister: String? = null

    /**
     * Whether `userId` is the new account that has just signed in: its terms were accepted at sign-up and still have to be
     * registered. An invite registers it without passing here, so the word may stay: it is never of another account.
     */
    fun registersAccount(userId: String?): Boolean = userId != null && userId == accountToRegister

    fun update(change: (State) -> State) = _state.update(change)

    fun signedIn(userId: String?) {
        accountToRegister = userId.takeIf { _state.value.termsAccepted }
        _state.value = State()
    }

    /** Signed in some other way, or the account is registered. */
    fun clear() {
        accountToRegister = null
        _state.value = State()
    }
}
