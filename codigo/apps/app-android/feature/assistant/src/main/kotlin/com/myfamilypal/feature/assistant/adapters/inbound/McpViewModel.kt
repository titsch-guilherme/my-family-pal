package com.myfamilypal.feature.assistant.adapters.inbound

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.networking.ConnectivityMonitor
import com.myfamilypal.feature.assistant.domain.McpAccess
import com.myfamilypal.feature.assistant.domain.McpClient
import com.myfamilypal.feature.assistant.domain.McpGateway
import com.myfamilypal.feature.assistant.domain.McpRequest
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.Job
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.time.Instant
import javax.inject.Inject

data class McpUiState(
    /** `null` until the first answer. What was read stays when it cannot be read again. */
    val access: McpAccess? = null,
    val hasFailed: Boolean = false,
    val isOnline: Boolean = true,
    /** What the open dialog is about to do. */
    val asking: Asking? = null,
    val isChanging: Boolean = false,
    /** When the screen last showed or read, and then each minute: the hours of the texts and the end of a request count from it. */
    val now: Instant = Instant.now(),
) {
    sealed interface Asking {
        data class Disconnect(val client: McpClient) : Asking
        data object Withdraw : Asking
    }
}

/** What the screen says once. */
sealed interface McpEvent {
    data class Allowed(val name: String) : McpEvent
    data object Refused : McpEvent
    data class Disconnected(val name: String) : McpEvent
    data object Withdrawn : McpEvent
    data object Failed : McpEvent
    data object Offline : McpEvent
}

/** Conectar outra IA: the notice, the address, the apps connected and the ones that ask (RF-IA-MCP-002, -003, -007, -010). */
@HiltViewModel
class McpViewModel @Inject constructor(private val gateway: McpGateway, private val connectivity: ConnectivityMonitor) : ViewModel() {
    private val state = MutableStateFlow(McpUiState(isOnline = connectivity.online.value))
    val uiState: StateFlow<McpUiState> = state.asStateFlow()
    private val toTell = Channel<McpEvent>(Channel.BUFFERED)
    val events: Flow<McpEvent> = toTell.receiveAsFlow()
    private var reading: Job? = null

    init {
        viewModelScope.launch {
            connectivity.online.drop(1).collect { online ->
                state.update { it.copy(isOnline = online) }
                if (online) read()
            }
        }
    }

    fun read() {
        // The change reads again when it ends; an answer from before it would bring back what it took away.
        if (state.value.isChanging) return
        reading?.cancel()
        reading = viewModelScope.launch {
            state.update { it.copy(hasFailed = false, now = Instant.now()) }
            val answer = gateway.access()
            state.update {
                when (answer) {
                    is MfpResult.Success -> it.copy(access = answer.value, now = Instant.now())
                    is MfpResult.Failure -> it.copy(hasFailed = true)
                }
            }
        }
    }

    /** The day turns and a request stops with the screen open. */
    fun tick() = state.update { it.copy(now = Instant.now()) }

    fun accept() {
        val version = (state.value.access as? McpAccess.Granted)?.notice?.currentVersion ?: return
        change({ gateway.acceptNotice(version) }) { it.accepted(Instant.now()) }
    }

    fun allow(request: McpRequest) = change({ gateway.allow(request.connectionId) }, McpEvent.Allowed(request.name)) { it.allowed(request.connectionId) }

    fun refuse(request: McpRequest) = change({ gateway.refuse(request.connectionId) }, McpEvent.Refused) { it.refused(request.connectionId) }

    fun ask(what: McpUiState.Asking) = state.update { it.copy(asking = what) }

    fun keep() = state.update { it.copy(asking = null) }

    fun confirm() {
        when (val what = state.value.asking) {
            is McpUiState.Asking.Disconnect -> change({ gateway.disconnect(what.client.connectionId) }, McpEvent.Disconnected(what.client.name)) { it.disconnected(what.client.connectionId) }
            McpUiState.Asking.Withdraw -> change({ gateway.withdrawNotice() }, McpEvent.Withdrawn) { it.withdrawn() }
            null -> Unit
        }
    }

    /** Shows at once what the service accepted, and reads again even after a refusal: the access may have been taken away. */
    private fun change(send: suspend () -> MfpResult<Unit>, done: McpEvent? = null, apply: (McpAccess.Granted) -> McpAccess) {
        if (state.value.isChanging) return
        reading?.cancel()
        state.update { it.copy(isChanging = true) }
        viewModelScope.launch {
            val answer = send()
            state.update { now ->
                val access = now.access
                now.copy(access = if (answer is MfpResult.Success && access is McpAccess.Granted) apply(access) else access, asking = null, isChanging = false)
            }
            val event = when {
                answer is MfpResult.Success -> done
                connectivity.online.value -> McpEvent.Failed
                else -> McpEvent.Offline
            }
            event?.let { toTell.trySend(it) }
            read()
        }
    }
}
