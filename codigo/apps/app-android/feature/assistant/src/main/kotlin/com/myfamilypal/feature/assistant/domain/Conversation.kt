package com.myfamilypal.feature.assistant.domain

import java.time.Instant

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
        /** Only a simple record has it (RN-IA-CONVERSA-006). */
        val undo: Undo? = null,
    ) : MessagePart {
        /** Available only until [until]. */
        data class Undo(val state: UndoState, val until: Instant? = null)
    }

    data class Notice(
        val kind: NoticeKind,
        val messageKey: String,
        val params: Map<String, String> = emptyMap(),
        val retry: Boolean = false,
    ) : MessagePart

    /** A change waiting for the touch of the person (RF-IA-LIMITES-005). Everything it says comes from the service. */
    data class Confirmation(
        override val pendingActionId: String,
        /** Reinforced: it cannot be undone. */
        val isReinforced: Boolean,
        val titleKey: String,
        val titleParams: Map<String, String> = emptyMap(),
        val details: List<Detail>,
        val consequenceKey: String? = null,
        val confirmLabelKey: String,
        val actor: String,
        override val state: CardState,
        override val expiresAt: Instant? = null,
    ) : Card {
        data class Detail(val labelKey: String, val value: String)

        override fun withState(state: CardState) = copy(state = state)
    }

    /** Something the assistant put together, to be reviewed before it is saved (ADR-0054). It shows all that will be saved. */
    data class Proposal(
        override val pendingActionId: String,
        val kind: ProposalKind,
        val title: String,
        val subtitle: String? = null,
        /** For whom it is, when not the person. */
        val targetName: String? = null,
        val items: List<ProposalItem>,
        val total: String? = null,
        val noticeKey: String? = null,
        val hasNoticeEmphasis: Boolean = false,
        /** False while an item has to be solved first (RN-IA-RECEITA-003). */
        val isSaveEnabled: Boolean,
        override val state: CardState,
        override val expiresAt: Instant? = null,
        val link: CardLink? = null,
    ) : Card {
        override fun withState(state: CardState) = copy(state = state)
    }

    /** Buttons of a question about which member or item (RF-IA-CONVERSA-004). */
    data class Choice(val choiceId: String, val options: List<Option>, val selectedOptionId: String? = null) : MessagePart {
        data class Option(val optionId: String, val label: String)
    }

    /** A button to the screen of something the assistant never does itself (RF-IA-LIMITES-004). */
    data class OpenScreen(val link: CardLink) : MessagePart

    /** "Abrir treino completo": what the panel does not do is on the workout screen (RF-IA-TREINO-006). */
    data object OpenWorkout : MessagePart

    /**
     * The data of a query, drawn as on the screens of the app (RF-IA-CONVERSA-016). Every value on it comes from the
     * service, already written in the language of the app.
     */
    data class View(
        val kind: ViewKind,
        val title: String,
        val subtitle: String? = null,
        /** Whose data it is, when not the person's. */
        val target: ViewTarget? = null,
        val stats: List<ViewStat> = emptyList(),
        val rows: List<ViewRow> = emptyList(),
        val tags: List<String> = emptyList(),
        val steps: List<String> = emptyList(),
        /** The line of a measure, from the oldest value. */
        val series: List<Double> = emptyList(),
        /** A workout finished without a connection (RN-IA-TREINO-013). */
        val isNotSynced: Boolean = false,
        /** Text in place of the data when there is none. */
        val emptyKey: String? = null,
        val link: CardLink? = null,
        /** The workout that "Começar treino" starts. */
        val startsWorkoutId: String? = null,
    ) : MessagePart

    /** A button for what only the person does: nothing leaves the device before the touch (RF-IA-CONVERSA-010). */
    data class ShareInvite(val inviteId: String) : MessagePart

    /** A photo went with the request. The service reads it once and deletes it: only this mark stays (RF-IA-CONVERSA-014). */
    data object Attachment : MessagePart

    /** Asks for a photo, by the same way of the button of the field (RF-IA-RECEITA-001). */
    data object PickPhoto : MessagePart

    /** Opens the reader of barcodes; the code read is the next request (RF-IA-CONVERSA-010). */
    data object OpenScanner : MessagePart

    /**
     * What the assistant asks of the workout, which lives on this device (ADR-0065). The app applies it once, over the
     * revision the answer was made for.
     */
    data class SessionAction(
        val sessionId: String,
        val sessionRevision: Int,
        val action: Action,
        /** With [Action.Start]; `null` starts a free one. */
        val workoutId: String? = null,
        val target: ViewTarget? = null,
        /** With [Action.LogSet]. */
        val set: SaidSet? = null,
        val titleKey: String,
        val titleParams: Map<String, String> = emptyMap(),
        val meta: String? = null,
        /** What the phone that heard it told the service; `null` when it told nothing. */
        val told: Told? = null,
    ) : MessagePart {
        enum class Action { Start, LogSet, Finish, Discard }

        /** The workout had changed and nothing was done, the phone could not do it, or the person undid it. */
        enum class Told { Stale, Failed, Undone }

        companion object {
            fun key(messageId: String, partIndex: Int): String = "$messageId/$partIndex"
        }
    }

    /** The workout saved on the panel. Only this screen says so: the service keeps no message of it (RF-IA-TREINO-007). */
    data class WorkoutSaved(val summary: WorkoutDone) : MessagePart

    /** What waits for a touch of the person: a [Confirmation] or a [Proposal]. */
    sealed interface Card : MessagePart {
        val pendingActionId: String
        val state: CardState
        val expiresAt: Instant?
        fun withState(state: CardState): Card
    }

    /** A part this version of the app does not draw yet: kept in its place, never shown. */
    data object Unknown : MessagePart
}

