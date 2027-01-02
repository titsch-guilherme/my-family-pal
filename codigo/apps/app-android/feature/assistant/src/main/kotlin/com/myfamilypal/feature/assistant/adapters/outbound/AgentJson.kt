package com.myfamilypal.feature.assistant.adapters.outbound

import com.myfamilypal.feature.assistant.domain.ActingAs
import com.myfamilypal.feature.assistant.domain.ActionDomain
import com.myfamilypal.feature.assistant.domain.ActionResult
import com.myfamilypal.feature.assistant.domain.AnswerEvent
import com.myfamilypal.feature.assistant.domain.AssistantAction
import com.myfamilypal.feature.assistant.domain.AssistantStart
import com.myfamilypal.feature.assistant.domain.Availability
import com.myfamilypal.feature.assistant.domain.CardLink
import com.myfamilypal.feature.assistant.domain.CardState
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.ConversationSummary
import com.myfamilypal.feature.assistant.domain.Message
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.MessageState
import com.myfamilypal.feature.assistant.domain.NoticeKind
import com.myfamilypal.feature.assistant.domain.ProposalFlag
import com.myfamilypal.feature.assistant.domain.ProposalItem
import com.myfamilypal.feature.assistant.domain.ProposalKind
import com.myfamilypal.feature.assistant.domain.Rating
import com.myfamilypal.feature.assistant.domain.Resolution
import com.myfamilypal.feature.assistant.domain.Role
import com.myfamilypal.feature.assistant.domain.SaidSet
import com.myfamilypal.feature.assistant.domain.ToolState
import com.myfamilypal.feature.assistant.domain.UndoState
import com.myfamilypal.feature.assistant.domain.ViewKind
import com.myfamilypal.feature.assistant.domain.ViewRow
import com.myfamilypal.feature.assistant.domain.ViewRowState
import com.myfamilypal.feature.assistant.domain.ViewStat
import com.myfamilypal.feature.assistant.domain.ViewTarget
import com.myfamilypal.feature.assistant.domain.ViewTone
import kotlinx.serialization.SerializationException
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.boolean
import kotlinx.serialization.json.booleanOrNull
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.double
import kotlinx.serialization.json.float
import kotlinx.serialization.json.int
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import java.time.Instant
import java.time.LocalDate

// The JSON of the assistant contracts read into the domain. A part, an event or a value of a newer service is not an error:
// the first is kept as Unknown, the second is passed over, the third falls to what says the least.

internal fun JsonObject.toAssistantStart(): AssistantStart {
    val actor = getValue("actingAs").jsonObject
    return AssistantStart(
        availability = when (text("availability")) {
            "limit_reached" -> Availability.LimitReached
            "paused" -> Availability.Paused
            "unavailable" -> Availability.Unavailable
            else -> Availability.Available
        },
        limitResetsOn = textOrNull("limitResetsOn")?.let(LocalDate::parse),
        pausedUntil = textOrNull("pausedUntil")?.let(LocalDate::parse),
        actingAs = ActingAs(actor.text("memberId"), actor.text("displayName")),
        suggestions = getValue("suggestions").jsonArray.map { it.jsonPrimitive.content },
        takesPhotos = getValue("photoInput").jsonPrimitive.boolean,
    )
}

internal fun JsonObject.toConversation() = Conversation(
    conversationId = text("conversationId"),
    messages = getValue("messages").jsonArray.map { it.jsonObject.toMessage() },
)

private fun JsonObject.toMessage() = Message(
    messageId = text("messageId"),
    role = if (text("role") == "user") Role.User else Role.Assistant,
    state = when (text("state")) {
        "streaming" -> MessageState.Streaming
        "interrupted" -> MessageState.Interrupted
        "failed" -> MessageState.Failed
        "not_sent" -> MessageState.NotSent
        else -> MessageState.Complete
    },
    parts = getValue("parts").jsonArray.map { it.jsonObject.toPart() },
    isDictated = textOrNull("inputMode") == "voice",
    rating = when (textOrNull("rating")) {
        "helped" -> Rating.Helped
        "not_helped" -> Rating.NotHelped
        else -> null
    },
)

internal fun JsonObject.toConversationSummary() = ConversationSummary(text("conversationId"), text("title"), Instant.parse(text("updatedAt")))

