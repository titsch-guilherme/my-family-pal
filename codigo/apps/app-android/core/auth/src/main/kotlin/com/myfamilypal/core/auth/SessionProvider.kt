package com.myfamilypal.core.auth

import kotlinx.coroutines.flow.StateFlow

/** Identidade da sessão atual (sem tokens). `familyId` e `role` vêm das claims do JWT. */
/**
 * `displayName` e `email`: claims `name` e `email` do ID token do Google (saudação das telas de entrada antes de a conta
 * existir e o e-mail do perfil sem família).
 */
data class Session(val userId: String, val familyId: String?, val role: String?, val displayName: String? = null, val email: String? = null)

/**
 * Porta de sessão: é o que o resto do app enxerga da autenticação.
 * A implementação real (AppAuth/Custom Tabs + PKCE, tokens no Keystore, refresh) entra atrás desta porta.
 */
interface SessionProvider {
    /** Sessão atual, ou `null` se deslogado. */
    val session: StateFlow<Session?>

    /** Access token válido (renova se preciso) ou `null` se não há sessão. */
    suspend fun accessToken(): String?

    /** Login com a conta Google (RF-IDF-AUTH-003). Cancelar não é erro (RF-IDF-AUTH-007). */
    suspend fun signIn(): SignInOutcome

    suspend fun signOut()
}

sealed interface SignInOutcome {
    data object Success : SignInOutcome
    data object Cancelled : SignInOutcome
    data object Failed : SignInOutcome
    /** Conta não convidada no ambiente dev (allowlist do Cognito). */
    data object Restricted : SignInOutcome
}
