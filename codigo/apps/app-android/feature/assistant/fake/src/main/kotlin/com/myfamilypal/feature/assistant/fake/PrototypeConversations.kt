package com.myfamilypal.feature.assistant.fake

import com.myfamilypal.feature.assistant.domain.ActingAs
import com.myfamilypal.feature.assistant.domain.ActionDomain
import com.myfamilypal.feature.assistant.domain.AssistantStart
import com.myfamilypal.feature.assistant.domain.Availability
import com.myfamilypal.feature.assistant.domain.CardLink
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.Message
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.MessageState
import com.myfamilypal.feature.assistant.domain.NoticeKind
import com.myfamilypal.feature.assistant.domain.Rating
import com.myfamilypal.feature.assistant.domain.Role
import com.myfamilypal.feature.assistant.domain.ToolState
import com.myfamilypal.feature.assistant.domain.UndoState
import java.time.LocalDate

/**
 * The recorded answers of `dados-de-exemplo/04-assistente-ia.json`, by state of the approved prototype (`?state=`): what
 * the captures and the tests show instead of a live answer of the model.
 */
object PrototypeConversations {
    private val admin = AssistantStart(Availability.Available, actingAs = ActingAs("guilherme", "Guilherme"), suggestions = listOf("weeklyMenu", "logMeal", "createWorkout", "invite"))

    private val starts = mapOf(
        "inicio-membro" to admin.copy(actingAs = ActingAs("marina", "Marina"), suggestions = listOf("weeklyMenu", "logMeal", "createWorkout", "logWeight")),
        "inicio-dependente" to admin.copy(actingAs = ActingAs("lia", "Lia"), suggestions = listOf("todayWorkout", "logMeal", "logWeight")),
        "limite" to admin.copy(availability = Availability.LimitReached, limitResetsOn = LocalDate.of(2027, 1, 1), suggestions = emptyList()),
        "pausado" to admin.copy(availability = Availability.Paused, pausedUntil = LocalDate.of(2026, 12, 20), suggestions = emptyList()),
        "pausado-sem-data" to admin.copy(availability = Availability.Paused, suggestions = emptyList()),
    )

    fun start(state: String): AssistantStart = starts[state] ?: admin

    private const val WEIGHT = "registra que a marina pesou 62 kg hoje"
    private const val CHICKEN = "quais receitas com frango temos?"
    private const val CHICKEN_PART = "Vocês têm 3 receitas com frango: Frango ao curry com arroz integral,"

    internal fun text(value: String) = MessagePart.Text(value)

    internal fun exchange(id: String, request: String, state: MessageState, vararg parts: MessagePart) = Conversation(
        conversationId = "conv-$id",
        messages = listOf(
            Message("$id-1", Role.User, MessageState.Complete, listOf(text(request))),
            Message("$id-2", Role.Assistant, state, parts.toList()),
        ),
    )

    private fun workout(actionId: String, title: String, workoutId: String) =
        MessagePart.ResultCard(actionId, ActionDomain.Health, title, "Criado", link = CardLink("health.workout", workoutId))

    private fun weight(state: String, undo: UndoState) = exchange(
        state, WEIGHT, MessageState.Complete, text("Pronto. Registrei 62 kg para a Marina hoje."),
        MessagePart.ResultCard("act-$state", ActionDomain.Health, "Peso da Marina", "62 kg · hoje", link = CardLink("health.progress", "marina"), undo = MessagePart.ResultCard.Undo(undo)),
    )

    val byState: Map<String, Conversation> = PrototypeDecisions.byState + PrototypeViews.byState + PrototypePhotos.byState + PrototypeWorkouts.conversations + mapOf(
        "pensando" to exchange("pensando", WEIGHT, MessageState.Streaming, MessagePart.ToolStatus("assistant.status.thinking", ToolState.Running)),
        "respondendo" to exchange("respondendo", CHICKEN, MessageState.Streaming, MessagePart.ToolStatus("assistant.status.reading", ToolState.Running), text(CHICKEN_PART)),
        "interrompida" to exchange("interrompida", CHICKEN, MessageState.Interrupted, text(CHICKEN_PART)),
        "erro" to exchange("erro", WEIGHT, MessageState.Failed, MessagePart.Notice(NoticeKind.Error, "assistant.error.failed", retry = true)),
        "falha-parcial" to exchange(
            "falha-parcial",
            "cria os treinos de segunda, quarta e sexta com o que combinamos",
            MessageState.Complete,
            text("Criei dois treinos. O terceiro não foi salvo."),
            workout("act-051", "Treino de segunda", "wk-seg"),
            workout("act-052", "Treino de quarta", "wk-qua"),
            MessagePart.Notice(NoticeKind.Error, "assistant.error.partial", mapOf("item" to "Treino de sexta"), retry = true),
        ),
        "resultado" to weight("resultado", UndoState.Available),
        "desfeito" to weight("desfeito", UndoState.Done),
        "avaliada" to weight("avaliada", UndoState.Expired).rated("avaliada-2", Rating.Helped),
        "nao-ajudou" to exchange("nao-ajudou", "me mostra o treino de perna", MessageState.Complete, text("Não encontrei um treino com esse nome.")),
        "planejado" to exchange(
            "planejado", "jantei o que estava no cardápio", MessageState.Complete, text("Registrei o jantar planejado de hoje."),
            MessagePart.ResultCard("act-011", ActionDomain.Nutrition, "Jantar · Sopa de legumes", "1 porção · 310 kcal", link = CardLink("nutrition.diary"), undo = MessagePart.ResultCard.Undo(UndoState.Available)),
        ),
        "nao-enviada" to Conversation(messages = listOf(Message("nao-enviada-1", Role.User, MessageState.NotSent, listOf(text("o que tem no cardápio de hoje?"))))),
        "sem-conexao" to exchange("sem-conexao", CHICKEN, MessageState.Complete, text("Vocês têm 3 receitas com frango."), text("Frango ao curry com arroz integral, Frango grelhado com legumes e Salada de frango.")),
        "muitos-pedidos" to exchange("muitos-pedidos", "e o de amanhã?", MessageState.Failed, MessagePart.Notice(NoticeKind.Limit, "assistant.error.rate")),
        "indisponivel" to exchange("indisponivel", "o que tem no cardápio de hoje?", MessageState.Failed, MessagePart.Notice(NoticeKind.Unavailable, "assistant.unavailable.title", retry = true)),
    )

    /** The 2,140 characters of the state `longa`. */
    val longDraft: String = "…e no sábado quero repetir o almoço de quinta, com a mesma quantidade para todo mundo aqui de casa.".let { end ->
        "Quero montar o cardápio da semana. ".repeat(70).take(2_140 - end.length) + end
    }
}
