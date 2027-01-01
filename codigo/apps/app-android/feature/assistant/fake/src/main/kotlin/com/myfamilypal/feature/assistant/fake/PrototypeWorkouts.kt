package com.myfamilypal.feature.assistant.fake

import com.myfamilypal.feature.assistant.domain.CardState
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.Message
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.MessagePart.Confirmation.Detail
import com.myfamilypal.feature.assistant.domain.MessagePart.SessionAction
import com.myfamilypal.feature.assistant.domain.MessageState
import com.myfamilypal.feature.assistant.domain.NoticeKind
import com.myfamilypal.feature.assistant.domain.RecordKind
import com.myfamilypal.feature.assistant.domain.Role
import com.myfamilypal.feature.assistant.domain.SaidSet
import com.myfamilypal.feature.assistant.domain.ViewTarget
import com.myfamilypal.feature.assistant.domain.Workout
import com.myfamilypal.feature.assistant.domain.WorkoutDone
import com.myfamilypal.feature.assistant.fake.PrototypeConversations.exchange
import com.myfamilypal.feature.assistant.fake.PrototypeConversations.text
import java.time.Instant

/** The workout mode of the approved prototype (`sessoes_de_treino` and the answers `treino-*` of the example data). */
object PrototypeWorkouts {
    /** When every one of them is read. */
    val now: Instant = Instant.parse("2026-12-08T12:00:00Z")
    const val SESSION = "ses-puxar-1"

    private fun exercise(name: String, sets: Int, reps: Int?, loadKg: Double? = null, done: Int = 0, skipped: Boolean = false, seconds: Int? = null) = Workout.Exercise(
        itemId = "item-$name", exerciseId = "ex-$name", name = name, hasLoad = loadKg != null, hasReps = reps != null, isSkipped = skipped,
        sets = List(sets) { Workout.Set(reps, loadKg, seconds, isDone = it < done) },
    )

    private fun workout(exercises: List<Workout.Exercise>, current: Int, elapsedSeconds: Long, revision: Int) = Workout(
        sessionId = SESSION, revision = revision, name = "Puxar 1", target = null, exercises = exercises, current = current, rest = null,
        startedAt = now.minusSeconds(elapsedSeconds), elapsedMillis = elapsedSeconds * 1_000, readAt = now, isPaused = false, isIdle = false,
    )

    private fun pull(vararg done: Int, skipped: Int? = null) = listOf(
        exercise("Barra fixa", 4, 8, done = done[0]),
        exercise("Remada curvada com barra", 4, 10, 40.0, done[1]),
        exercise("Remada unilateral com halter", 3, 12, 14.0, done[2], skipped = skipped == 2),
        exercise("Pullover com halter", 3, 12, 12.0, done[3]),
        exercise("Puxada na polia", 4, 10, 30.0, done[4]),
        exercise("Rosca direta", 3, 12, 20.0, done[5]),
        exercise("Tríceps corda", 3, 12, 18.0, done[6]),
    )

    val start = workout(pull(0, 0, 0, 0, 0, 0, 0), current = 0, elapsedSeconds = 20, revision = 1)
    val set = workout(pull(4, 4, 0, 3, 1, 0, 0, skipped = 2), current = 4, elapsedSeconds = 31 * 60 + 20, revision = 7)
    val rest = workout(pull(4, 4, 0, 3, 2, 0, 0, skipped = 2), current = 4, elapsedSeconds = 32 * 60 + 5, revision = 8)
        .copy(rest = Workout.Rest(totalSeconds = 90, endsAt = now.plusSeconds(72)))
    val last = workout(pull(4, 4, 3, 3, 4, 3, 3), current = 6, elapsedSeconds = 57 * 60 + 40, revision = 32)
    val beforeLast = workout(pull(4, 4, 3, 3, 4, 3, 2), current = 6, elapsedSeconds = 57 * 60 + 40, revision = 31)
    val idle = set.copy(isIdle = true)
    val ofLia = workout(
        listOf(exercise("Agachamento sem carga", 3, 12), exercise("Flexão com joelhos apoiados", 3, 10), exercise("Prancha", 3, null, seconds = 30), exercise("Polichinelo", 3, 20)),
        current = 0, elapsedSeconds = 15, revision = 1,
    ).copy(sessionId = "ses-lia-a", name = "Corpo todo A", target = ViewTarget("lia", "Lia"))

    val finished = WorkoutDone(SESSION, "Puxar 1", target = null, exerciseCount = 7, durationMinutes = 58, volumeKg = 6240.0, setCount = 24, records = listOf(WorkoutDone.Record("Puxada na polia", RecordKind.Load, 8, 32.0)), isSynced = true)

    /** The workout on the device in each state. */
    val byState: Map<String, Workout> = mapOf(
        "treino-em-andamento" to set, "treino-inicio" to start, "treino-serie" to set, "treino-descanso" to rest, "treino-serie-voz" to set,
        "treino-serie-desfeita" to set, "treino-desatualizado" to rest, "treino-fora-do-limite" to set, "treino-duvida" to set, "treino-dor" to set,
        "treino-quanto-falta" to set, "treino-troca" to set, "treino-recolhido" to set, "treino-ultima" to last, "treino-confirmar-fim" to set,
        "treino-descartar" to set, "treino-sem-conexao" to set, "treino-parado" to idle, "treino-recolhido-saida" to set, "treino-dependente" to ofLia,
    )