internal fun JsonObject.toAssistantAction() = AssistantAction(
    actionId = text("actionId"),
    occurredAt = Instant.parse(text("occurredAt")),
    summary = text("summary"),
    outcome = when (text("outcome")) {
        "done" -> ActionResult.Done
        "declined" -> ActionResult.Declined
        "cancelled" -> ActionResult.Cancelled
        else -> ActionResult.Failed
    },
    isConfirmed = textOrNull("confirmation") == "confirmed",
    targetName = get("target")?.jsonObject?.text("displayName"),
    requestedBy = textOrNull("requestedBy"),
    client = get("client")?.jsonObject?.text("name"),
    isUndone = get("undone")?.jsonPrimitive?.booleanOrNull == true,
)

private fun JsonObject.toPart(): MessagePart = when (text("type")) {
    "text" -> MessagePart.Text(text("text"))
    "attachment" -> MessagePart.Attachment
    "tool_status" -> MessagePart.ToolStatus(
        statusKey = text("statusKey"),
        state = when (text("state")) {
            "running" -> ToolState.Running
            "failed" -> ToolState.Failed
            else -> ToolState.Done
        },
    )
    "result_card" -> MessagePart.ResultCard(
        actionId = text("actionId"),
        domain = when (text("domain")) {
            "nutrition" -> ActionDomain.Nutrition
            "health" -> ActionDomain.Health
            else -> ActionDomain.Family
        },
        title = text("title"),
        meta = textOrNull("meta"),
        targetName = get("target")?.jsonObject?.text("displayName"),
        link = link(),
        undo = get("undo")?.jsonObject?.toUndo(),
    )
    "notice" -> toNotice()
    "confirmation" -> MessagePart.Confirmation(
        pendingActionId = text("pendingActionId"),
        isReinforced = text("level") == "reinforced",
        titleKey = text("titleKey"),
        titleParams = params("titleParams"),
        details = getValue("details").jsonArray.map { detail -> detail.jsonObject.let { MessagePart.Confirmation.Detail(it.text("labelKey"), it.text("value")) } },
        consequenceKey = textOrNull("consequenceKey"),
        confirmLabelKey = text("confirmLabelKey"),
        actor = text("actor"),
        state = cardState(),
        expiresAt = textOrNull("expiresAt")?.let(Instant::parse),
    )
    "proposal" -> toProposal()
    "view_card" -> toView()
    "choice" -> MessagePart.Choice(
        choiceId = text("choiceId"),
        options = getValue("options").jsonArray.map { option -> option.jsonObject.let { MessagePart.Choice.Option(it.text("optionId"), it.text("label")) } },
        selectedOptionId = textOrNull("selectedOptionId"),
    )
    "session_action" -> toSessionAction()
    "device_action" -> when (text("action")) {
        "open_screen" -> if (textOrNull("labelKey") == "assistant.workout.openFull") MessagePart.OpenWorkout else link()?.let { MessagePart.OpenScreen(it) }
        "share_invite" -> textOrNull("payloadRef")?.let { MessagePart.ShareInvite(it) }
        "pick_photo" -> MessagePart.PickPhoto
        "open_barcode_scanner" -> MessagePart.OpenScanner
        // The other actions of the device are not on this version yet.
        else -> null
    } ?: MessagePart.Unknown
    else -> MessagePart.Unknown
}

/** Of a newer service, a state this version does not know offers nothing. */
private fun JsonObject.toUndo() = MessagePart.ResultCard.Undo(
    state = when (text("state")) {
        "available" -> UndoState.Available
        "done" -> UndoState.Done
        else -> UndoState.Expired
    },
    until = textOrNull("until")?.let(Instant::parse),
)

internal val SESSION_ACTIONS = mapOf(
    "start" to MessagePart.SessionAction.Action.Start,
    "log_set" to MessagePart.SessionAction.Action.LogSet,
    "finish" to MessagePart.SessionAction.Action.Finish,
    "discard" to MessagePart.SessionAction.Action.Discard,
)

internal val TOLD = mapOf("stale" to MessagePart.SessionAction.Told.Stale, "failed" to MessagePart.SessionAction.Told.Failed, "undone" to MessagePart.SessionAction.Told.Undone)

