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
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.distinctUntilChanged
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
        // A failure with a connection (a 5xx, a timeout) is sent again by itself, waiting longer each time: not only when
        // the connection comes back (RF-APP-NAV-010 C01).
        scope.launch {
            combine(store.state.map { it.pending }.distinctUntilChanged(), connectivity.online) { pending, online -> pending && online }
                .collectLatest { retrying ->
                    var wait = RETRY_FIRST_MS
                    while (retrying && store.state.value.pending) {
                        delay(wait)
                        store.retry()
                        wait = (wait * 2).coerceAtMost(RETRY_MAX_MS)
                    }
                }
        }
    }

    /** The session last given to the store; [UNSET] before the first. */
    private var current: Any? = UNSET

    /**
     * `member`: the signed-in user's id (`null` = signed out). The activity calls this each time it is created; the same
     * session again (the activity recreated by a language change, a rotation) keeps the store as it is: configuring it
     * again would drop the change on its way and read the service before the change reaches it.
     */
    fun onSession(member: String?) {
        if (member == current) return
        current = member
        scope.launch { store.configure(if (member != null) backend else null, member) }
    }

    private companion object {
        const val RETRY_FIRST_MS = 2_000L
        const val RETRY_MAX_MS = 60_000L
        val UNSET = Any()
    }
}

/** Unsent preference changes on the device, per member (app-private SharedPreferences). */
class SharedPreferencesPendingStorage(context: android.content.Context) : com.myfamilypal.core.navigation.PendingPreferencesStorage {
    private val prefs = context.getSharedPreferences("mfp.preferences.pending", android.content.Context.MODE_PRIVATE)
    override fun read(member: String): String? = prefs.getString(member, null)
    override fun write(member: String, value: String?) {
        prefs.edit().apply { if (value == null) remove(member) else putString(member, value) }.apply()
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