/** Where "Abrir" takes the person: a destination of the catalog and what to open there. */
data class CardLink(val destination: String, val entityId: String? = null)

/** [Done] is confirmed, or saved; [Rejected] is cancelled, or discarded. */
enum class CardState { Pending, Done, Rejected, Expired, Superseded }

enum class ProposalKind { WorkoutPlan, MealLog, Recipe }

data class ProposalItem(val title: String, val detail: String? = null, val flag: ProposalFlag? = null, val lines: List<String> = emptyList())

enum class ProposalFlag { DefaultMeasure, NotFound, NoQuantity, Restriction }

enum class ViewKind { DaySummary, WeekMenu, TodaysWorkout, ExerciseGuide, WorkoutSummary, MeasureTrend }

data class ViewTarget(val memberId: String, val name: String)

data class ViewStat(val labelKey: String, val value: String, val goal: String? = null, val ratio: Float = 0f, val tone: ViewTone? = null)

enum class ViewTone { Energy, Carbs, Protein, Fat, Record }

data class ViewRow(val title: String, val detail: String? = null, val trailing: String? = null, val state: ViewRowState? = null)

enum class ViewRowState { Done, Pending, Skipped, Record }

enum class UndoState { Available, Done, Expired }

/** What the service made of "Desfazer". */
enum class UndoResult { Done, Expired, Refused }

/** What the person says of an answer (RF-IA-CONVERSA-017). */
enum class Rating { Helped, NotHelped }

enum class RatingReason { NotUnderstood, WrongInformation, UnrequestedAction, Other }

/** Without [rating], takes back what was said. The conversation goes to the team only with [sharesConversation]. */
data class Feedback(val rating: Rating? = null, val reason: RatingReason? = null, val sharesConversation: Boolean? = null)

enum class Decision { Confirm, Reject }

/** What the service made of a touch on a card. */
enum class Resolution { Done, Rejected, Expired, Failed }

