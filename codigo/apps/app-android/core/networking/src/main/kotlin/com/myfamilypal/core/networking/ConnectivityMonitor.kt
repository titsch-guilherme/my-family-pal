package com.myfamilypal.core.networking

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Is there a connection now? (00-compartilhado, data and connection, RF-APP-DADOS-003/-004; ADR-0042). Screens show what is
 * stored with the "Sem conexão" notice and block the actions that change family data while [online] is `false`;
 * when it goes back to `true`, they refresh on their own.
 */
interface ConnectivityMonitor {
    val online: StateFlow<Boolean>
}

/** Fixed connection, for tests and previews; [set] simulates dropping and coming back. */
class FixedConnectivity(online: Boolean = true) : ConnectivityMonitor {
    private val state = MutableStateFlow(online)
    override val online: StateFlow<Boolean> = state.asStateFlow()
    fun set(online: Boolean) {
        state.value = online
    }
}

/** System network: some network with validated internet. */
class AndroidConnectivityMonitor(context: Context) : ConnectivityMonitor {
    private val manager = context.getSystemService(ConnectivityManager::class.java)
    private val networks = mutableSetOf<Network>()
    private val state = MutableStateFlow(currentlyOnline())
    override val online: StateFlow<Boolean> = state.asStateFlow()

    init {
        val request = NetworkRequest.Builder().addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET).build()
        manager?.registerNetworkCallback(
            request,
            object : ConnectivityManager.NetworkCallback() {
                override fun onCapabilitiesChanged(network: Network, caps: NetworkCapabilities) {
                    synchronized(networks) {
                        if (caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)) networks += network else networks -= network
                        state.value = networks.isNotEmpty()
                    }
                }

                override fun onLost(network: Network) {
                    synchronized(networks) {
                        networks -= network
                        // Only the set of live networks: at `onLost` time `activeNetwork` may still be the network that
                        // dropped (airplane mode), and the app would stay "online" without a network.
                        state.value = networks.isNotEmpty()
                    }
                }
            },
        )
    }

    private fun currentlyOnline(): Boolean {
        val caps = manager?.getNetworkCapabilities(manager.activeNetwork) ?: return false
        return caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) && caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)
    }
}
