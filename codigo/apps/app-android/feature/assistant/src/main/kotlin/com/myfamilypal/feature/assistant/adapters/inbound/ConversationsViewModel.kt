package com.myfamilypal.feature.assistant.adapters.inbound

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.auth.SessionProvider
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.networking.ConnectivityMonitor
import com.myfamilypal.feature.assistant.application.OpenTalk
import com.myfamilypal.feature.assistant.domain.AssistantAction
import com.myfamilypal.feature.assistant.domain.AssistantGateway
import com.myfamilypal.feature.assistant.domain.ConversationSummary
import com.myfamilypal.feature.assistant.domain.McpAccess
import com.myfamilypal.feature.assistant.domain.McpGateway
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
import javax.inject.Inject

/** A list read from the service each time its screen shows. What was read stays when it cannot be read again. */
data class ListState<T>(
    /** `null` until the first answer. */
    val items: List<T>? = null,
    val hasFailed: Boolean = false,
    val isOnline: Boolean = true,
)

data class ConversationsUiState(
    val list: ListState<ConversationSummary> = ListState(),
    /** What the open dialog is about to delete. */
    val asking: Asking? = null,
    val isDeleting: Boolean = false,
    /** The team granted the MCP to the person, so "Conectar outra IA" is there (RF-IA-MCP-002). */
    val canConnectAi: Boolean = false,
) {
    sealed interface Asking {
        data class One(val conversationId: String) : Asking
        data object All : Asking
    }
}

/** What the list of conversations says once, or asks of the navigation. */
enum class ConversationsEvent { ToConversation, Deleted, Failed, NotLoaded, Offline }

/** The conversations of the person, to go on with or to delete (RF-IA-CONVERSA-009). */
@HiltViewModel
class ConversationsViewModel @Inject constructor(
    private val gateway: AssistantGateway,
    private val connectivity: ConnectivityMonitor,
    private val session: SessionProvider,
    private val open: OpenTalk,
    private val mcp: McpGateway,
) : ViewModel() {
    private val state = MutableStateFlow(ConversationsUiState(ListState(isOnline = connectivity.online.value)))
    val uiState: StateFlow<ConversationsUiState> = state.asStateFlow()
    private val toTell = Channel<ConversationsEvent>(Channel.BUFFERED)
    val events: Flow<ConversationsEvent> = toTell.receiveAsFlow()
    private var reading: Job? = null
    private var resuming: Job? = null
    private var readingMcp: Job? = null

    /** Deleted here: a read that had not caught up yet (CQRS) does not bring them back. */
    private val deleted = mutableSetOf<String>()

    init {
        viewModelScope.launch {
            connectivity.online.drop(1).collect { online ->
                state.update { it.copy(list = it.list.copy(isOnline = online)) }
                if (online) read()
            }
        }
    }

    fun read() {
        readMcp()
        reading?.cancel()
        reading = viewModelScope.launch {
            state.update { it.copy(list = it.list.copy(hasFailed = false)) }
            val answer = gateway.conversations()
            state.update { now -> now.copy(list = now.list.read(answer).let { list -> list.copy(items = list.items?.filter { it.conversationId !in deleted }) }) }
        }
    }

    /** Apart from the list, which does not wait for it. A read that fails says nothing of the access, so nothing changes and no error shows. */
    private fun readMcp() {
        readingMcp?.cancel()
        readingMcp = viewModelScope.launch {
            val answer = mcp.access()
            if (answer is MfpResult.Success) state.update { it.copy(canConnectAi = answer.value is McpAccess.Granted) }
        }
    }

    fun startNew() {
        open.ask(OpenTalk.Change.StartNew)
        toTell.trySend(ConversationsEvent.ToConversation)
    }

    fun resume(conversationId: String) {
        if (conversationId == open.conversationId) {
            open.ask(OpenTalk.Change.Stay)
            toTell.trySend(ConversationsEvent.ToConversation)
            return
        }
        // The last one touched is the one that opens.
        resuming?.cancel()
        resuming = viewModelScope.launch {
            when (val answer = gateway.conversation(conversationId)) {
                is MfpResult.Success -> {
                    open.ask(OpenTalk.Change.Resume(session.session.value?.userId, answer.value))
                    toTell.send(ConversationsEvent.ToConversation)
                }
                is MfpResult.Failure -> toTell.send(offlineOr(ConversationsEvent.NotLoaded))
            }
        }
    }

    fun ask(what: ConversationsUiState.Asking) = state.update { it.copy(asking = what) }

    fun keep() = state.update { it.copy(asking = null) }

    fun delete() {
        val what = state.value.asking ?: return
        if (state.value.isDeleting) return
        state.update { it.copy(isDeleting = true) }
        viewModelScope.launch {
            val answer = when (what) {
                is ConversationsUiState.Asking.One -> gateway.deleteConversation(what.conversationId)
                ConversationsUiState.Asking.All -> gateway.deleteAllConversations()
            }
            if (answer is MfpResult.Success) {
                forget(what)
                if (what is ConversationsUiState.Asking.One) toTell.send(ConversationsEvent.Deleted)
            } else toTell.send(offlineOr(ConversationsEvent.Failed))
            state.update { it.copy(asking = null, isDeleting = false) }
        }
    }

    /** The one on the screen of the assistant goes away with its conversation. */
    private fun forget(what: ConversationsUiState.Asking) {
        when (what) {
            is ConversationsUiState.Asking.One -> deleted += what.conversationId
            ConversationsUiState.Asking.All -> deleted += state.value.list.items.orEmpty().map { it.conversationId }
        }
        if (what == ConversationsUiState.Asking.All || open.conversationId in deleted) open.ask(OpenTalk.Change.StartNew)
        state.update { now -> now.copy(list = now.list.copy(items = now.list.items?.filter { it.conversationId !in deleted })) }
    }

    private fun offlineOr(event: ConversationsEvent) = if (connectivity.online.value) event else ConversationsEvent.Offline
}

/** What the assistant did on behalf of the person in the last 90 days (RF-IA-LIMITES-013). */
@HiltViewModel
class ActionsViewModel @Inject constructor(private val gateway: AssistantGateway, connectivity: ConnectivityMonitor) : ViewModel() {
    private val state = MutableStateFlow(ListState<AssistantAction>(isOnline = connectivity.online.value))
    val uiState: StateFlow<ListState<AssistantAction>> = state.asStateFlow()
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
        reading?.cancel()
        reading = viewModelScope.launch {
            state.update { it.copy(hasFailed = false) }
            val answer = gateway.actions()
            state.update { it.read(answer) }
        }
    }
}

private fun <T> ListState<T>.read(answer: MfpResult<List<T>>): ListState<T> = when (answer) {
    is MfpResult.Success -> copy(items = answer.value, hasFailed = false)
    is MfpResult.Failure -> copy(hasFailed = true)
}