/** The touch on one of the buttons of a [MessagePart.Choice]. */
data class Chosen(val choiceId: String, val optionId: String)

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
    /** This request was a touch on a button: sent again, it still is. */
    val choice: Chosen? = null,
    /** The photo of this request, while this screen is open: what is shown, and what is sent again. */
    val photo: Photo? = null,
    /** This request was said, not typed. */
    val isDictated: Boolean = false,
    val rating: Rating? = null,
) {
    /** A finished answer that leaves nothing for the person to decide and gives no bad news (RN-IA-CONVERSA-022). */
    val canBeRated: Boolean
        get() = role == Role.Assistant && state == MessageState.Complete && parts.isNotEmpty() && !isWorkoutSaved &&
            parts.none { it is MessagePart.Notice || it is MessagePart.Choice || (it is MessagePart.Card && it.state == CardState.Pending) }

    val hasPhoto: Boolean get() = MessagePart.Attachment in parts

    val isWorkoutSaved: Boolean get() = parts.singleOrNull() is MessagePart.WorkoutSaved

    val text: String get() = parts.filterIsInstance<MessagePart.Text>().joinToString("\n") { it.text }

    /** The proposal that was not saved, there for another touch: the notice of the same message says so (ADR-0054). */
    val unsavedProposal: MessagePart.Proposal? get() = parts.filterIsInstance<MessagePart.Proposal>().find { it.state == CardState.Pending }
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
    /** Card whose touch is on its way to the service. */
    val deciding: String? = null,
    /** Card being undone: the id of its action. */
    val undoing: String? = null,
    /** Card the service did not undo, until another try. */
    val notUndone: String? = null,
    /** Answer whose rating did not reach the service. */
    val notRated: String? = null,
) {
    /** Something is on its way to the service: nothing else can be asked. */
    val isBusy: Boolean get() = isAnswering || isChanging

    /** The touch on a card is on its way. */
    val isChanging: Boolean get() = deciding != null || undoing != null

    /** An answer is on its way: nothing else can be asked (RF-IA-CONVERSA-011). */
    val isAnswering: Boolean get() = activity != null || answerInProgress != null

    /** The answer that "Parar" stops, once the service has said which one it is. */
    val answerInProgress: Message? get() = messages.find { it.role == Role.Assistant && it.state == MessageState.Streaming }

    /** What the assistant did in the conversation on the screen: it changes each time something more is done, or undone. */
    val done: List<Pair<String, Boolean>>
        get() = messages.flatMap { message -> message.parts.filterIsInstance<MessagePart.ResultCard>().map { it.actionId to (it.undo?.state == UndoState.Done) } }

    /** The request answered by [answer], to ask again. */
    fun requestOf(answer: Message): Message? =
        messages.takeWhile { it.messageId != answer.messageId }.lastOrNull { it.role == Role.User }

    /** What [message] says, or answers, when it can be asked again. A photo sent from elsewhere is not here, nor on the service. */
    fun toAskAgain(message: Message): Message? =
        (if (message.role == Role.User) message else requestOf(message))?.takeIf { it.text.isNotBlank() || it.photo != null }

    /** The request shows right away, before the service answers. Sending again puts it at the end instead of repeating it. */
    fun asked(clientMessageId: String, text: String, choice: Chosen? = null, photo: Photo? = null, isDictated: Boolean = false): Conversation {
        // Another request takes the place of a change still to be confirmed.
        val others = (if (choice == null) this else chosen(choice)).withCards(CardState.Superseded).messages.filter { it.messageId != clientMessageId && it.refuses != clientMessageId }
        val parts = listOfNotNull(MessagePart.Attachment.takeIf { photo != null }, MessagePart.Text(text).takeIf { text.isNotEmpty() })
        val request = Message(clientMessageId, Role.User, MessageState.Complete, parts, choice = choice, photo = photo, isDictated = isDictated)
        return copy(messages = (if (photo != null) others else withoutFailedAttempt(others, text)) + request, activity = THINKING)
    }

    private fun chosen(choice: Chosen): Conversation = changeParts { part ->
        if (part is MessagePart.Choice && part.choiceId == choice.choiceId) part.copy(selectedOptionId = choice.optionId) else part
    }

    /** Closes the pending cards: the one with the id, or all of them. */
    private fun withCards(state: CardState, pendingActionId: String? = null): Conversation = changeParts { part ->
        if (part is MessagePart.Card && part.state == CardState.Pending && (pendingActionId ?: part.pendingActionId) == part.pendingActionId) part.withState(state) else part
    }

    /** What the service made of the touch on the card. `null`: no answer came back, and only reading again tells. */
    fun decided(resolution: Resolution?): Conversation {
        val next = copy(deciding = null, outdated = true)
        return when (resolution) {
            null -> next
            Resolution.Done -> next.withCards(CardState.Done, deciding)
            Resolution.Rejected -> next.withCards(CardState.Rejected, deciding)
            Resolution.Expired -> next.withCards(CardState.Expired, deciding)
            // A proposal waits for another touch (ADR-0054). A change was confirmed: what went wrong comes in the messages.
            Resolution.Failed -> if (messages.any { it.unsavedProposal?.pendingActionId == deciding }) next else next.withCards(CardState.Done, deciding)
        }
    }

    fun undoing(actionId: String): Conversation = copy(undoing = actionId, notUndone = null)

    /** What the service made of "Desfazer". `null`: no answer came back, and only reading again tells. */
    fun undone(result: UndoResult?): Conversation {
        val next = copy(undoing = null)
        return when (result) {
            null -> next.copy(outdated = true)
            UndoResult.Refused -> next.copy(notUndone = undoing)
            UndoResult.Done, UndoResult.Expired -> next.changeParts { part ->
                if (part !is MessagePart.ResultCard || part.actionId != undoing) part
                else part.copy(undo = MessagePart.ResultCard.Undo(if (result == UndoResult.Done) UndoState.Done else UndoState.Expired))
            }
        }
    }

    fun rated(messageId: String, rating: Rating?): Conversation = change(messageId) { it.copy(rating = rating) }.copy(notRated = null)

    /**
     * Once the request is answered, a proposal it replaced without an adjustment has expired instead (RN-IA-PLANOS-006):
     * the service says the same when it is read again.
     */
    private fun withoutAdjustment(): Conversation = copy(
        messages = messages.mapIndexed { index, message ->
            message.copy(
                parts = message.parts.map { part ->
                    if (part !is MessagePart.Proposal || part.state != CardState.Superseded) return@map part
                    val isAdjusted = messages.drop(index + 1).any { later -> later.parts.any { it is MessagePart.Proposal && it.kind == part.kind } }
                    if (isAdjusted) part else part.copy(state = CardState.Expired)
                },
            )
        },
    )

    /** The service never got the request: nothing was done (RN-IA-CONVERSA-017). */
    fun notSent(clientMessageId: String): Conversation =
        change(clientMessageId) { it.copy(state = MessageState.NotSent) }.copy(activity = null)

    /** The service no longer keeps the conversation: only what was never sent stays, to be sent again in a new one. */
    fun gone(): Conversation = Conversation(messages = messages.filter { it.state == MessageState.NotSent })

    /** A request the service had already taken, in a conversation the person deleted since: it goes away with it. */
    fun forgotten(clientMessageId: String): Conversation =
        copy(messages = messages.filter { it.messageId != clientMessageId }, activity = null)

    /**
     * The answer stopped before its end: what arrived stays, marked as interrupted, even when nothing had arrived. A workout
     * saved on the panel meanwhile is no answer: the mark goes before it, right after the request.
     */
    fun cut(): Conversation {
        val stopped = messages.map { if (it.state == MessageState.Streaming) it.copy(state = MessageState.Interrupted) else it }
        val last = messages.indexOfLast { !it.isWorkoutSaved }
        val request = messages.getOrNull(last)?.takeIf { it.role == Role.User }
        val mark = request?.let { Message(cutId(it.messageId), Role.Assistant, MessageState.Interrupted, emptyList()) }
        return copy(messages = stopped.take(last + 1) + listOfNotNull(mark) + stopped.drop(last + 1), activity = null, outdated = true)
    }

    /**
     * What the service keeps, plus what only this screen knows: requests that were not sent or were refused. While the
     * service is still writing the answer that was cut here, nothing changes on the screen.
     */
    fun readAgain(stored: Conversation): Conversation {
        if (stored.messages.any { it.state == MessageState.Streaming }) return this
        val refused = messages.mapNotNull { it.refuses }.toSet()
        val saved = messages.filter { it.isWorkoutSaved }
        val onlyHere = messages.filter { it.state == MessageState.NotSent || it.refuses != null || it.messageId in refused }
        return stored.copy(messages = stored.messages.withPhotos(messages - onlyHere.toSet() - saved.toSet()).withSaved(saved) + onlyHere)
    }

    /** Each workout saved here goes back after the answer it followed, or to the end. */
    private fun List<Message>.withSaved(saved: List<Message>): List<Message> = saved.fold(this) { all, message ->
        val before = messages.takeWhile { it != message }.lastOrNull { it.role == Role.Assistant }?.messageId
        val at = all.indexOfFirst { it.messageId == before }
        if (at < 0) all + message else all.take(at + 1) + message + all.drop(at + 1)
    }

    /** [sessionId] went to the service: its card loses "Não sincronizado" (RN-IA-TREINO-013). */
    fun workoutSent(sessionId: String): Conversation = copy(
        messages = messages.map { message ->
            if (!message.isWorkoutSaved) message
            else message.copy(parts = message.parts.map { if (it is MessagePart.WorkoutSaved && it.summary.sessionId == sessionId) MessagePart.WorkoutSaved(it.summary.copy(isSynced = true)) else it })
        },
    )

    /** The workout was saved on the panel (RF-IA-TREINO-007). */
    fun workoutSaved(summary: WorkoutDone): Conversation =
        copy(messages = messages + Message("workout:${summary.sessionId}", Role.Assistant, MessageState.Complete, listOf(MessagePart.WorkoutSaved(summary))))

    /**
     * The service has no photo to give, and its own ids for the requests: the photos still here go back by the answer that
     * follows them. An answer cut before it had an id can only be the last one, and one this screen did not know.
     */
    private fun List<Message>.withPhotos(shown: List<Message>): List<Message> {
        val photos = shown.zipWithNext().mapNotNull { (request, answer) -> request.photo?.let { answer.messageId to it } }.toMap()
        if (photos.isEmpty()) return this
        val known = shown.map { it.messageId }.toSet()
        val cutPhoto = shown.lastOrNull { it.role == Role.User }?.let { photos[cutId(it.messageId)] }
        return mapIndexed { index, message ->
            val answer = getOrNull(index + 1)
            if (!message.hasPhoto || answer == null) return@mapIndexed message
            message.copy(photo = photos[answer.messageId] ?: cutPhoto.takeIf { index + 2 == size && answer.messageId !in known })
        }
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
        }.copy(activity = null).withoutAdjustment()
        is AnswerEvent.Failed ->
            if (has(event.messageId)) change(event.messageId) { it.copy(state = MessageState.Failed, parts = it.parts + event.notice) }.copy(activity = null).withoutAdjustment()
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

    private fun changeParts(update: (MessagePart) -> MessagePart): Conversation =
        copy(messages = messages.map { it.copy(parts = it.parts.map(update)) })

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
