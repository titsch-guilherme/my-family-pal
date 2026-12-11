package com.myfamilypal.app.ui

import com.myfamilypal.core.navigation.NavigationOrderStore
import com.myfamilypal.core.storage.UserPreferences
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn

/**
 * Ordem dos destinos no aparelho (DataStore). A regra pede a mesma ordem em todos os aparelhos do membro (RN-APP-NAV-013):
 * falta o endpoint de preferências do membro; quando existir, um adaptador remoto envia e recebe (vale a mais recente).
 */
class PreferencesNavigationOrderStore(private val preferences: UserPreferences, scope: CoroutineScope) : NavigationOrderStore {
    override val order: StateFlow<List<String>?> = preferences.navigationOrder.stateIn(scope, SharingStarted.Eagerly, null)

    override suspend fun save(order: List<String>?) = preferences.setNavigationOrder(order)
}
