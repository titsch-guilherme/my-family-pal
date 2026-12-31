package com.myfamilypal.feature.assistant.adapters.inbound

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.auth.SessionProvider
import com.myfamilypal.core.common.IdGenerator
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.RandomUuidGenerator
import com.myfamilypal.core.navigation.CreatedFood
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.networking.ConnectivityMonitor
import com.myfamilypal.feature.assistant.application.Talk
import com.myfamilypal.feature.assistant.domain.AssistantGateway
import com.myfamilypal.feature.assistant.domain.AssistantRequest
import com.myfamilypal.feature.assistant.domain.AssistantStart
import com.myfamilypal.feature.assistant.domain.Chosen
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.Decision
import com.myfamilypal.feature.assistant.domain.MAX_MESSAGE_LENGTH
import com.myfamilypal.feature.assistant.domain.Message
import com.myfamilypal.feature.assistant.domain.MessageState
import com.myfamilypal.feature.assistant.domain.Role
import com.myfamilypal.feature.assistant.domain.SharedInvite
import com.myfamilypal.feature.assistant.domain.isNotInFamily
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.Job
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.flow.filterNotNull
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.util.Locale
import javax.inject.Inject

/** Time between readings while the service still has something to finish. */
private const val READ_AGAIN_MS = 3_000L

/** The reads of the services follow a change a moment later (CQRS). */
private const val CAUGHT_UP_MS = 3_000L

/** While a limit or a pause holds the field, how often to see whether it is over (RF-IA-CONVERSA-018). */
private const val CHECK_AGAIN_MS = 60_000L

/** Right after joining a family, the service may not have heard of the person yet: this many more tries. */
private const val LATE_MEMBER_TRIES = 3

data class AssistantUiState(
    val conversation: Conversation = Conversation(),
    /** `null` until the service answers, or when it did not. */
    val start: AssistantStart? = null,
    val online: Boolean = true,
    /** Offline takes the field away only from who was not writing. */
    val isLockedOffline: Boolean = false,
    /** Name of the session, while the service does not say in whose name the assistant acts. */
    val sessionName: String? = null,
    /** The invite whose link is being read, to be shared. */
    val sharingInviteId: String? = null,
    /** Its link could not be read. */
    val isInviteLinkUnknown: Boolean = false,
    /** The person has no family: the entry of the app knows where to take them. */
    val hasNoFamily: Boolean = false,
) {
    val actorName: String? get() = start?.actingAs?.displayName ?: sessionName?.trim()?.substringBefore(' ')?.ifEmpty { null }
    val isFieldEnabled: Boolean get() = start?.isBlocked != true && !isLockedOffline
}