private fun JsonObject.toSessionAction(): MessagePart {
    // Of a newer service: the workout stays as it is.
    val action = SESSION_ACTIONS[text("action")] ?: return MessagePart.Unknown
    return MessagePart.SessionAction(
        sessionId = text("sessionId"),
        sessionRevision = getValue("sessionRevision").jsonPrimitive.int,
        action = action,
        workoutId = textOrNull("workoutId"),
        target = target(),
        set = get("set")?.jsonObject?.let { set ->
            SaidSet(
                exerciseIndex = set.getValue("exerciseIndex").jsonPrimitive.int,
                setIndex = set.getValue("setIndex").jsonPrimitive.int,
                reps = set["reps"]?.jsonPrimitive?.int,
                loadKg = set["weightKg"]?.jsonPrimitive?.double,
                seconds = set["durationSeconds"]?.jsonPrimitive?.int,
            )
        },
        titleKey = text("titleKey"),
        titleParams = params("titleParams"),
        meta = textOrNull("meta"),
        told = TOLD[textOrNull("state")],
    )
}

private fun JsonObject.target(): ViewTarget? = get("target")?.jsonObject?.let { ViewTarget(it.text("memberId"), it.text("displayName")) }

private fun JsonObject.toProposal(): MessagePart {
    val kind = when (text("kind")) {
        "workout_plan" -> ProposalKind.WorkoutPlan
        "meal_log" -> ProposalKind.MealLog
        "recipe" -> ProposalKind.Recipe
        // Of a newer service: there is no name for what the button would save.
        else -> return MessagePart.Unknown
    }
    return MessagePart.Proposal(
        pendingActionId = text("pendingActionId"),
        kind = kind,
        title = text("title"),
        subtitle = textOrNull("subtitle"),
        targetName = get("target")?.jsonObject?.text("displayName"),
        items = getValue("items").jsonArray.map { it.jsonObject.toProposalItem() },
        total = textOrNull("total"),
        noticeKey = textOrNull("noticeKey"),
        hasNoticeEmphasis = get("noticeEmphasis")?.jsonPrimitive?.booleanOrNull == true,
        isSaveEnabled = getValue("saveEnabled").jsonPrimitive.boolean,
        state = cardState(),
        expiresAt = textOrNull("expiresAt")?.let(Instant::parse),
        link = link(),
    )
}

private fun JsonObject.toView(): MessagePart {
    val kind = when (text("kind")) {
        "day_summary" -> ViewKind.DaySummary
        "week_menu" -> ViewKind.WeekMenu
        "todays_workout" -> ViewKind.TodaysWorkout
        "exercise_guide" -> ViewKind.ExerciseGuide
        "workout_summary" -> ViewKind.WorkoutSummary
        "measure_trend" -> ViewKind.MeasureTrend
        // Of a newer service: there is no name for what it shows.
        else -> return MessagePart.Unknown
    }
    return MessagePart.View(
        kind = kind,
        title = text("title"),
        subtitle = textOrNull("subtitle"),
        target = target(),
        stats = list("stats") { it.jsonObject.toViewStat() },
        rows = list("rows") { it.jsonObject.toViewRow() },
        tags = list("tags") { it.jsonPrimitive.content },
        steps = list("steps") { it.jsonPrimitive.content },
        series = list("series") { it.jsonObject.getValue("value").jsonPrimitive.double },
        isNotSynced = textOrNull("syncState") == "not_synced",
        emptyKey = textOrNull("emptyKey"),
        link = link(),
        startsWorkoutId = get("action")?.jsonObject?.takeIf { it.text("kind") == "start_workout" && it.text("state") == "available" }?.textOrNull("entityId"),
    )
}

private fun JsonObject.toViewStat() = ViewStat(
    labelKey = text("labelKey"),
    value = text("value"),
    goal = textOrNull("goal"),
    ratio = get("ratio")?.jsonPrimitive?.float ?: 0f,
    tone = when (textOrNull("tone")) {
        "energy" -> ViewTone.Energy
        "carbs" -> ViewTone.Carbs
        "protein" -> ViewTone.Protein
        "fat" -> ViewTone.Fat
        "record" -> ViewTone.Record
        else -> null
    },
)

