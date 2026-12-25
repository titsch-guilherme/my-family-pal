package com.myfamilypal.feature.assistant.adapters.outbound

import com.myfamilypal.feature.assistant.domain.ActingAs
import com.myfamilypal.feature.assistant.domain.ActionDomain
import com.myfamilypal.feature.assistant.domain.AnswerEvent
import com.myfamilypal.feature.assistant.domain.AssistantStart
import com.myfamilypal.feature.assistant.domain.Availability
import com.myfamilypal.feature.assistant.domain.CardLink
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.Message
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.MessageState
import com.myfamilypal.feature.assistant.domain.NoticeKind
import com.myfamilypal.feature.assistant.domain.Role
import com.myfamilypal.feature.assistant.domain.ToolState
import kotlinx.serialization.SerializationException
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.booleanOrNull
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.int
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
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
)

private fun JsonObject.toPart(): MessagePart = when (text("type")) {
    "text" -> MessagePart.Text(text("text"))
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
        link = get("link")?.jsonObject?.let { CardLink(it.text("destination"), it.textOrNull("entityId")) },
    )
    "notice" -> toNotice()
    else -> MessagePart.Unknown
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
    params = get("params")?.jsonObject?.mapValues { it.value.jsonPrimitive.content }.orEmpty(),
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

private fun JsonObject.index(): Int = getValue("partIndex").jsonPrimitive.int
private fun JsonObject.text(key: String): String = getValue(key).jsonPrimitive.content
private fun JsonObject.textOrNull(key: String): String? = (get(key) as? JsonPrimitive)?.contentOrNull
