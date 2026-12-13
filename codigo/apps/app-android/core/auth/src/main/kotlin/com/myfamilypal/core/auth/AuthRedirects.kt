package com.myfamilypal.core.auth

import kotlinx.coroutines.CompletableDeferred

/**
 * Bridge between the browser (Custom Tab) and the provider: [AuthRedirectActivity] hands the URL back; if the app
 * comes back to the foreground without it (the person closed the tab), the login was cancelled (RF-IDF-AUTH-007).
 */
object AuthRedirects {
    @Volatile private var pending: CompletableDeferred<String?>? = null

    internal fun begin(): CompletableDeferred<String?> = CompletableDeferred<String?>().also { pending = it }

    /** Called by [AuthRedirectActivity] with the full URL (`...:/oauth2redirect?code&state`). */
    fun deliver(url: String) {
        pending?.complete(url)
        pending = null
    }

    /** Called by the main activity in `onResume`: with no URL delivered so far, it was cancelled. */
    fun onHostResumed() {
        pending?.complete(null)
        pending = null
    }
}
