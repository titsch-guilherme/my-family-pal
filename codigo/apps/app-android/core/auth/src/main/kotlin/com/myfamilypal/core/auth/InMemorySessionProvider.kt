package com.myfamilypal.core.auth

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import javax.inject.Inject
import javax.inject.Singleton

/**
 * PLACEHOLDER da fundação: sessão só em memória, sem rede. Será trocada pelo adaptador Cognito
 * (Authorization Code + PKCE, tokens cifrados com Keystore) sem mudar `SessionProvider`.
 */
@Singleton
class InMemorySessionProvider @Inject constructor() : SessionProvider {
    private val state = MutableStateFlow<Session?>(null)
    private var token: String? = null

    override val session: StateFlow<Session?> = state.asStateFlow()

    override suspend fun accessToken(): String? = token

    fun signIn(session: Session, accessToken: String) {
        token = accessToken
        state.value = session
    }

    override suspend fun signOut() {
        token = null
        state.value = null
    }
}
