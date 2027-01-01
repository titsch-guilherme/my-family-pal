package com.myfamilypal.core.auth

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow

/** Identity of the current session (no tokens). `familyId` and `role` come from the JWT claims. */
/**
 * `displayName` and `email`: `name` and `email` claims of the Google ID token (greeting of the entry screens before the account
 * exists, and the e-mail of the profile without family).
 * `hasPassword`: the account has a password of its own, even when this session came from Google linked to it
 * (RN-IDF-SENHA-014). `hasGoogle`: an account with a password that also signs in with Google.
 */
data class Session(
    val userId: String,
    val familyId: String?,
    val role: String?,
    val displayName: String? = null,
    val email: String? = null,
    val hasPassword: Boolean = false,
    val hasGoogle: Boolean = false,
)

/**
 * Session port: what the rest of the app sees of authentication.
 * The real implementation (AppAuth/Custom Tabs + PKCE, tokens in the Keystore, refresh) goes behind this port.
 */
interface SessionProvider {
    /** Current session, or `null` if signed out. */
    val session: StateFlow<Session?>

    /** Valid access token (refreshes if needed) or `null` if there is no session. */
    suspend fun accessToken(): String?

    /** Login with the Google account (RF-IDF-AUTH-003). Cancelling is not an error (RF-IDF-AUTH-007). */
    suspend fun signIn(): SignInOutcome

    /**
     * Login that lets the person pick another Google account (RF-IDF-CONVITE-014 C03). [signOut] ends only the session of
     * the app: the browser keeps its own, and a plain [signIn] could come back with the same account without asking
     * (DIV-2781). Defaults to [signIn].
     */
    suspend fun signInWithAnotherAccount(): SignInOutcome = signIn()

    /**
     * Signs in again even with a live session, so the new token carries a fresh `auth_time`: the reauthentication of
     * destructive actions such as deleting the account (RN-IDF-AUTH-010, cr01 IDF-002). Signing in with another account,
     * with a blocked one, or refused by the provider, is [SignInOutcome.Refused] and keeps the current session (DIV-2140,
     * DIV-2143); [SignInOutcome.Failed] is left for the network. Defaults to [signIn].
     */
    suspend fun reauthenticate(): SignInOutcome = signIn()

    suspend fun signOut()

    /**
     * The account is blocked (RF-IDF-AUTH-012): the shell shows "Sua conta está bloqueada" in place of the whole app.
     * There is no session while it is `true`; [signOut] and a new sign-in end it.
     */
    val blocked: StateFlow<Boolean> get() = NeverBlocked

    /** A service refused a request because the account is blocked: ends the session. Without a session, does nothing. */
    suspend fun block() = Unit
}

private val NeverBlocked: StateFlow<Boolean> = MutableStateFlow(false)

sealed interface SignInOutcome {
    data object Success : SignInOutcome
    data object Cancelled : SignInOutcome
    data object Failed : SignInOutcome
    /** Account not invited in the dev environment (Cognito allowlist). */
    data object Restricted : SignInOutcome
    /** Blocked account (RF-IDF-AUTH-012): no session is created and [SessionProvider.blocked] becomes `true`. */
    data object Blocked : SignInOutcome
    /** Only of [SessionProvider.reauthenticate]: it did not confirm who is signed in, and the session goes on (RF-IDF-AUTH-010 C08). */
    data object Refused : SignInOutcome
}
