package com.myfamilypal.feature.assistant.domain

/** Most characters of one request (RN-IA-CONVERSA-016). */
const val MAX_MESSAGE_LENGTH = 2000

/** What the assistant is doing until it says or does something: a key of the catalog of texts. */
const val THINKING = "assistant.status.thinking"

/** A message comes in typed parts (ADR-0056): everything that is not text of the assistant is drawn by the app. */
sealed interface MessagePart {
    data class Text(val text: String) : MessagePart

    data class ToolStatus(val statusKey: String, val state: ToolState) : MessagePart

    data class ResultCard(
        val actionId: String,
        val domain: ActionDomain,
        val title: String,
        val meta: String? = null,
        /** Whose data it is, when not the person's. */
        val targetName: String? = null,
        val link: CardLink? = null,
    ) : MessagePart

    data class Notice(
        val kind: NoticeKind,
        val messageKey: String,
        val params: Map<String, String> = emptyMap(),
        val retry: Boolean = false,
    ) : MessagePart

    /** A part this version of the app does not draw yet: kept in its place, never shown. */
    data object Unknown : MessagePart
}

/** Where "Abrir" takes the person: a destination of the catalog and what to open there. */
data class CardLink(val destination: String, val entityId: String? = null)

enum class ToolState { Running, Done, Failed }

enum class ActionDomain { Family, Nutrition, Health }

enum class NoticeKind { Error, Limit, Unavailable, Interrupted, Permission, Safety, Expired, Attempts, Stale }

enum class Role { User, Assistant }

enum class MessageState { Complete, Streaming, Interrupted, Failed, NotSent }

data class Message(
    val messageId: String,
    val role: Role,
    val state: MessageState,
    val parts: List<MessagePart>,
    /** The request this notice refused. The service keeps neither of them, so sending again replaces both. */
    val refuses: String? = null,
) {
    val text: String get() = parts.filterIsInstance<MessagePart.Text>().joinToString("\n") { it.text }
}

/** What the service says while it answers, in order (CMD-SendMessage). */
sealed interface AnswerEvent {
    data class Started(val conversationId: String, val messageId: String) : AnswerEvent
    data class TextDelta(val messageId: String, val partIndex: Int, val delta: String) : AnswerEvent
    data class ToolStarted(val messageId: String, val statusKey: String) : AnswerEvent
    data class ToolFinished(val messageId: String) : AnswerEvent
    data class PartAdded(val messageId: String, val partIndex: Int, val part: MessagePart) : AnswerEvent
    data class Completed(val messageId: String, val interrupted: Boolean = false) : AnswerEvent
    data class Failed(val messageId: String, val notice: MessagePart.Notice) : AnswerEvent
}

