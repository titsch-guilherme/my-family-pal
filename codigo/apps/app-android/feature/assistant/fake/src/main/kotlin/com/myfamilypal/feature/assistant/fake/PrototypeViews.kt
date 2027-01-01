package com.myfamilypal.feature.assistant.fake

import com.myfamilypal.feature.assistant.domain.CardLink
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.MessageState
import com.myfamilypal.feature.assistant.domain.ViewKind
import com.myfamilypal.feature.assistant.domain.ViewRow
import com.myfamilypal.feature.assistant.domain.ViewRowState
import com.myfamilypal.feature.assistant.domain.ViewStat
import com.myfamilypal.feature.assistant.domain.ViewTarget
import com.myfamilypal.feature.assistant.domain.ViewTone
import com.myfamilypal.feature.assistant.fake.PrototypeConversations.exchange
import com.myfamilypal.feature.assistant.fake.PrototypeConversations.text

/** The cards of data of the approved prototype (RF-IA-CONVERSA-016). */
object PrototypeViews {
    private fun stat(tone: ViewTone, value: String, goal: String, ratio: Float) = ViewStat("assistant.view.stat.${tone.name.lowercase()}", value, goal, ratio, tone)
    private fun meal(title: String, detail: String, trailing: String) = ViewRow(title, detail, trailing, ViewRowState.Done)
    private fun notLogged(title: String) = ViewRow(title, state = ViewRowState.Pending)

    private val today = MessagePart.View(ViewKind.DaySummary, "Hoje", "terça, 8 de dezembro", link = CardLink("nutrition.diary"))

    val day = today.copy(
        stats = listOf(stat(ViewTone.Energy, "1.420 kcal", "2.100 kcal", .68f), stat(ViewTone.Carbs, "150 g", "230 g", .65f), stat(ViewTone.Protein, "86 g", "140 g", .61f), stat(ViewTone.Fat, "48 g", "70 g", .69f)),
        rows = listOf(
            meal("Café da manhã", "Pão integral, ovo mexido, café com leite", "420 kcal"),
            meal("Almoço", "Arroz, feijão, filé de frango, salada", "640 kcal"),
            meal("Lanche da tarde", "Iogurte natural, banana, aveia", "360 kcal"),
            notLogged("Jantar"),
        ),
    )

    val emptyDay = today.copy(emptyKey = "assistant.view.empty.day")

    val dayOfLia = today.copy(
        target = ViewTarget("lia", "Lia"),
        stats = listOf(stat(ViewTone.Energy, "980 kcal", "1.600 kcal", .61f), stat(ViewTone.Carbs, "128 g", "210 g", .61f), stat(ViewTone.Protein, "38 g", "60 g", .63f), stat(ViewTone.Fat, "30 g", "52 g", .58f)),
        rows = listOf(meal("Café da manhã", "Leite, pão com queijo, mamão", "380 kcal"), meal("Almoço", "Arroz, feijão, carne moída, cenoura", "600 kcal"), notLogged("Lanche da tarde"), notLogged("Jantar")),
        link = CardLink("nutrition.diary", "lia"),
    )

    val week = MessagePart.View(
        ViewKind.WeekMenu, "14 a 20 de dezembro", "Almoço e jantar · 4 pessoas",
        rows = listOf(
            ViewRow("Seg 14", "Frango grelhado com arroz e brócolis · Sopa de legumes"),
            ViewRow("Ter 15", "Macarrão à bolonhesa · Omelete com salada"),
            ViewRow("Qua 16", "Carne de panela com purê · Creme de abóbora"),
            ViewRow("Qui 17", "Strogonoff de frango · Sanduíche natural"),
            ViewRow("Sex 18", "Feijoada leve com couve · Pizza caseira"),
            ViewRow("Sáb 19", "Churrasco de frango com vinagrete · Caldo verde"),
            ViewRow("Dom 20", "Lasanha de berinjela · Sobras do almoço"),
        ),
        link = CardLink("nutrition.menu"),
    )

    val weight = MessagePart.View(
        ViewKind.MeasureTrend, "Peso", "Últimos 30 dias",
        stats = listOf(ViewStat("assistant.view.stat.latest", "82,4 kg"), ViewStat("assistant.view.stat.change", "−1,6 kg")),
        series = listOf(84.0, 83.8, 83.9, 83.4, 83.1, 82.9, 82.7, 82.4),
        link = CardLink("health.progress", "guilherme"),
    )

    val workoutOfToday = MessagePart.View(
        ViewKind.TodaysWorkout, "Puxar 1", "Plano Força 4 dias · dia B",
        stats = listOf(ViewStat("assistant.view.stat.exercises", "7"), ViewStat("assistant.view.stat.estimated", "55 min")),
        rows = listOf(
            ViewRow("Barra fixa", "4 × 8"),
            ViewRow("Remada curvada com barra", "4 × 10 · 40 kg"),
            ViewRow("Remada unilateral com halter", "3 × 12 · 14 kg"),
            ViewRow("Pullover com halter", "3 × 12 · 12 kg"),
            ViewRow("Puxada na polia", "4 × 10 · 30 kg"),
            ViewRow("Rosca direta", "3 × 12 · 20 kg"),
            ViewRow("Tríceps corda", "3 × 12 · 18 kg"),
        ),
        link = CardLink("health.workout", "puxar-1"),
        startsWorkoutId = "puxar-1",
    )

    val guide = MessagePart.View(
        ViewKind.ExerciseGuide, "Puxada na polia", "Costas",
        tags = listOf("Dorsal", "Bíceps", "Polia alta"),
        steps = listOf(
            "Sente com as coxas presas no apoio e segure a barra com as mãos afastadas.",
            "Puxe a barra até a altura do queixo, levando os cotovelos para baixo.",
            "Volte devagar até esticar os braços, sem soltar o peso.",
        ),
        link = CardLink("health.exercise", "puxada-na-polia"),
    )

    val finishedWorkout = MessagePart.View(
        ViewKind.WorkoutSummary, "Puxar 1", "Hoje · 7 exercícios",
        stats = listOf(
            ViewStat("assistant.view.stat.duration", "58 min"),
            ViewStat("assistant.view.stat.volume", "6.240 kg"),
            ViewStat("assistant.view.stat.sets", "24"),
            ViewStat("assistant.view.stat.records", "1", tone = ViewTone.Record),
        ),
        rows = listOf(ViewRow("Puxada na polia", "Maior carga: 32 kg × 8", state = ViewRowState.Record)),
        link = CardLink("health.workoutSummary", "ses-puxar-1"),
    )

    private fun answer(id: String, request: String, text: String, card: MessagePart.View) = id to exchange(id, request, MessageState.Complete, text(text), card)

    /** Lazy, because [PrototypeConversations] needs it to begin, and it needs that one. */
    val byState: Map<String, Conversation> by lazy {
        mapOf(
            answer("cartao-dia", "como está meu dia?", "Aqui está o seu dia até agora.", day),
            answer("cartao-dia-vazio", "como está meu dia?", "Você ainda não registrou nada hoje.", emptyDay),
            answer("cartao-dia-dependente", "como está o dia da lia?", "Este é o dia da Lia até agora.", dayOfLia),
            answer("cartao-cardapio", "o que tem no cardápio essa semana?", "Este é o cardápio da semana.", week),
            answer("cartao-medida", "como está meu peso?", "Seu peso nos últimos 30 dias.", weight),
            answer("treino-hoje", "qual é meu treino de hoje?", "Hoje é dia de Puxar 1.", workoutOfToday),
        )
    }
}
