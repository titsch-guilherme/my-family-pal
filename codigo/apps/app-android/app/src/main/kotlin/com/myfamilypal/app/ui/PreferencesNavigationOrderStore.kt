package com.myfamilypal.app.ui

import com.myfamilypal.core.navigation.NavigationOrderStore
import com.myfamilypal.core.storage.UserPreferences
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn

/**
 * Destination order on the device (DataStore). The rule asks for the same order on all the member's devices (RN-APP-NAV-013):
 * the member preferences endpoint is missing; when it exists, a remote adapter sends and receives (the latest wins).
 */
class PreferencesNavigationOrderStore(private val preferences: UserPreferences, scope: CoroutineScope) : NavigationOrderStore {
    override val order: StateFlow<List<String>?> = preferences.navigationOrder.stateIn(scope, SharingStarted.Eagerly, null)

    override suspend fun save(order: List<String>?) = preferences.setNavigationOrder(order)
}
