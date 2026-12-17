package com.myfamilypal.app.di

import com.myfamilypal.core.navigation.MemberPreferences
import com.myfamilypal.core.navigation.PreferencesBackend
import com.myfamilypal.core.navigation.PreferencesUpdate
import com.myfamilypal.core.navigation.apply
import com.myfamilypal.core.networking.ConnectivityMonitor
import java.io.IOException

/**
 * Member preferences of the mock variant (ADR-0051): kept in memory while the app runs, nothing chosen at start. Without
 * connection it answers nothing, like the service, so the app keeps the change and sends it later (RF-APP-DADOS-005).
 */
class InMemoryPreferencesBackend(private val connectivity: ConnectivityMonitor) : PreferencesBackend {
    @Volatile private var saved = MemberPreferences()
    override suspend fun load(): MemberPreferences = online { saved }
    override suspend fun save(update: PreferencesUpdate) = online { saved = saved.apply(update) }

    private inline fun <T> online(answer: () -> T): T = if (connectivity.online.value) answer() else throw IOException("no connection")
}
