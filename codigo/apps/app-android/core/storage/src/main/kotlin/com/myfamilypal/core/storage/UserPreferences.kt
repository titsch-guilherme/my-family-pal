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

/** Simple user preferences (DataStore). Nothing sensitive here. */
class UserPreferences(context: Context) {
    private val store = context.applicationContext.dataStore

    val onboardingDone: Flow<Boolean> = store.data.map { it[ONBOARDING_DONE] ?: false }

    suspend fun setOnboardingDone(done: Boolean) {
        store.edit { it[ONBOARDING_DONE] = done }
    }

    /**
     * Navigation destination order chosen by the member (RF-APP-NAV-010), comma-separated names; `null` is the
     * default order. The member's own preference (ADR-0042): applies at once; syncing across devices depends on the
     * member preferences endpoint.
     */
    val navigationOrder: Flow<List<String>?> = store.data.map { prefs -> prefs[NAVIGATION_ORDER]?.split(',')?.filter { it.isNotBlank() } }

    suspend fun setNavigationOrder(order: List<String>?) {
        store.edit { if (order == null) it.remove(NAVIGATION_ORDER) else it[NAVIGATION_ORDER] = order.joinToString(",") }
    }

    /** The health notice of "Dieta e alergias" already showed on this device (RF-ALI-RESTRICAO-002). */
    val restrictionsNoticeSeen: Flow<Boolean> = store.data.map { it[RESTRICTIONS_NOTICE_SEEN] ?: false }

    suspend fun setRestrictionsNoticeSeen() {
        store.edit { it[RESTRICTIONS_NOTICE_SEEN] = true }
    }

    private companion object {
        val ONBOARDING_DONE = booleanPreferencesKey("onboarding_done")
        val RESTRICTIONS_NOTICE_SEEN = booleanPreferencesKey("restrictions_notice_seen")
        val NAVIGATION_ORDER = stringPreferencesKey("navigation_order")
    }
}
