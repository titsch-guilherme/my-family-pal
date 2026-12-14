package com.myfamilypal.app.preferences

import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.navigation.MfpDestination
import com.myfamilypal.core.navigation.NavigationOrderStore
import com.myfamilypal.core.navigation.PreferencesBackend
import com.myfamilypal.core.navigation.idsFromNames
import com.myfamilypal.core.navigation.namesFromIds
import com.myfamilypal.core.networking.ConnectivityMonitor
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

/**
 * Ties the member preferences to the session (ADR-0070, DEC-311): a signed-in member reads and writes the service; no
 * session forgets everything, so whoever signs in next on the device does not inherit another member's (DEC-034). When
 * the connection returns, what waited is sent and the service is read again (ADR-0042).
 */
class MemberPreferencesSync(
    private val store: MemberPreferencesStore,
    private val backend: PreferencesBackend,
    connectivity: ConnectivityMonitor,
    private val scope: CoroutineScope,
) {
    init {
        scope.launch {
            connectivity.online.filter { it }.collect {
                store.retry()
                store.refresh()
            }
        }
    }

    fun onSession(signedIn: Boolean) {
        scope.launch { store.configure(if (signedIn) backend else null) }
    }
}

/** The navigation order (RF-APP-NAV-010) in the member preferences: same order on all the member's devices (RN-APP-NAV-013). */
class MemberPreferencesNavigationOrderStore(private val store: MemberPreferencesStore, scope: CoroutineScope) : NavigationOrderStore {
    override val order: StateFlow<List<String>?> = store.state
        .map { MfpDestination.namesFromIds(it.preferences.navigationOrder?.value) }
        .stateIn(scope, SharingStarted.Eagerly, null)

    override suspend fun save(order: List<String>?) =
        store.update(navigationOrder = MemberPreferencesStore.Change.Set(MfpDestination.idsFromNames(order)))
}
