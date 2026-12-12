package com.myfamilypal.core.auth

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import java.net.URLDecoder
import java.net.URLEncoder

/** Abre a URL de login no navegador (Custom Tab); implementado pelo app, falso nos testes. */
fun interface BrowserLauncher {
    fun open(url: String)
}

/**
 * Sessão real (ADR-0015): managed login do Cognito direto no Google, Authorization Code + PKCE num Custom Tab,
 * tokens cifrados no Keystore e renovados com o refresh token. Conta não convidada em dev (gatilho pre sign-up,
 * PQ-073) vira [SignInOutcome.Restricted]; fechar a aba vira [SignInOutcome.Cancelled] (RF-IDF-AUTH-007).
 */
class CognitoSessionProvider(
    private val config: CognitoConfig,
    private val endpoint: TokenEndpoint,
    private val store: TokenStore,
    private val browser: BrowserLauncher,
    private val now: () -> Long = System::currentTimeMillis,
) : SessionProvider {

    private val mutex = Mutex()
    private var tokens: Tokens? = store.load()
    private val state = MutableStateFlow(tokens?.let { runCatching { Claims.session(it.accessToken, it.idToken) }.getOrNull() })

    override val session: StateFlow<Session?> = state.asStateFlow()

    fun authorizeUrl(challenge: String, stateValue: String): String {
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
        return "${config.domain}/oauth2/authorize?" + params.entries.joinToString("&") { (k, v) -> "$k=${URLEncoder.encode(v, "UTF-8").replace("+", "%20")}" }
    }

    override suspend fun signIn(): SignInOutcome {
        val verifier = Pkce.verifier()
        val expectedState = Pkce.state()
        val redirect = AuthRedirects.begin()
        browser.open(authorizeUrl(Pkce.challenge(verifier), expectedState))
        val url = redirect.await() ?: return SignInOutcome.Cancelled
        val query = parseQuery(url)
        if (query["state"] != expectedState) return SignInOutcome.Failed
        query["error"]?.let { error ->
            val description = query["error_description"].orEmpty()
            return when {
                description.contains("not invited", ignoreCase = true) -> SignInOutcome.Restricted
                error == "access_denied" -> SignInOutcome.Cancelled
                else -> SignInOutcome.Failed
            }
        }
        val code = query["code"] ?: return SignInOutcome.Failed
        val response = runCatching {
            endpoint.token(mapOf("grant_type" to "authorization_code", "code" to code, "redirect_uri" to config.redirectUri, "code_verifier" to verifier))
        }.getOrNull() ?: return SignInOutcome.Failed
        mutex.withLock { apply(response, previousRefresh = null) }
        return SignInOutcome.Success
    }

    override suspend fun accessToken(): String? = mutex.withLock {
        val current = tokens ?: return@withLock null
        if (current.expiresAtMillis - now() > REFRESH_MARGIN_MS) return@withLock current.accessToken
        val refresh = current.refreshToken ?: return@withLock clear()
        val response = runCatching { endpoint.token(mapOf("grant_type" to "refresh_token", "refresh_token" to refresh)) }
            .getOrElse { return@withLock null } // sem rede: mantém a sessão, a chamada falha e pode ser repetida
            ?: return@withLock clear() // refresh recusado: sessão encerrada
        apply(response, previousRefresh = refresh).accessToken
    }

    override suspend fun signOut() {
        val refresh = mutex.withLock { tokens?.refreshToken.also { clear() } }
        refresh?.let { endpoint.revoke(it) }
    }

    private fun apply(response: TokenResponse, previousRefresh: String?): Tokens {
        val expiresAt = Claims.expiresAtMillis(response.accessToken).takeIf { it > 0 } ?: (now() + response.expiresInSeconds * 1000)
        val next = Tokens(response.accessToken, response.idToken, response.refreshToken ?: previousRefresh, expiresAt)
        tokens = next
        store.save(next)
        state.value = Claims.session(next.accessToken, next.idToken)
        return next
    }

    private fun clear(): String? {
        tokens = null
        store.save(null)
        state.value = null
        return null
    }

    private companion object {
        const val REFRESH_MARGIN_MS = 60_000L

        fun parseQuery(url: String): Map<String, String> =
            url.substringAfter('?', "").substringBefore('#').split('&').filter { it.contains('=') }.associate {
                URLDecoder.decode(it.substringBefore('='), "UTF-8") to URLDecoder.decode(it.substringAfter('='), "UTF-8")
            }
    }
}