private fun JsonObject.toViewRow() = ViewRow(
    title = text("title"),
    detail = textOrNull("detail"),
    trailing = textOrNull("trailing"),
    state = when (textOrNull("state")) {
        "done" -> ViewRowState.Done
        "pending" -> ViewRowState.Pending
        "skipped" -> ViewRowState.Skipped
        "record" -> ViewRowState.Record
        else -> null
    },
)

private fun JsonObject.toProposalItem() = ProposalItem(
    title = text("title"),
    detail = textOrNull("detail"),
    flag = when (textOrNull("flag")) {
        "default_measure" -> ProposalFlag.DefaultMeasure
        "not_found" -> ProposalFlag.NotFound
        "no_quantity" -> ProposalFlag.NoQuantity
        "restriction" -> ProposalFlag.Restriction
        else -> null
    },
    lines = get("lines")?.jsonArray?.map { it.jsonPrimitive.content }.orEmpty(),
)

/** A state of a newer service can no longer be decided here. */
private fun JsonObject.cardState(): CardState = when (text("state")) {
    "pending" -> CardState.Pending
    "confirmed", "saved" -> CardState.Done
    "cancelled", "discarded" -> CardState.Rejected
    "superseded" -> CardState.Superseded
    else -> CardState.Expired
}

internal fun JsonObject.toResolution(): Resolution = when (val state = text("state")) {
    "confirmed", "saved" -> Resolution.Done
    "cancelled", "discarded" -> Resolution.Rejected
    "expired" -> Resolution.Expired
    "failed" -> Resolution.Failed
    else -> throw SerializationException("Resolution out of the contract: $state")
}

private fun JsonObject.toNotice() = MessagePart.Notice(
    kind = when (text("kind")) {
        "limit" -> NoticeKind.Limit
        "unavailable" -> NoticeKind.Unavailable
        "interrupted" -> NoticeKind.Interrupted
        "permission" -> NoticeKind.Permission
        "safety" -> NoticeKind.Safety
        "expired" -> NoticeKind.Expired
        "attempts" -> NoticeKind.Attempts
        "stale" -> NoticeKind.Stale
        else -> NoticeKind.Error
    },
    messageKey = text("messageKey"),
    params = params("params"),
    retry = get("retry")?.jsonPrimitive?.booleanOrNull == true,
)

/** One event of the stream, or `null` for one this version does not know. */
internal fun answerEventOf(data: String): AnswerEvent? {
    val event = Json.parseToJsonElement(data).jsonObject
    return try {
        when (event.text("type")) {
            "message.started" -> AnswerEvent.Started(event.text("conversationId"), event.text("messageId"))
            "text.delta" -> AnswerEvent.TextDelta(event.text("messageId"), event.index(), event.text("delta"))
            "tool.started" -> AnswerEvent.ToolStarted(event.text("messageId"), event.text("statusKey"))
            "tool.finished" -> AnswerEvent.ToolFinished(event.text("messageId"))
            "part.added" -> AnswerEvent.PartAdded(event.text("messageId"), event.index(), event.getValue("part").jsonObject.toPart())
            "message.completed" -> AnswerEvent.Completed(event.text("messageId"), interrupted = event.text("state") == "interrupted")
            "message.failed" -> AnswerEvent.Failed(event.text("messageId"), event.getValue("notice").jsonObject.toNotice())
            else -> null
        }
    } catch (e: NoSuchElementException) {
        throw SerializationException("Event out of the contract", e)
    }
}

private fun JsonObject.link(): CardLink? = get("link")?.jsonObject?.let { CardLink(it.text("destination"), it.textOrNull("entityId")) }
private fun <T> JsonObject.list(key: String, read: (JsonElement) -> T): List<T> = get(key)?.jsonArray?.map(read).orEmpty()
private fun JsonObject.params(key: String): Map<String, String> = get(key)?.jsonObject?.mapValues { it.value.jsonPrimitive.content }.orEmpty()
private fun JsonObject.index(): Int = getValue("partIndex").jsonPrimitive.int
internal fun JsonObject.text(key: String): String = getValue(key).jsonPrimitive.content
private fun JsonObject.textOrNull(key: String): String? = (get(key) as? JsonPrimitive)?.contentOrNull
