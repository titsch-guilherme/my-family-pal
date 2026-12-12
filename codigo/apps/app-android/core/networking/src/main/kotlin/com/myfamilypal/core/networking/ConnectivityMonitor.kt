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
 * Há conexão agora? (00-compartilhado, dados e conexão, RF-APP-DADOS-003/-004; ADR-0042). As telas mostram o que está
 * guardado com o aviso "Sem conexão" e bloqueiam as ações que mudam dados da família enquanto [online] é `false`;
 * quando volta a `true`, atualizam sozinhas.
 */
interface ConnectivityMonitor {
    val online: StateFlow<Boolean>
}

/** Conexão fixa, para testes e previews; [set] simula cair e voltar. */
class FixedConnectivity(online: Boolean = true) : ConnectivityMonitor {
    private val state = MutableStateFlow(online)
    override val online: StateFlow<Boolean> = state.asStateFlow()
    fun set(online: Boolean) {
        state.value = online
    }
}

/** Rede do sistema: alguma rede com internet validada. */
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
                        // Só o conjunto de redes vivas: na hora do `onLost` o `activeNetwork` ainda pode ser a rede que
                        // caiu (modo avião), e o app ficaria "online" sem rede.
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