/** The conversation as the person sees it, and what each event of an answer changes in it. */
data class Conversation(
    val conversationId: String? = null,
    val messages: List<Message> = emptyList(),
    /** What the assistant is doing until the next text or card: the key of a text of the catalog. */
    val activity: String? = null,
    /** What is on the screen may not be what was done (a cut, or "Parar"): the service has to be read again. */
    val outdated: Boolean = false,
) {
    /** An answer is on its way: nothing else can be asked (RF-IA-CONVERSA-011). */
    val isAnswering: Boolean get() = activity != null || answerInProgress != null

    /** The answer that "Parar" stops, once the service has said which one it is. */
    val answerInProgress: Message? get() = messages.find { it.role == Role.Assistant && it.state == MessageState.Streaming }

    /** The request answered by [answer], to ask again. */
    fun requestOf(answer: Message): Message? =
        messages.takeWhile { it.messageId != answer.messageId }.lastOrNull { it.role == Role.User }

    /** The request shows right away, before the service answers. Sending again puts it at the end instead of repeating it. */
    fun asked(clientMessageId: String, text: String): Conversation {
        val others = messages.filter { it.messageId != clientMessageId && it.refuses != clientMessageId }
        val request = Message(clientMessageId, Role.User, MessageState.Complete, listOf(MessagePart.Text(text)))
        return copy(messages = withoutFailedAttempt(others, text) + request, activity = THINKING)
    }

    /** The service never got the request: nothing was done (RN-IA-CONVERSA-017). */
    fun notSent(clientMessageId: String): Conversation =
        change(clientMessageId) { it.copy(state = MessageState.NotSent) }.copy(activity = null)

    /** The service no longer keeps the conversation: only what was never sent stays, to be sent again in a new one. */
    fun gone(): Conversation = Conversation(messages = messages.filter { it.state == MessageState.NotSent })

    /** A request the service had already taken, in a conversation the person deleted since: it goes away with it. */
    fun forgotten(clientMessageId: String): Conversation =
        copy(messages = messages.filter { it.messageId != clientMessageId }, activity = null)

    /** The answer stopped before its end: what arrived stays, marked as interrupted, even when nothing had arrived. */
    fun cut(): Conversation {
        val stopped = messages.map { if (it.state == MessageState.Streaming) it.copy(state = MessageState.Interrupted) else it }
        val request = messages.lastOrNull()?.takeIf { it.role == Role.User }
        val mark = request?.let { Message(cutId(it.messageId), Role.Assistant, MessageState.Interrupted, emptyList()) }
        return copy(messages = stopped + listOfNotNull(mark), activity = null, outdated = true)
    }

    /**
     * What the service keeps, plus what only this screen knows: requests that were not sent or were refused. While the
     * service is still writing the answer that was cut here, nothing changes on the screen.
     */
    fun readAgain(stored: Conversation): Conversation {
        if (stored.messages.any { it.state == MessageState.Streaming }) return this
        val refused = messages.mapNotNull { it.refuses }.toSet()
        val onlyHere = messages.filter { it.state == MessageState.NotSent || it.refuses != null || it.messageId in refused }
        return stored.copy(messages = stored.messages + onlyHere)
    }

    fun received(event: AnswerEvent): Conversation = when (event) {
        is AnswerEvent.Started -> started(event)
        is AnswerEvent.TextDelta -> change(event.messageId) { message ->
            val before = (message.parts.getOrNull(event.partIndex) as? MessagePart.Text)?.text.orEmpty()
            message.copy(parts = message.parts.put(event.partIndex, MessagePart.Text(before + event.delta)))
        }.copy(activity = null)
        is AnswerEvent.ToolStarted -> copy(activity = event.statusKey)
        is AnswerEvent.ToolFinished -> copy(activity = THINKING)
        is AnswerEvent.PartAdded ->
            if (has(event.messageId)) change(event.messageId) { it.copy(parts = it.parts.put(event.partIndex, event.part)) }
            // Before a refusal, which has no start: the emergency notice comes even when nothing is answered (RN-IA-LIMITES-017).
            else copy(messages = messages + refusal(event.messageId, MessageState.Streaming, emptyList<MessagePart>().put(event.partIndex, event.part)))
        is AnswerEvent.Completed -> change(event.messageId) {
            it.copy(state = if (event.interrupted) MessageState.Interrupted else MessageState.Complete)
        }.copy(activity = null)
        is AnswerEvent.Failed ->
            if (has(event.messageId)) change(event.messageId) { it.copy(state = MessageState.Failed, parts = it.parts + event.notice) }.copy(activity = null)
            // Refused before it began (limit, pause, too many requests): the notice is the whole answer.
            else copy(messages = messages + refusal(event.messageId, MessageState.Failed, listOf(event.notice)), activity = null)
    }

    /** The same request sent twice gets the same answer from the start: it takes the place of what was there. */
    private fun started(event: AnswerEvent.Started): Conversation {
        val replaced = messages.find { it.messageId == event.messageId }
        val before = replaced?.let(::requestOf)
        val askedAgain = before != null && before.messageId != messages.lastOrNull { it.role == Role.User }?.messageId
        val others = messages.filter { it != replaced && !(askedAgain && it == before) }
        return copy(
            conversationId = event.conversationId,
            messages = others + Message(event.messageId, Role.Assistant, MessageState.Streaming, emptyList()),
        )
    }

    private fun refusal(messageId: String, state: MessageState, parts: List<MessagePart>) =
        Message(messageId, Role.Assistant, state, parts, refuses = messages.lastOrNull { it.role == Role.User }?.messageId)

    private fun has(messageId: String) = messages.any { it.messageId == messageId }

    private fun change(messageId: String, update: (Message) -> Message): Conversation =
        copy(messages = messages.map { if (it.messageId == messageId) update(it) else it })

    companion object {
        /** Id of the mark left by an answer cut before it began. */
        fun cutId(clientMessageId: String): String = "$clientMessageId:cut"
    }
}

/** Failures after which something may have been done with no card, such as a workout that started. */
private val MAY_HAVE_CHANGED = setOf(NoticeKind.Attempts, NoticeKind.Unavailable)

/**
 * The same asked again after an attempt that did nothing: the service puts the new one in its place, and so does the
 * screen. When something may have been done, the service says whether it takes the place, with the id of its answer.
 */
private fun withoutFailedAttempt(messages: List<Message>, text: String): List<Message> {
    val (request, answer) = messages.takeLast(2).takeIf { it.size == 2 } ?: return messages
    val didNothing = request.role == Role.User && answer.state == MessageState.Failed && answer.refuses == null && answer.parts.all {
        it is MessagePart.Text || (it is MessagePart.Notice && it.kind !in MAY_HAVE_CHANGED)
    }
    return if (didNothing && request.parts.all { it is MessagePart.Text } && request.text == text) messages.dropLast(2) else messages
}

/** Parts may be skipped by index (a card between two texts): the gap is held by an unknown part until its own arrives. */
private fun List<MessagePart>.put(index: Int, part: MessagePart): List<MessagePart> {
    val next = toMutableList()
    while (next.size <= index) next += MessagePart.Unknown
    next[index] = part
    return next
}
