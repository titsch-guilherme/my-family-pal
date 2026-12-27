package com.myfamilypal.core.auth

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow

/**
 * E-mail and password sign-in of E2E test accounts (ADR-0066, RF-IDF-TESTE-002). The build decides whether it exists:
 * only the dev build binds a real one, shown while the Remote Config toggle `auth_password_sign_in_ui_enabled` is on;
 * mock and prod bind [NoTestSignIn]. The server decides whether the sign-in works (never in prod).
 */
interface TestSignIn {
    /** Whether the sign-in screen shows the form. Starts off and only turns on after the toggle was read. */
    val available: StateFlow<Boolean>

    /** [SignInOutcome.Failed] for every refusal, without saying which part was wrong (RN-IDF-TESTE-007). */
    suspend fun signIn(email: String, password: String): SignInOutcome

    /** The current password of who is signed in, before a destructive action (RN-IDF-SENHA-014). Never ends the session. */
    suspend fun confirm(password: String): PasswordConfirmation = PasswordConfirmation.Failed
}

object NoTestSignIn : TestSignIn {
    override val available: StateFlow<Boolean> = MutableStateFlow(false)
    override suspend fun signIn(email: String, password: String): SignInOutcome = SignInOutcome.Failed
}

/** The password sign-in of a session provider, shown while `available` says so. */
class ToggledTestSignIn(private val passwords: PasswordSignIn, override val available: StateFlow<Boolean>) : TestSignIn {
    override suspend fun signIn(email: String, password: String): SignInOutcome =
        if (available.value) passwords.signInWithPassword(email, password) else SignInOutcome.Failed

    override suspend fun confirm(password: String): PasswordConfirmation =
        if (available.value) passwords.confirmPassword(password) else PasswordConfirmation.Failed
}

/** What a session provider with a password flow offers ([CognitoSessionProvider] with a [PasswordAuthApi]). */
interface PasswordSignIn {
    suspend fun signInWithPassword(email: String, password: String): SignInOutcome

    /** Signs in again as the account of the live session ([TestSignIn.confirm]). */
    suspend fun confirmPassword(password: String): PasswordConfirmation
}