/** The conversation with the assistant (RF-IA-CONVERSA-001, -004, -006, -008, -010, -011, -012, -013 and -018). */
@HiltViewModel
class AssistantViewModel(
    private val gateway: AssistantGateway,
    private val connectivity: ConnectivityMonitor,
    private val session: SessionProvider,
    private val preferences: MemberPreferencesStore,
    private val createdFood: CreatedFood,
    private val ids: IdGenerator,
    initial: Conversation = Conversation(),
) : ViewModel() {
    @Inject constructor(gateway: AssistantGateway, connectivity: ConnectivityMonitor, session: SessionProvider, preferences: MemberPreferencesStore, createdFood: CreatedFood) :
        this(gateway, connectivity, session, preferences, createdFood, RandomUuidGenerator)

    private data class Own(val start: AssistantStart? = null, val isLockedOffline: Boolean = false, val hasNoFamily: Boolean = false, val sharingInviteId: String? = null, val isInviteLinkUnknown: Boolean = false)

    private val talk = Talk(gateway, viewModelScope, initial)
    private val own = MutableStateFlow(Own(isLockedOffline = !connectivity.online.value && !isWaitingToSend()))
    private val isVisible = MutableStateFlow(false)
    private val toShare = Channel<SharedInvite>(Channel.BUFFERED)
    private var startJob: Job? = null

    /** Invites whose link was read, for the share sheet of the device. */
    val shares: Flow<SharedInvite> = toShare.receiveAsFlow()

    /** What is in the field. Kept here and not in [uiState]: a text field must see each key at once. */
    var text by mutableStateOf("")
        private set

    val uiState: StateFlow<AssistantUiState> = combine(talk.conversation, own, connectivity.online, ::stateOf)
        .stateIn(viewModelScope, SharingStarted.Eagerly, stateOf(talk.conversation.value, own.value, connectivity.online.value))

    init {
        viewModelScope.launch {
            connectivity.online.drop(1).collect { online ->
                own.value = own.value.copy(isLockedOffline = !online && text.isBlank() && !isWaitingToSend())
                if (online) readStart()
            }
        }
        // The limit, a pause or the end of the person's time in the family may have come in the middle of the conversation.
        viewModelScope.launch {
            talk.conversation.map { it.lastRefusal }.distinctUntilChanged().filterNotNull().collect { readStart() }
        }
        // The assistant may have changed the language or the units, which are of the whole app.
        viewModelScope.launch {
            talk.conversation.map { it.done }.distinctUntilChanged().filter { it.isNotEmpty() }.collectLatest {
                preferences.refresh()
                delay(CAUGHT_UP_MS)
                preferences.refresh()
            }
        }
        // The barcode read is the request: the assistant looks for the food (RF-IA-CONVERSA-010).
        viewModelScope.launch {
            createdFood.scannedCode.filterNotNull().collect { code ->
                createdFood.codeTaken()
                if (talk.conversation.value.isBusy || !uiState.value.isFieldEnabled) write(code) else ask(code)
            }
        }
        // After a cut or a stop, the conversation is read again until the service has finished it (RF-IA-CONVERSA-013).
        viewModelScope.launch {
            combine(talk.conversation, connectivity.online, isVisible) { now, online, visible ->
                online && visible && now.outdated && now.conversationId != null && !now.isBusy
            }.distinctUntilChanged().collectLatest { isPending ->
                while (isPending) {
                    talk.reload()
                    delay(READ_AGAIN_MS)
                }
            }
        }
    }

    private fun stateOf(conversation: Conversation, own: Own, online: Boolean) =
        AssistantUiState(conversation, own.start, online, own.isLockedOffline, session.session.value?.displayName, own.sharingInviteId, own.isInviteLinkUnknown, own.hasNoFamily)

    private fun isWaitingToSend() = talk.conversation.value.messages.lastOrNull()?.state == MessageState.NotSent

    /** The screen shows: the limit, a pause or the person's role may have changed since the last visit. */
    fun onShown() {
        isVisible.value = true
        readStart()
    }

    fun onHidden() {
        isVisible.value = false
        startJob?.cancel()
    }

    private fun readStart() {
        if (!isVisible.value) return
        startJob?.cancel()
        startJob = viewModelScope.launch {
            var tries = 0
            while (true) {
                when (val answer = gateway.start()) {
                    is MfpResult.Success -> {
                        own.value = own.value.copy(start = answer.value, hasNoFamily = false)
                        if (!answer.value.isBlocked) return@launch
                        delay(CHECK_AGAIN_MS)
                    }
                    is MfpResult.Failure -> {
                        if (!answer.error.isNotInFamily) return@launch
                        if (tries == LATE_MEMBER_TRIES) {
                            own.value = own.value.copy(hasNoFamily = true)
                            return@launch
                        }
                        delay(1_000L shl tries++)
                    }
                }
            }
        }
    }

    fun write(value: String) {
        text = value
    }

    /** Sends what is in the field, and empties it. */
    fun send(request: String) {
        if (talk.conversation.value.isBusy || !uiState.value.isFieldEnabled || lengthOf(request) !in 1..MAX_MESSAGE_LENGTH) return
        ask(request)
        text = ""
    }

    fun suggest(suggestionId: String, label: String) = ask(label, suggestionId = suggestionId)

    /** The touch on a button of a question (RF-IA-CONVERSA-004). */
    fun choose(choice: Chosen, label: String) = ask(label, choice = choice)

    fun decide(pendingActionId: String, decision: Decision) = talk.decide(pendingActionId, decision)

    /** Asks again what [message] says, or answers. */
    fun retry(message: Message) {
        val request = requestOf(message) ?: return
        // The service never took it, or refused it before it began: the same request. Otherwise its answer already exists.
        val isSame = request.state == MessageState.NotSent || message.refuses != null
        ask(request.text, if (isSame) request.messageId else ids.newId(), choice = request.choice.takeIf { isSame })
    }

    private fun requestOf(message: Message): Message? =
        (if (message.role == Role.User) message else talk.conversation.value.requestOf(message))?.takeIf { it.text.isNotBlank() }

    /** The touch on "Compartilhar convite" (RF-IA-CONVERSA-010): only now is the link read. */
    fun shareInvite(inviteId: String) {
        if (own.value.sharingInviteId != null) return
        own.value = own.value.copy(sharingInviteId = inviteId)
        viewModelScope.launch {
            var answer = gateway.invite(inviteId)
            // An invite just made may not be there yet.
            if (answer is MfpResult.Failure) {
                delay(CAUGHT_UP_MS)
                answer = gateway.invite(inviteId)
            }
            own.value = own.value.copy(sharingInviteId = null, isInviteLinkUnknown = answer is MfpResult.Failure)
            if (answer is MfpResult.Success) toShare.send(answer.value)
        }
    }

    fun dismissUnknownLink() {
        own.value = own.value.copy(isInviteLinkUnknown = false)
    }

    fun stop() = talk.stop()

    /** "Nova conversa". What is in the field stays: it was not sent. */
    fun restart() = talk.restart()

    private fun ask(text: String, clientMessageId: String = ids.newId(), suggestionId: String? = null, choice: Chosen? = null) {
        val locale = if (Locale.getDefault().language == "pt") "pt-BR" else "en-US"
        talk.ask(AssistantRequest(text, clientMessageId, locale, suggestionId, choice))
    }
}

/** Characters as the person counts them: an emoji is one, as in the service. */
internal fun lengthOf(text: String): Int = text.trim().let { it.codePointCount(0, it.length) }

/** The last message, when the service refused the request or never got it. */
private val Conversation.lastRefusal: String?
    get() = messages.lastOrNull()?.let { last -> last.refuses ?: last.messageId.takeIf { last.state == MessageState.NotSent } }
