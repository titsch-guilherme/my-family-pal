package com.myfamilypal.feature.assistant

import com.myfamilypal.feature.assistant.domain.ActionResult
import com.myfamilypal.feature.assistant.domain.AssistantAction
import com.myfamilypal.feature.assistant.domain.CardLink
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.Message
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.MessageState
import com.myfamilypal.feature.assistant.domain.Role
import com.myfamilypal.feature.assistant.fake.PrototypeConversations
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId

/** The states `acoes-do-dia` and `retomada` of the conversation and `mcp` of the actions, as in `dados-de-exemplo/04-assistente-ia.json`. */
internal object RecordedHistory {
    val actionsOfTheDay = Conversation(
        conversationId = "conv-acoes-do-dia",
        messages = listOf(
            Message("acoes-1", Role.User, MessageState.Complete, listOf(MessagePart.Text("o que você fez por mim hoje?"))),
            Message(
                "acoes-2", Role.Assistant, MessageState.Complete,
                listOf(MessagePart.Text("Hoje fiz 2 ações em seu nome: registrei o peso da Marina e criei o convite da Ana."), MessagePart.OpenScreen(CardLink("assistant.actions"))),
            ),
        ),
    )

    /** A conversation of the day before: what it waited for is over. */
    val resumed = PrototypeConversations.byState.getValue("expirada").copy(conversationId = "conv-retomada")

    private const val CLIENT = "Claude"

    private fun at(daysAgo: Long, time: String): Instant = LocalDate.now().minusDays(daysAgo).atTime(LocalTime.parse(time)).atZone(ZoneId.systemDefault()).toInstant()

    val actionsOverMcp
        get() = listOf(
            AssistantAction("act-1", at(0, "12:40"), "Excluiu a receita Sopa de legumes", ActionResult.Done, isConfirmed = true, client = CLIENT),
            AssistantAction("act-2", at(0, "12:20"), "Registrou o lanche da tarde", ActionResult.Done, targetName = "Lia", client = CLIENT),
            AssistantAction("act-3", at(0, "12:10"), "Registrou o peso", ActionResult.Done, client = CLIENT),
            AssistantAction("act-4", at(1, "18:30"), "Criar um convite", ActionResult.Declined, client = CLIENT),
            AssistantAction("act-5", at(1, "09:10"), "Cancelou o convite do Pedro", ActionResult.Done, isConfirmed = true),
        )
}
