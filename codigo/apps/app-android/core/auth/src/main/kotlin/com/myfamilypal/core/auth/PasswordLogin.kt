package com.myfamilypal.core.auth

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow

/** Why Cognito refused an e-mail and password, or the code that confirms the e-mail. */
enum class PasswordRefusal {
    /** Wrong password and unknown e-mail are the same answer (RN-IDF-SENHA-007). */
    WrongCredentials,
    /** The right password of an account that has not confirmed its e-mail yet (RF-IDF-SENHA-002 C05). */
    NotConfirmed,
    TooManyAttempts,
    /** Account not invited in the dev environment (Cognito allowlist). */
    NotInvited,
    CodeMismatch,
    CodeExpired,
    /** Network, Cognito, or the server toggle turned off in the meantime: nothing about the account. */
    Failed,
}

sealed interface PasswordOutcome {
    data object Success : PasswordOutcome

    /** Blocked account (RF-IDF-AUTH-012): no session is created and [SessionProvider.blocked] becomes `true`. */
    data object Blocked : PasswordOutcome
    data class Refused(val reason: PasswordRefusal) : PasswordOutcome
}

/** What a session provider with a password flow offers ([CognitoSessionProvider] with a [PasswordAuthApi]). */
interface PasswordSignIn {
    suspend fun signInWithPassword(email: String, password: String): PasswordOutcome = PasswordOutcome.Refused(PasswordRefusal.Failed)

    /** Confirms the e-mail of a new account with the code sent to it; `null` when confirmed. Does not sign in. */
    suspend fun confirmSignUp(email: String, code: String): PasswordRefusal? = PasswordRefusal.Failed

    /** The current password of who is signed in, before a destructive action (RN-IDF-SENHA-014). Never ends the session. */
    suspend fun confirmPassword(password: String): PasswordConfirmation = PasswordConfirmation.Failed
}

/**
 * E-mail and password sign-in as the screens see it (ADR-0071). The same in dev and in prod (RF-IDF-SENHA-009 C03): shown
 * while the interface toggle `auth_password_sign_in_ui_enabled` is on. The server decides whether it works.
 */
interface PasswordLogin : PasswordSignIn {
    /** Whether the screens show it. Starts off and only turns on after the toggle was read. */
    val available: StateFlow<Boolean>
}

/** No password sign-in: the mock variant and a build without Cognito. */
object NoPasswordLogin : PasswordLogin {
    override val available: StateFlow<Boolean> = MutableStateFlow(false)
}

/** The password sign-in of a session provider, shown while `available` says so. */
class ToggledPasswordLogin(private val passwords: PasswordSignIn, override val available: StateFlow<Boolean>) : PasswordLogin {
    override suspend fun signInWithPassword(email: String, password: String): PasswordOutcome =
        if (available.value) passwords.signInWithPassword(email, password) else NoPasswordLogin.signInWithPassword(email, password)

    override suspend fun confirmSignUp(email: String, code: String): PasswordRefusal? =
        if (available.value) passwords.confirmSignUp(email, code) else NoPasswordLogin.confirmSignUp(email, code)

    override suspend fun confirmPassword(password: String): PasswordConfirmation =
        if (available.value) passwords.confirmPassword(password) else PasswordConfirmation.Failed
}
