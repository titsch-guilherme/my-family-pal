package com.myfamilypal.feature.assistant.application

import com.myfamilypal.feature.assistant.domain.Conversation
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/** What the list of conversations asks of the one on the screen of the assistant, which is another screen. Asked once, taken once. */
class OpenTalk {
    sealed interface Change {
        data object StartNew : Change

        /** [userId]: whose it is. It is for no one else who signs in on this device. */
        data class Resume(val userId: String?, val stored: Conversation) : Change

        /** It is already there, maybe with an answer still arriving. */
        data object Stay : Change
    }

    /** The conversation on the screen, once the service has given it an id. */
    var conversationId: String? = null

    private val waiting = MutableStateFlow<Change?>(null)
    val asked: StateFlow<Change?> = waiting.asStateFlow()

    fun ask(change: Change) {
        waiting.value = change
    }

    fun taken() {
        waiting.value = null
    }
}