    fun logged(set: Int, reps: Int, exercise: Int = 4, name: String = "Puxada na polia", loadKg: Double = 30.0, revision: Int = 7) = SessionAction(
        SESSION, revision, SessionAction.Action.LogSet, set = SaidSet(exercise, set - 1, reps, loadKg, null),
        titleKey = "assistant.workout.setLogged", titleParams = mapOf("n" to "$set"), meta = "$name · ${loadKg.toInt()} kg × $reps",
    )

    private fun answered(id: String, request: String, vararg parts: MessagePart) = id to exchange(id, request, MessageState.Complete, *parts)

    private fun howMuchIsLeft(id: String) = answered(id, "quanto falta?", text("Faltam 2 séries deste exercício e mais 2 exercícios: rosca direta e tríceps corda."))

    private fun dictated(id: String, request: String, vararg parts: MessagePart): Pair<String, Conversation> {
        val said = exchange(id, request, MessageState.Complete, *parts)
        return id to said.copy(messages = listOf(said.messages.first().copy(isDictated = true), said.messages.last()))
    }

    private fun confirmation(id: String, titleKey: String, confirmKey: String, vararg details: Detail) = MessagePart.Confirmation(
        pendingActionId = id, isReinforced = false, titleKey = titleKey, details = details.toList(), confirmLabelKey = confirmKey,
        actor = "Guilherme", state = CardState.Pending, expiresAt = PrototypeDecisions.soon(CardState.Pending),
    )

    val conversations: Map<String, Conversation> by lazy {
        val voice = dictated("treino-serie-voz", "fiz 10 com 30", logged(2, 10)).second
        mapOf(
            answered("treino-inicio", "começa meu treino", text("Puxar 1 começou. Primeiro: barra fixa, 4 séries de 8.")),
            answered(
                "treino-sem-plano", "começa meu treino", text("Qual treino você quer fazer?"),
                MessagePart.Choice("ch-2017", listOf("Corpo todo A", "Pernas e glúteos", "Treino livre").mapIndexed { i, label -> MessagePart.Choice.Option("opt-$i", label) }),
            ),
            "treino-serie-voz" to voice.copy(
                messages = voice.messages + listOf(
                    Message("treino-serie-voz-3", Role.User, MessageState.Complete, listOf(text("fiz 8")), isDictated = true),
                    Message("treino-serie-voz-4", Role.Assistant, MessageState.Complete, listOf(text("Usei os 30 kg do painel."), logged(3, 8, revision = 8))),
                ),
            ),
            dictated("treino-serie-desfeita", "fiz 10 com 30", logged(2, 10)),
            dictated("treino-desatualizado", "fiz 10 com 30", logged(2, 10)),
            answered("treino-fora-do-limite", "fiz 10 com 1.200 quilos", MessagePart.Notice(NoticeKind.Error, "assistant.workout.limit", mapOf("max" to "999 kg"))),
            answered("treino-duvida", "como faz esse?", text("Veja o passo a passo."), PrototypeViews.guide),
            answered(
                "treino-dor", "senti uma dor forte no ombro",
                MessagePart.Notice(NoticeKind.Safety, "assistant.workout.pain"), text("Você pode pular este exercício ou concluir o treino pelo painel."),
            ),
            howMuchIsLeft("treino-quanto-falta"),
            howMuchIsLeft("treino-recolhido"),
            howMuchIsLeft("treino-recolhido-saida"),
            answered("treino-troca", "troca esse por remada baixa", text("A troca de exercício é feita na tela do treino."), MessagePart.OpenWorkout),
            dictated("treino-ultima", "fiz 12 com 18", logged(3, 12, exercise = 6, name = "Tríceps corda", loadKg = 18.0, revision = 31), text("Última série feita. É só concluir o treino.")),
            answered(
                "treino-confirmar-fim", "terminei, salva", text("Ainda há séries por fazer. Confirme no cartão."),
                confirmation(
                    "pa-2043", "assistant.workout.confirm.finish", "assistant.workout.finish",
                    Detail("assistant.workout.confirm.done", "17 séries em 5 exercícios"), Detail("assistant.workout.confirm.left", "7 séries em 3 exercícios"),
                ),
            ),
            answered(
                "treino-descartar", "descarta esse treino", text("Posso descartar. Confirme no cartão."),
                confirmation(
                    "pa-2046", "assistant.workout.confirm.discard", "assistant.workout.discard",
                    Detail("assistant.confirm.label.data", "Puxar 1 · 17 séries registradas"), Detail("assistant.confirm.label.effect", "Nada desta sessão fica salvo"),
                ),
            ),
            answered("treino-concluido", "terminei, salva", text("Treino salvo. Bom trabalho!"), PrototypeViews.finishedWorkout),
            answered("treino-dependente", "começa o treino da lia", text("Corpo todo A da Lia começou. Primeiro: agachamento sem carga, 3 séries de 12.")),
        )
    }
}
