package com.myfamilypal.core.auth

import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import java.net.URLDecoder
import java.net.URLEncoder

/** Opens the login URL in the browser (Custom Tab); implemented by the app, fake in tests. */
fun interface BrowserLauncher {
    fun open(url: String)
}

/**
 * Real session (ADR-0015): Cognito managed login straight to Google, Authorization Code + PKCE in a Custom Tab,
 * tokens encrypted with the Keystore and refreshed with the refresh token. An account not invited in dev (pre sign-up trigger,
 * PQ-073) becomes [SignInOutcome.Restricted]; closing the tab becomes [SignInOutcome.Cancelled] (RF-IDF-AUTH-007).
 */
class CognitoSessionProvider(
    private val config: CognitoConfig,
    private val endpoint: TokenEndpoint,
    private val store: TokenStore,
    private val browser: BrowserLauncher,
    private val now: () -> Long = System::currentTimeMillis,
    /** E-mail and password flow (ADR-0071); `null` refuses it here, before any call. */
    private val passwords: PasswordAuthApi? = null,
) : SessionProvider, PasswordSignIn {

    private val mutex = Mutex()
    private var tokens: Tokens? = store.load()
    private val state = MutableStateFlow(tokens?.let { runCatching { Claims.session(it.accessToken, it.idToken) }.getOrNull() })

    override val session: StateFlow<Session?> = state.asStateFlow()

    private val blockedState = MutableStateFlow(false)
    override val blocked: StateFlow<Boolean> = blockedState.asStateFlow()

    /** [prompt] is for the sign-ins that cannot reuse the session of the browser: [SIGN_IN_AGAIN] and [CHOOSE_ACCOUNT]. */
    fun authorizeUrl(challenge: String, stateValue: String, prompt: String? = null): String {
        val params = linkedMapOf(
            "response_type" to "code",
            "client_id" to config.clientId,
            "redirect_uri" to config.redirectUri,
            "identity_provider" to "Google",
            "scope" to config.scopes.joinToString(" "),
            "code_challenge" to challenge,
            "code_challenge_method" to "S256",
            "state" to stateValue,
        )
        if (prompt != null) params["prompt"] = prompt
        return "${config.domain}/oauth2/authorize?" + params.entries.joinToString("&") { (k, v) -> "$k=${URLEncoder.encode(v, "UTF-8").replace("+", "%20")}" }
    }

    /**
     * Another account was asked for and nobody signed in yet. The browser may still have the session of the previous one, so
     * every sign-in asks which account until one succeeds, also after cancelling at Google (DIV-2781, as the web in DIV-2782).
     */
    @Volatile private var choosingAccount = false

    override suspend fun signIn(): SignInOutcome = authorize(prompt = if (choosingAccount) CHOOSE_ACCOUNT else null)

    override suspend fun signInWithAnotherAccount(): SignInOutcome {
        choosingAccount = true
        return signIn()
    }

    override suspend fun reauthenticate(): SignInOutcome = authorize(reauthenticate = true, prompt = SIGN_IN_AGAIN)

    private suspend fun authorize(reauthenticate: Boolean = false, prompt: String? = null): SignInOutcome {
        val verifier = Pkce.verifier()
        val expectedState = Pkce.state()
        val redirect = AuthRedirects.begin()
        browser.open(authorizeUrl(Pkce.challenge(verifier), expectedState, prompt))
        val url = redirect.await() ?: return SignInOutcome.Cancelled
        val query = parseQuery(url)
        if (query["state"] != expectedState) return SignInOutcome.Failed
        query["error"]?.let { error ->
            val description = query["error_description"].orEmpty()
            return when {
                AccountBlockedException.isRefusal(description) -> refuseBlocked(reauthenticate)
                // Cancelled at Google too: whoever was reauthenticating is told that nothing was deleted (RF-IDF-AUTH-010 C08).
                reauthenticate -> SignInOutcome.Refused
                description.contains("not invited", ignoreCase = true) -> SignInOutcome.Restricted
                error == "access_denied" -> SignInOutcome.Cancelled
                else -> SignInOutcome.Failed
            }
        }
        val code = query["code"] ?: return SignInOutcome.Failed
        val response = runCatching {
            endpoint.token(mapOf("grant_type" to "authorization_code", "code" to code, "redirect_uri" to config.redirectUri, "code_verifier" to verifier))
        }.getOrElse { return if (it is AccountBlockedException) refuseBlocked(reauthenticate) else SignInOutcome.Failed } ?: return SignInOutcome.Failed
        val accepted = mutex.withLock {
            (!reauthenticate || isCurrentAccount(response.accessToken)).also { if (it) apply(response, previousRefresh = null) }
        }
        if (accepted) return SignInOutcome.Success
        response.refreshToken?.let { endpoint.revoke(it) }
        return SignInOutcome.Refused
    }

    /**
     * DIV-2140: the reauthentication proves who is signed in, so the tokens of another account are refused. Taking them
     * would switch the session under the open screen, and "Excluir conta" would delete the other account.
     * `sub` also counts: an old token may not carry `mfp:uid` yet.
     */
    private fun isCurrentAccount(accessToken: String): Boolean {
        val current = tokens?.accessToken ?: return true
        return Claims.session(current).userId == Claims.session(accessToken).userId || Claims.subject(current) == Claims.subject(accessToken)
    }

    /** RF-IDF-SENHA-003: same session and claims as the Google sign-in. */
    override suspend fun signInWithPassword(email: String, password: String): PasswordOutcome {
        val api = passwords ?: return PasswordOutcome.Refused(PasswordRefusal.Failed)
        val response = try {
            api.signIn(email, password)
        } catch (e: CancellationException) {
            throw e
        } catch (_: AccountBlockedException) {
            refuseBlocked()
            return PasswordOutcome.Blocked
        } catch (e: Exception) {
            return PasswordOutcome.Refused(reasonOf(e))
        }
        mutex.withLock { apply(response, previousRefresh = null, viaApi = true) }
        return PasswordOutcome.Success
    }

    override suspend fun confirmSignUp(email: String, code: String): PasswordRefusal? {
        val api = passwords ?: return PasswordRefusal.Failed
        return try {
            api.confirmSignUp(email, code)
            null
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            // Already confirmed, or no such account: the same answer as a wrong code, which tells nothing.
            reasonOf(e).let { if (it == PasswordRefusal.WrongCredentials) PasswordRefusal.CodeMismatch else it }
        }
    }

    private fun reasonOf(error: Exception): PasswordRefusal = (error as? PasswordRefusedException)?.reason ?: PasswordRefusal.Failed

    /** RF-IDF-AUTH-010 C05 and C06: a refusal never ends the session, not even the one of a blocked account (DIV-2143). */
    override suspend fun confirmPassword(password: String): PasswordConfirmation {
        val api = passwords ?: return PasswordConfirmation.Failed
        val email = state.value?.email ?: return PasswordConfirmation.Failed
        val response = try {
            api.signIn(email, password)
        } catch (e: CancellationException) {
            throw e
        } catch (_: AccountBlockedException) {
            return PasswordConfirmation.Refused
        } catch (e: Exception) {
            return when (reasonOf(e)) {
                PasswordRefusal.WrongCredentials -> PasswordConfirmation.Wrong
                PasswordRefusal.TooManyAttempts -> PasswordConfirmation.TooManyAttempts
                else -> PasswordConfirmation.Failed
            }
        }
        val accepted = mutex.withLock {
            // Signed out while the answer was on its way: nothing to confirm any more.
            (tokens != null && isCurrentAccount(response.accessToken)).also { if (it) apply(response, previousRefresh = null, viaApi = true) }
        }
        return if (accepted) PasswordConfirmation.Confirmed else PasswordConfirmation.Refused
    }

    override suspend fun accessToken(): String? = mutex.withLock {
        val current = tokens ?: return@withLock null
        if (current.expiresAtMillis - now() > REFRESH_MARGIN_MS) return@withLock current.accessToken
        val refresh = current.refreshToken ?: return@withLock clear()
        val response = runCatching {
            if (current.viaApi) (passwords ?: return@withLock clear()).refresh(refresh)
            else endpoint.token(mapOf("grant_type" to "refresh_token", "refresh_token" to refresh))
        }
            // No network or Cognito unavailable (DIV-2142): keeps the session, the call fails and can be retried.
            .getOrElse { return@withLock if (it is AccountBlockedException) clear(blocked = true) else null }
            ?: return@withLock clear() // refresh refused: session ended
        apply(response, previousRefresh = refresh, viaApi = current.viaApi).accessToken
    }

    override suspend fun signOut() {
        val refresh = mutex.withLock { tokens?.refreshToken.also { clear() } }
        refresh?.let { endpoint.revoke(it) }
    }

    /** RN-IDF-AUTH-015: a late refusal, after the session ended, does not bring the blocked screen back. */
    override suspend fun block() {
        val refresh = mutex.withLock { (tokens ?: return).refreshToken.also { clear(blocked = true) } }
        refresh?.let { endpoint.revoke(it) }
    }

    /**
     * Blocked account at the sign-in. In a [reauthentication] the refusal does not say whose account is blocked, and it may
     * be another one: it is refused and the live session goes on (DIV-2143). If the block is of the current account, the
     * next service request tells it ([block]).
     */
    private suspend fun refuseBlocked(reauthentication: Boolean = false): SignInOutcome {
        val refresh = mutex.withLock {
            if (reauthentication && tokens != null) return SignInOutcome.Refused
            tokens?.refreshToken.also { clear(blocked = true) }
        }
        refresh?.let { endpoint.revoke(it) }
        return SignInOutcome.Blocked
    }

    private fun apply(response: TokenResponse, previousRefresh: String?, viaApi: Boolean = false): Tokens {
        val expiresAt = Claims.expiresAtMillis(response.accessToken).takeIf { it > 0 } ?: (now() + response.expiresInSeconds * 1000)
        val next = Tokens(response.accessToken, response.idToken, response.refreshToken ?: previousRefresh, expiresAt, viaApi)
        tokens = next
        store.save(next)
        blockedState.value = false
        choosingAccount = false
        state.value = Claims.session(next.accessToken, next.idToken)
        return next
    }

    private fun clear(blocked: Boolean = false): String? {
        tokens = null
        store.save(null)
        // Before the session: whoever watches both never sees "signed out" on the way to "blocked".
        blockedState.value = blocked
        state.value = null
        return null
    }

    private companion object {
        const val REFRESH_MARGIN_MS = 60_000L

        /** The managed login asks for the sign-in instead of reusing its session. */
        const val SIGN_IN_AGAIN = "login"

        /** And Google asks which account, even with a single one in the browser. */
        const val CHOOSE_ACCOUNT = "login select_account"

        fun parseQuery(url: String): Map<String, String> =
            url.substringAfter('?', "").substringBefore('#').split('&').filter { it.contains('=') }.associate {
                URLDecoder.decode(it.substringBefore('='), "UTF-8") to URLDecoder.decode(it.substringAfter('='), "UTF-8")
            }
    }
}
