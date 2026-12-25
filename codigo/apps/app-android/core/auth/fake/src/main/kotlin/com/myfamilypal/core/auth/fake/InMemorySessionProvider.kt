package com.myfamilypal.core.auth.fake

import android.content.Context
import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.auth.SessionProvider
import com.myfamilypal.core.auth.SignInOutcome
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Sessão simulada da variante `mock` (ADR-0051): "Continuar com Google" entra como a pessoa de teste, sem rede, e a
 * sessão fica guardada entre aberturas (RF-IDF-AUTH-006). Nunca entra nas variantes `dev` e `prod`, que usam o
 * [com.myfamilypal.core.auth.CognitoSessionProvider] (Authorization Code + PKCE com Custom Tabs, tokens no Keystore).
 */
@Singleton
class InMemorySessionProvider internal constructor(private val store: SessionStore) : SessionProvider {

    @Inject constructor(@ApplicationContext context: Context) : this(PreferencesSessionStore(context))

    private val state = MutableStateFlow(store.load())

    override val session: StateFlow<Session?> = state.asStateFlow()

    private val blockedState = MutableStateFlow(false)
    override val blocked: StateFlow<Boolean> = blockedState.asStateFlow()

    override suspend fun accessToken(): String? = state.value?.let { DEV_TOKEN }

    override suspend fun signIn(): SignInOutcome {
        // As the Google ID token does, the dev sign-in carries the person's name (greeting of the entry screens).
        val session = Session(userId = DEV_USER, familyId = null, role = null, displayName = DEV_DISPLAY_NAME)
        store.save(session)
        state.value = session
        return SignInOutcome.Success
    }

    fun signIn(session: Session, @Suppress("UNUSED_PARAMETER") accessToken: String) {
        store.save(session)
        state.value = session
    }

    override suspend fun signOut() {
        store.save(null)
        blockedState.value = false
        state.value = null
    }

    override suspend fun block() {
        if (state.value == null) return
        store.save(null)
        blockedState.value = true
        state.value = null
    }

    companion object {
        const val DEV_USER = "dev-user"
        const val DEV_TOKEN = "dev-access-token"
        /** Synthetic name of the local test person (the fake seeds' "Guilherme Silva"). */
        const val DEV_DISPLAY_NAME = "Guilherme Silva"
    }
}

internal interface SessionStore {
    fun load(): Session?
    fun save(session: Session?)
}

private class PreferencesSessionStore(context: Context) : SessionStore {
    private val prefs = context.getSharedPreferences("mfp-session", Context.MODE_PRIVATE)
    override fun load(): Session? = prefs.getString("userId", null)?.let { Session(it, prefs.getString("familyId", null), prefs.getString("role", null), prefs.getString("displayName", null)) }
    override fun save(session: Session?) {
        prefs.edit().apply {
            if (session == null) clear() else putString("userId", session.userId).putString("familyId", session.familyId).putString("role", session.role).putString("displayName", session.displayName)
        }.apply()
    }
}
