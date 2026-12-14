package com.myfamilypal.core.auth

import kotlinx.coroutines.flow.StateFlow

/** Identity of the current session (no tokens). `familyId` and `role` come from the JWT claims. */
/**
 * `displayName` and `email`: `name` and `email` claims of the Google ID token (greeting of the entry screens before the account
 * exists, and the e-mail of the profile without family).
 */
data class Session(val userId: String, val familyId: String?, val role: String?, val displayName: String? = null, val email: String? = null)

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
     * Signs in again even with a live session, so the new token carries a fresh `auth_time`: the reauthentication of
     * destructive actions such as deleting the account (RN-IDF-AUTH-010, cr01 IDF-002). Defaults to [signIn].
     */
    suspend fun reauthenticate(): SignInOutcome = signIn()

    suspend fun signOut()
}

sealed interface SignInOutcome {
    data object Success : SignInOutcome
    data object Cancelled : SignInOutcome
    data object Failed : SignInOutcome
    /** Account not invited in the dev environment (Cognito allowlist). */
    data object Restricted : SignInOutcome
}
