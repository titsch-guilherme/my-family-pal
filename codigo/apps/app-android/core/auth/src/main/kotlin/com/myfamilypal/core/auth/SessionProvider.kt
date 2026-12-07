package com.myfamilypal.core.auth

import kotlinx.coroutines.flow.StateFlow

/** Identidade da sessão atual (sem tokens). `familyId` e `role` vêm das claims do JWT. */
data class Session(val userId: String, val familyId: String?, val role: String?)

/**
 * Porta de sessão: é o que o resto do app enxerga da autenticação.
 * A implementação real (AppAuth/Custom Tabs + PKCE, tokens no Keystore, refresh) entra atrás desta porta.
 */
interface SessionProvider {
    /** Sessão atual, ou `null` se deslogado. */
    val session: StateFlow<Session?>

    /** Access token válido (renova se preciso) ou `null` se não há sessão. */
    suspend fun accessToken(): String?

    suspend fun signOut()
}
