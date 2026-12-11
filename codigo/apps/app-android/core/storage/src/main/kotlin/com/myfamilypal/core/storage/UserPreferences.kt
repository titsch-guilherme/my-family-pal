package com.myfamilypal.core.storage

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.dataStore: DataStore<Preferences> by preferencesDataStore(name = "mfp_preferences")

/** Preferências simples do usuário (DataStore). Nada sensível aqui. */
class UserPreferences(context: Context) {
    private val store = context.applicationContext.dataStore

    val onboardingDone: Flow<Boolean> = store.data.map { it[ONBOARDING_DONE] ?: false }

    suspend fun setOnboardingDone(done: Boolean) {
        store.edit { it[ONBOARDING_DONE] = done }
    }

    /**
     * Ordem dos destinos da navegação escolhida pelo membro (RF-APP-NAV-010), nomes separados por vírgula; `null` é a
     * ordem padrão. Preferência do próprio membro (ADR-0042): vale na hora; a sincronização entre aparelhos depende do
     * endpoint de preferências do membro.
     */
    val navigationOrder: Flow<List<String>?> = store.data.map { prefs -> prefs[NAVIGATION_ORDER]?.split(',')?.filter { it.isNotBlank() } }

    suspend fun setNavigationOrder(order: List<String>?) {
        store.edit { if (order == null) it.remove(NAVIGATION_ORDER) else it[NAVIGATION_ORDER] = order.joinToString(",") }
    }

    private companion object {
        val ONBOARDING_DONE = booleanPreferencesKey("onboarding_done")
        val NAVIGATION_ORDER = stringPreferencesKey("navigation_order")
    }
}
