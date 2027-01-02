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
import com.myfamilypal.core.navigation.AssistantField
import com.myfamilypal.core.navigation.CreatedFood
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.networking.ConnectivityMonitor
import com.myfamilypal.feature.assistant.application.Coach
import com.myfamilypal.feature.assistant.application.CoachNotice
import com.myfamilypal.feature.assistant.application.CoachState
import com.myfamilypal.feature.assistant.application.OpenTalk
import com.myfamilypal.feature.assistant.application.Talk
import com.myfamilypal.feature.assistant.domain.AssistantGateway
import com.myfamilypal.feature.assistant.domain.AssistantRequest
import com.myfamilypal.feature.assistant.domain.AssistantStart
import com.myfamilypal.feature.assistant.domain.Chosen
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.Decision
import com.myfamilypal.feature.assistant.domain.Dictation
import com.myfamilypal.feature.assistant.domain.DictationEnd
import com.myfamilypal.feature.assistant.domain.Feedback
import com.myfamilypal.feature.assistant.domain.MAX_MESSAGE_LENGTH
import com.myfamilypal.feature.assistant.domain.Message
import com.myfamilypal.feature.assistant.domain.MessageState
import com.myfamilypal.feature.assistant.domain.Photo
import com.myfamilypal.feature.assistant.domain.ReducePhoto
import com.myfamilypal.feature.assistant.domain.ReducedPhoto
import com.myfamilypal.feature.assistant.domain.SharedInvite
import com.myfamilypal.feature.assistant.domain.WorkoutOnDevice
import com.myfamilypal.feature.assistant.domain.isNotInFamily
import com.myfamilypal.feature.assistant.domain.joined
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
    val photo: PhotoDraft = PhotoDraft(),
    val dictation: DictationState = DictationState.None,
    /** The person has no family: the entry of the app knows where to take them. */
    val hasNoFamily: Boolean = false,
    /** The workout in progress, beside the conversation. */
    val coach: CoachState = CoachState(),
    /** The person came to write: the focus goes to the field as soon as it can. */
    val wantsField: Boolean = false,
    /** The conversation came from the history: there is a way back to it. */
    val isResumed: Boolean = false,
) {
    val actorName: String? get() = start?.actingAs?.displayName ?: sessionName?.trim()?.substringBefore(' ')?.ifEmpty { null }
    val isFieldEnabled: Boolean get() = start?.isBlocked != true && !isLockedOffline
    val takesPhotos: Boolean get() = start?.takesPhotos == true
}

/** The photo of the next message (RF-IA-CONVERSA-014). */
data class PhotoDraft(
    val photo: Photo? = null,
    /** Being reduced: the message waits for it. */
    val isPreparing: Boolean = false,
    /** Why the last one chosen did not come. */
    val problem: PhotoProblem? = null,
)

/** The microphone of the field (RF-IA-CONVERSA-015). */
enum class DictationState {
    /** The device does not understand the language of the app: there is no button. */
    None,
    Ready,
    Listening,

    /** The person did not allow the microphone. */
    Denied,
}

enum class PhotoProblem { NotAccepted, Unreadable }

