package com.myfamilypal.feature.assistant.fake

import com.myfamilypal.feature.assistant.domain.ActionResult
import com.myfamilypal.feature.assistant.domain.AssistantAction
import com.myfamilypal.feature.assistant.domain.ConversationSummary
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId

/** The lists of `dados-de-exemplo/04-assistente-ia.json`: "Hoje" and "Ontem" are of the day they are shown. */
object PrototypeHistory {
    private fun at(daysAgo: Long, time: String): Instant = LocalDate.now().minusDays(daysAgo).atTime(LocalTime.parse(time)).atZone(ZoneId.systemDefault()).toInstant()

    private fun on(month: Int, day: Int): Instant = LocalDate.of(2026, month, day).atTime(12, 0).atZone(ZoneId.systemDefault()).toInstant()

    val conversations: List<ConversationSummary>
        get() = listOf(
            ConversationSummary("conv-resultado", "Almoço de hoje", at(0, "13:01")),
            ConversationSummary("conv-planejado", "Treino de força", at(0, "12:03")),
            ConversationSummary("conv-avaliada", "Convite do Pedro", at(1, "09:01")),
            ConversationSummary("conv-falha-parcial", "Cardápio sem peixe", on(12, 5)),
            ConversationSummary("conv-nao-ajudou", "Creme de abóbora", on(11, 28)),
        )

    val actions: List<AssistantAction>
        get() = listOf(
            AssistantAction("act-145", at(0, "12:10"), "Registrou o peso", ActionResult.Done, targetName = "Marina"),
            AssistantAction("act-146", at(0, "11:10"), "Criou o convite da Ana", ActionResult.Done),
            AssistantAction("act-147", at(0, "10:10"), "Registrou o lanche da tarde", ActionResult.Done, targetName = "Lia", requestedBy = "Marina"),
            AssistantAction("act-148", at(0, "09:10"), "Cancelou o convite do Pedro", ActionResult.Done, isConfirmed = true),
            AssistantAction("act-900", at(1, "19:10"), "Cancelar o convite da Ana", ActionResult.Cancelled),
            AssistantAction("act-149", at(1, "18:10"), "Salvou o plano Força 4 dias", ActionResult.Done),
            AssistantAction("act-150", at(1, "17:10"), "Remover a Marina da família", ActionResult.Declined, isConfirmed = true),
            AssistantAction("act-151", at(1, "16:10"), "Criar o Treino de sexta", ActionResult.Failed),
            AssistantAction("act-152", on(12, 6), "Registrou o peso", ActionResult.Done, isUndone = true),
        )

    /** What another adult sees: only their own. */
    val memberActions: List<AssistantAction>
        get() = listOf(
            AssistantAction("act-153", at(0, "16:10"), "Registrou o lanche da tarde", ActionResult.Done, targetName = "Lia"),
            AssistantAction("act-154", at(0, "13:10"), "Registrou o almoço", ActionResult.Done),
        )
}
