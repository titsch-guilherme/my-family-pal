package com.myfamilypal.core.auth

import kotlinx.coroutines.CompletableDeferred

/**
 * Ponte entre o navegador (Custom Tab) e o provedor: a [AuthRedirectActivity] entrega a URL de volta; se o app
 * voltar ao primeiro plano sem ela (a pessoa fechou a aba), o login foi cancelado (RF-IDF-AUTH-007).
 */
object AuthRedirects {
    @Volatile private var pending: CompletableDeferred<String?>? = null

    internal fun begin(): CompletableDeferred<String?> = CompletableDeferred<String?>().also { pending = it }

    /** Chamado pela [AuthRedirectActivity] com a URL completa (`...:/oauth2redirect?code&state`). */
    fun deliver(url: String) {
        pending?.complete(url)
        pending = null
    }

    /** Chamado pela activity principal em `onResume`: sem URL entregue até aqui, foi cancelado. */
    fun onHostResumed() {
        pending?.complete(null)
        pending = null
    }
}