/** The conversation with the assistant (RF-IA-CONVERSA-001, -004, -005, -006, -008 to -015, -017 and -018). */
@HiltViewModel
class AssistantViewModel(
    private val gateway: AssistantGateway,
    private val connectivity: ConnectivityMonitor,
    private val session: SessionProvider,
    private val preferences: MemberPreferencesStore,
    private val createdFood: CreatedFood,
    private val reducePhoto: ReducePhoto,
    private val dictation: Dictation,
    private val workouts: WorkoutOnDevice,
    private val ids: IdGenerator,
    initial: Conversation = Conversation(),
    private val field: AssistantField = AssistantField(),
    private val open: OpenTalk = OpenTalk(),
) : ViewModel() {
    @Inject constructor(gateway: AssistantGateway, connectivity: ConnectivityMonitor, session: SessionProvider, preferences: MemberPreferencesStore, createdFood: CreatedFood, reducePhoto: ReducePhoto, dictation: Dictation, workouts: WorkoutOnDevice, field: AssistantField, open: OpenTalk) :
        this(gateway, connectivity, session, preferences, createdFood, reducePhoto, dictation, workouts, RandomUuidGenerator, field = field, open = open)

    private data class Own(val start: AssistantStart? = null, val isLockedOffline: Boolean = false, val hasNoFamily: Boolean = false, val sharingInviteId: String? = null, val isInviteLinkUnknown: Boolean = false, val photo: PhotoDraft = PhotoDraft(), val dictation: DictationState = DictationState.None, val wantsField: Boolean = false, val isResumed: Boolean = false)

    private val talk = Talk(gateway, viewModelScope, initial)
    private val toTell = Channel<CoachNotice>(Channel.BUFFERED)

    /** The workout in progress: its touches never go through the assistant (RN-IA-TREINO-005). */
    val coach = Coach(workouts, viewModelScope, notify = { toTell.trySend(it) }, onDone = talk::workoutSaved, onSent = talk::workoutSent, report = gateway::reportAction)

    /** What to say over the conversation about the workout. */
    val notices: Flow<CoachNotice> = toTell.receiveAsFlow()
    private val own = MutableStateFlow(Own(isLockedOffline = !connectivity.online.value && !isWaitingToSend()))
    private val isVisible = MutableStateFlow(false)
    private val toShare = Channel<SharedInvite>(Channel.BUFFERED)
    private var startJob: Job? = null
    private var photoJob: Job? = null

    /** Invites whose link was read, for the share sheet of the device. */
    val shares: Flow<SharedInvite> = toShare.receiveAsFlow()

    /** What is in the field. Kept here and not in [uiState]: a text field must see each key at once. */
    var text by mutableStateOf("")
        private set

    /** Some of what is in the field was said. */
    private var isDictated = false

    /** The touch being answered: how to stop it. Whatever comes from an older one is ignored. */
    private var hearing: Hearing? = null
    private class Hearing {
        var stop: () -> Unit = {}
        var isStoppedByTouch = false
    }

    val uiState: StateFlow<AssistantUiState> = combine(talk.conversation, own, connectivity.online, coach.current, ::stateOf)
        .stateIn(viewModelScope, SharingStarted.Eagerly, stateOf(talk.conversation.value, own.value, connectivity.online.value, coach.current.value))

    init {
        coach.begin(initial)
        // Before the conversation is followed: what a resumed one asked of the workout is not done again.
        viewModelScope.launch {
            open.asked.filterNotNull().collect { change ->
                open.taken()
                when (change) {
                    OpenTalk.Change.StartNew -> restart()
                    OpenTalk.Change.Stay -> own.value = own.value.copy(isResumed = true)
                    is OpenTalk.Change.Resume -> if (change.userId == session.session.value?.userId) resume(change.stored)
                }
            }
        }
        viewModelScope.launch { talk.conversation.map { it.conversationId }.distinctUntilChanged().collect { open.conversationId = it } }
        viewModelScope.launch { talk.conversation.collect(coach::follow) }
        viewModelScope.launch {
            connectivity.online.drop(1).collect { online ->
                own.value = own.value.copy(isLockedOffline = !online && text.isBlank() && own.value.photo.photo == null && !isWaitingToSend())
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

    private fun stateOf(conversation: Conversation, own: Own, online: Boolean, coach: CoachState) =
        AssistantUiState(conversation, own.start, online, own.isLockedOffline, session.session.value?.displayName, own.sharingInviteId, own.isInviteLinkUnknown, own.photo, own.dictation, own.hasNoFamily, coach, own.wantsField, own.isResumed)

    private fun isWaitingToSend() = talk.conversation.value.messages.lastOrNull()?.state == MessageState.NotSent

    /** The screen shows: the limit, a pause or the person's role may have changed since the last visit. */
    fun onShown() {
        isVisible.value = true
        coach.onVisible(true)
        if (field.take()) own.value = own.value.copy(wantsField = true)
        readStart()
        // The person may have been to the settings, to bring a language to the device. A refusal stays until the next touch:
        // the answer to the question of the system comes right before the screen shows again.
        viewModelScope.launch {
            val understands = dictation.understands(appLocaleTag())
            val now = own.value.dictation
            if (!understands && hearing == null) own.value = own.value.copy(dictation = DictationState.None)
            else if (understands && now == DictationState.None) own.value = own.value.copy(dictation = DictationState.Ready)
        }
    }

    fun fieldFocused() {
        own.value = own.value.copy(wantsField = false)
    }

    fun onHidden() {
        fieldFocused()
        isVisible.value = false
        coach.onVisible(false)
        endDictation()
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

    /** The hand has the last word: what is still being said does not write over it. */
    fun write(value: String) {
        endDictation()
        text = value
        if (value.isEmpty()) isDictated = false
    }

    /** The touch on the microphone. The text appears while the person speaks, and stays in the field to be reviewed. */
    fun dictate(isAllowed: Boolean) {
        if (!isAllowed) {
            own.value = own.value.copy(dictation = DictationState.Denied)
            return
        }
        if (hearing != null || !uiState.value.isFieldEnabled) return
        val mine = Hearing()
        val before = text
        hearing = mine
        own.value = own.value.copy(dictation = DictationState.Listening)
        mine.stop = dictation.listen(
            appLocaleTag(),
            onText = { said ->
                if (hearing === mine) {
                    text = joined(before, said)
                    isDictated = true
                }
            },
            onEnd = { reason ->
                if (hearing === mine) {
                    hearing = null
                    // With the hands on the weights, the end of the speech is the touch on "Enviar" (RN-IA-CONVERSA-020).
                    // Who touches "Parar de ouvir" wants to review it first.
                    if (reason == DictationEnd.Ended && !mine.isStoppedByTouch && text != before && coach.current.value.isWorkoutMode) send(text.trim())
                    own.value = own.value.copy(
                        dictation = when (reason) {
                            DictationEnd.Denied -> DictationState.Denied
                            DictationEnd.Unsupported -> DictationState.None
                            DictationEnd.Ended, DictationEnd.Interrupted -> DictationState.Ready
                        },
                    )
                }
            },
        )
    }

    /** "Parar de ouvir": what was already said still comes, and the end is told by the device. */
    fun stopDictation() {
        val mine = hearing ?: return
        mine.isStoppedByTouch = true
        mine.stop()
    }

    /** Nothing said from here on reaches the field. */
    private fun endDictation() {
        val mine = hearing ?: return
        hearing = null
        mine.stop()
        own.value = own.value.copy(dictation = DictationState.Ready)
    }

    override fun onCleared() {
        endDictation()
        open.conversationId = null
    }

    /** The photo chosen on the device, by its address there. The last one chosen is the one that counts. */
    fun pickPhoto(address: String) {
        photoJob?.cancel()
        own.value = own.value.copy(photo = PhotoDraft(isPreparing = true))
        photoJob = viewModelScope.launch {
            val draft = when (val reduced = reducePhoto(address)) {
                is ReducedPhoto.Ready -> PhotoDraft(reduced.photo)
                ReducedPhoto.NotAccepted -> PhotoDraft(problem = PhotoProblem.NotAccepted)
                ReducedPhoto.Unreadable -> PhotoDraft(problem = PhotoProblem.Unreadable)
            }
            own.value = own.value.copy(photo = draft)
        }
    }

    fun removePhoto() {
        photoJob?.cancel()
        own.value = own.value.copy(photo = PhotoDraft())
    }

    /** Sends what is in the field, with its photo, and empties it. */
    fun send(request: String) {
        val draft = own.value.photo
        val shortest = if (draft.photo != null) 0 else 1
        if (draft.isPreparing || talk.conversation.value.isBusy || !uiState.value.isFieldEnabled || lengthOf(request) !in shortest..MAX_MESSAGE_LENGTH) return
        endDictation()
        ask(request, photo = draft.photo, isDictated = isDictated)
        removePhoto()
        write("")
    }

    fun suggest(suggestionId: String, label: String) = ask(label, suggestionId = suggestionId)

    /** The touch on a button of a question (RF-IA-CONVERSA-004). */
    fun choose(choice: Chosen, label: String) = ask(label, choice = choice)

    fun decide(pendingActionId: String, decision: Decision) = talk.decide(pendingActionId, decision)

    fun undo(actionId: String) = talk.undo(actionId)

    fun rate(messageId: String, feedback: Feedback) = talk.rate(messageId, feedback)

    /** Asks again what [message] says, or answers. */
    fun retry(message: Message) {
        val request = talk.conversation.value.toAskAgain(message) ?: return
        // The service never took it, or refused it before it began: the same request. Otherwise its answer already exists.
        val isSame = request.state == MessageState.NotSent || message.refuses != null
        ask(request.text, if (isSame) request.messageId else ids.newId(), choice = request.choice.takeIf { isSame }, photo = request.photo, isDictated = request.isDictated)
    }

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
    fun restart() {
        talk.restart()
        coach.forget()
        forgetPhotoProblem()
        own.value = own.value.copy(isResumed = false)
    }

    /** Goes on with a conversation of the history (RF-IA-CONVERSA-009). */
    private fun resume(stored: Conversation) {
        coach.resume(stored)
        talk.resume(stored)
        forgetPhotoProblem()
        own.value = own.value.copy(isResumed = true)
    }

    /** Another request was made: why the last photo did not come is no longer of now. */
    private fun forgetPhotoProblem() {
        own.value = own.value.copy(photo = own.value.photo.copy(problem = null))
    }

    /** The name of a workout without one, in the language of the screen: it goes with what is asked in the workout mode. */
    var freeWorkoutName: String = ""

    /** "Como fazer" of the panel. */
    fun askInWorkout(request: String) = ask(request)

    private fun ask(text: String, clientMessageId: String = ids.newId(), suggestionId: String? = null, choice: Chosen? = null, photo: Photo? = null, isDictated: Boolean = false) {
        forgetPhotoProblem()
        talk.ask(AssistantRequest(text, clientMessageId, appLocaleTag(), suggestionId, choice, photo, isDictated, coach.context(freeWorkoutName)))
    }
}

/** The languages of the app. */
private fun appLocaleTag(): String = if (Locale.getDefault().language == "pt") "pt-BR" else "en-US"

/** Characters as the person counts them: an emoji is one, as in the service. */
internal fun lengthOf(text: String): Int = text.trim().let { it.codePointCount(0, it.length) }

/** The last message, when the service refused the request or never got it. */
private val Conversation.lastRefusal: String?
    get() = messages.lastOrNull()?.let { last -> last.refuses ?: last.messageId.takeIf { last.state == MessageState.NotSent } }
