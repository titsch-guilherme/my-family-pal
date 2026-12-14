package com.myfamilypal.app.session

import com.myfamilypal.core.networking.ConnectivityMonitor
import com.myfamilypal.feature.workouts.domain.session.SessionArchive
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.launch

/**
 * Sends what was saved without a connection (RN-SAU-EXECUCAO-010, RF-SAU-EXECUCAO-009 C02; cr01 SAU-003): finished
 * workouts go when the app comes to the front, when an account signs in and when the connection returns, as the iOS
 * app does with `syncPending`. Each send is idempotent (the session id is the key), so an extra call costs nothing.
 */
class PendingWorkSync(
    private val archive: SessionArchive,
    connectivity: ConnectivityMonitor,
    private val scope: CoroutineScope,
) {
    init {
        scope.launch { connectivity.online.drop(1).filter { it }.collect { archive.flush() } }
    }

    /** The app came to the front, or an account signed in. */
    fun poke() {
        scope.launch { runCatching { archive.flush() } }
    }
}
