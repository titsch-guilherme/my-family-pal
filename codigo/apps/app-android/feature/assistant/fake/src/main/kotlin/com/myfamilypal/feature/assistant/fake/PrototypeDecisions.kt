package com.myfamilypal.feature.assistant.fake

import com.myfamilypal.feature.assistant.domain.ActionDomain
import com.myfamilypal.feature.assistant.domain.CardLink
import com.myfamilypal.feature.assistant.domain.CardState
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.Message
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.MessagePart.Confirmation.Detail
import com.myfamilypal.feature.assistant.domain.MessageState
import com.myfamilypal.feature.assistant.domain.NoticeKind
import com.myfamilypal.feature.assistant.domain.ProposalFlag
import com.myfamilypal.feature.assistant.domain.ProposalItem
import com.myfamilypal.feature.assistant.domain.ProposalKind
import com.myfamilypal.feature.assistant.domain.Role
import com.myfamilypal.feature.assistant.fake.PrototypeConversations.exchange
import com.myfamilypal.feature.assistant.fake.PrototypeConversations.text
import java.time.Instant

/** The states of the approved prototype where something waits for a touch of the person, or was decided. */
internal object PrototypeDecisions {
    /** More than any test or capture takes. */
    private fun soon(state: CardState): Instant? = if (state == CardState.Pending) Instant.now().plusSeconds(3_600) else null

    /** What the assistant says after the card was decided. */
    private fun Conversation.then(vararg parts: MessagePart) =
        copy(messages = messages + Message("$conversationId-3", Role.Assistant, MessageState.Complete, parts.toList()))

    private fun Conversation.followedBy(next: Conversation) = next.copy(messages = messages + next.messages)

    private fun answered(id: String, request: String, vararg parts: MessagePart) = exchange(id, request, MessageState.Complete, *parts)

    // -------------------------------------------------------------------------------------------- Confirmations

    private const val WHO = "assistant.confirm.label.who"
    private const val EFFECT = "assistant.confirm.label.effect"
    private const val INVITE = "cancela o convite do pedro"
    private const val REMOVE = "remove a marina da família"
    private val canCancel = text("Posso cancelar. Confirme no cartão.")
    private val check = text("Remover alguém não pode ser desfeito. Confira o que muda.")

    private fun cancelInvite(state: CardState) = MessagePart.Confirmation(
        pendingActionId = "pa-pedro",
        isReinforced = false,
        titleKey = "assistant.confirm.title.cancelInvite",
        titleParams = mapOf("name" to "Pedro"),
        details = listOf(Detail(WHO, "Pedro"), Detail(EFFECT, "O link do convite deixa de funcionar")),
        confirmLabelKey = "assistant.confirm.confirm",
        actor = "Guilherme",
        state = state,
        expiresAt = soon(state),
    )

    private fun removeMarina(state: CardState, vararg more: Detail) = MessagePart.Confirmation(
        pendingActionId = "pa-marina",
        isReinforced = true,
        titleKey = "assistant.confirm.title.removeMember",
        titleParams = mapOf("name" to "Marina"),
        details = listOf(Detail(WHO, "Marina"), Detail(EFFECT, "Marina perde o acesso à família"), *more),
        consequenceKey = "assistant.confirm.irreversible",
        confirmLabelKey = "assistant.confirm.removeMember",
        actor = "Guilherme",
        state = state,
        expiresAt = soon(state),
    )

    private val batch = cancelInvite(CardState.Pending).copy(
        pendingActionId = "pa-lote",
        titleKey = "assistant.confirm.title.batch",
        titleParams = mapOf("count" to "6"),
        details = listOf(
            "A · Peito e tríceps: descanso de 60 s em 4 exercícios",
            "B · Costas e bíceps: descanso de 60 s em 4 exercícios",
            "C · Pernas: descanso de 60 s em 4 exercícios",
            "D · Ombros e core: descanso de 60 s em 4 exercícios",
            "Treino de corrida: descanso de 60 s em 2 exercícios",
            "Mobilidade: descanso de 60 s em 3 exercícios",
        ).map { Detail("assistant.confirm.label.change", it) },
    )

    // -------------------------------------------------------------------------------------------- Proposals

    private fun workout(title: String, minutes: Int, vararg lines: String) = ProposalItem(title, "${lines.size} exercícios · $minutes min", lines = lines.toList())

    private val chestRest = arrayOf("Supino inclinado com halteres · 3 × 10 a 12 · 75 s", "Crucifixo com halteres · 3 × 12 · 60 s", "Tríceps na polia · 3 × 12 · 60 s")
    private val a = workout("A · Peito e tríceps", 45, "Supino reto com barra · 4 × 8 a 10 · 90 s", *chestRest)
    private val b = workout("B · Costas e bíceps", 45, "Puxada na frente · 4 × 8 a 10 · 90 s", "Remada curvada com barra · 3 × 10 · 75 s", "Remada unilateral com halter · 3 × 12 · 60 s", "Rosca direta com barra · 3 × 12 · 60 s")
    private val c = workout("C · Pernas", 50, "Agachamento livre · 4 × 8 a 10 · 120 s", "Leg press · 3 × 12 · 90 s", "Cadeira extensora · 3 × 12 · 60 s", "Panturrilha em pé · 4 × 15 · 45 s")
    private val d = workout("D · Ombros e core", 40, "Desenvolvimento com halteres · 4 × 10 · 75 s", "Elevação lateral · 3 × 12 · 60 s", "Prancha · 3 × 40 s · 45 s", "Abdominal infra · 3 × 15 · 45 s")

    private const val PLAN = "monta um treino de força de 4 dias para mim"
    private val planReady = text("Montei um plano de 4 treinos, na ordem A B C D. Veja se faz sentido.")

    private fun plan(state: CardState = CardState.Pending, items: List<ProposalItem> = listOf(a, b), link: CardLink? = null) = MessagePart.Proposal(
        pendingActionId = "pa-plano",
        kind = ProposalKind.WorkoutPlan,
        title = "Força 4 dias",
        subtitle = "Por estrutura · A B C D folga",
        items = items,
        noticeKey = "assistant.proposal.notice",
        isSaveEnabled = true,
        state = state,
        expiresAt = soon(state),
        link = link,
    )

    private val adjustedPlan = plan(items = listOf(workout("A · Peito e tríceps", 40, "Flexão de braço · 4 × 10 a 12 · 75 s", *chestRest), b, c))
        .copy(pendingActionId = "pa-plano-2", title = "Força 3 dias", subtitle = "Por estrutura · A B C folga")

    private val planOfLia = plan(
        items = listOf(
            workout("A · Corpo todo", 25, "Agachamento sem carga · 3 × 12 · 60 s", "Flexão com joelhos apoiados · 3 × 8 · 60 s", "Prancha · 3 × 20 s · 45 s", "Polichinelo · 3 × 30 s · 45 s"),
            workout("B · Corpo todo", 20, "Afundo sem carga · 3 × 10 · 60 s", "Remada com elástico · 3 × 12 · 60 s", "Abdominal infra · 3 × 10 · 45 s"),
        ),
    ).copy(pendingActionId = "pa-plano-lia", title = "Lia em casa", subtitle = "Semanal · terça e quinta", targetName = "Lia", hasNoticeEmphasis = true)

    private const val LUNCH = "almocei 150 g de arroz, uma concha de feijão e um filé de frango grelhado de 120 g"
    private val found = text("Achei os três alimentos. Confira antes de registrar.")

    private fun lunch(state: CardState = CardState.Pending, link: CardLink? = null) = MessagePart.Proposal(
        pendingActionId = "pa-almoco",
        kind = ProposalKind.MealLog,
        title = "Almoço",
        subtitle = "Hoje, 8 de dezembro",
        items = listOf(
            ProposalItem("Arroz branco cozido", "150 g · 195 kcal"),
            ProposalItem("Feijão carioca cozido", "1 concha (140 g) · 106 kcal"),
            ProposalItem("Filé de frango grelhado", "120 g · 191 kcal"),
        ),
        total = "492 kcal · 43 g de proteína",
        isSaveEnabled = true,
        state = state,
        expiresAt = soon(state),
        link = link,
    )

    private val snackToCheck = lunch().copy(
        pendingActionId = "pa-lanche",
        title = "Lanche da tarde",
        items = listOf(ProposalItem("Banana prata", "1 unidade (86 g) · 79 kcal", ProposalFlag.DefaultMeasure), ProposalItem("Pão de queijo da padaria", flag = ProposalFlag.NotFound)),
        total = "79 kcal · 1 g de proteína",
    )

    private val snackOfLia = lunch().copy(
        pendingActionId = "pa-lanche",
        title = "Lanche da tarde",
        targetName = "Lia",
        items = listOf(ProposalItem("Sanduíche de queijo", "meia unidade (60 g) · 165 kcal", ProposalFlag.Restriction)),
        total = "165 kcal · 8 g de proteína",
        noticeKey = "assistant.proposal.restrictionNotice",
        hasNoticeEmphasis = true,
    )

    private fun failed(key: String) = MessagePart.Notice(NoticeKind.Error, key)

    val byState: Map<String, Conversation> = mapOf(
        "escolha" to answered(
            "escolha", "comi um iogurte no lanche", text("Achei mais de um iogurte no catálogo da família. Qual deles?"),
            MessagePart.Choice("choice-iogurte", listOf("Iogurte natural integral", "Iogurte grego", "Iogurte natural desnatado").mapIndexed { index, label -> MessagePart.Choice.Option("food-$index", label) }),
        ),
        "confirmacao" to answered("confirmacao", INVITE, canCancel, cancelInvite(CardState.Pending)),
        "reforcada" to answered("reforcada", REMOVE, check, removeMarina(CardState.Pending, Detail("assistant.confirm.label.data", "Os dados dela nesta família são apagados"))),
        "confirmada" to answered("confirmada", INVITE, canCancel, cancelInvite(CardState.Done))
            .then(text("Convite cancelado."), MessagePart.ResultCard("act-029", ActionDomain.Family, "Convite do Pedro", "Cancelado", link = CardLink("family.members"))),
        "cancelada" to answered("cancelada", INVITE, canCancel, cancelInvite(CardState.Rejected)).then(text("Tudo bem, não cancelei o convite.")),
        "expirada" to answered("expirada", INVITE, canCancel, cancelInvite(CardState.Expired)),
        "lote" to answered("lote", "troca o descanso para 60 segundos em todos os exercícios dos meus treinos", text("São 6 alterações. Confira a lista antes de confirmar."), batch),
        "sem-permissao" to answered("sem-permissao", REMOVE, check, removeMarina(CardState.Rejected)).then(MessagePart.Notice(NoticeKind.Permission, "assistant.error.permission")),
        "so-na-tela" to answered(
            "so-na-tela", "exclui a família inteira",
            text("Excluir a família apaga os dados de todos e não pode ser desfeito."), text("Por segurança, isso só pode ser feito na tela da família."), MessagePart.OpenScreen(CardLink("family.settings")),
        ),
        "convite" to answered(
            "convite", "convida a ana para a família", text("Criei o convite da Ana. Ele vale por 7 dias."),
            MessagePart.ResultCard("act-044", ActionDomain.Family, "Convite da Ana", "Válido até 15 dez", link = CardLink("family.members")), MessagePart.ShareInvite("inv-ana"),
        ),
        "leitor" to answered("leitor", "escaneia este alimento", text("Abra o leitor e aponte para o código de barras da embalagem."), MessagePart.OpenScanner),
        "plano" to answered("plano-antes", PLAN, text("Você treina com quais equipamentos?")).followedBy(answered("plano", "academia completa", planReady, plan(items = listOf(a, b, c, d)))),
        "ajustar" to answered("ajustar", PLAN, planReady, plan()),
        "plano-ajustado" to answered("plano-antigo", PLAN, planReady, plan(CardState.Superseded, listOf(a)))
            .followedBy(answered("plano-novo", "troca o supino por flexão e tira o treino D", text("Troquei o supino reto por flexão de braço e tirei o treino D."), adjustedPlan)),
        "plano-salvo" to answered("plano-salvo", PLAN, planReady, plan(CardState.Done, link = CardLink("health.plan"))).then(text("Plano salvo. O plano anterior ficou guardado como inativo.")),
        "plano-dependente" to answered("plano-dependente", "monta um treino para a lia, duas vezes por semana, em casa", text("Montei dois treinos curtos, sem carga, para fazer em casa."), planOfLia),
        "plano-expirado" to answered("plano-expirado", PLAN, planReady, plan(CardState.Expired)),
        "plano-descartado" to answered("plano-descartado", PLAN, planReady, plan(CardState.Rejected)),
        "plano-falha" to answered("plano-falha", PLAN, planReady, plan(), failed("assistant.proposal.saveFailedPlan")),
        "refeicao" to answered("refeicao", LUNCH, found, lunch()),
        "refeicao-marcas" to answered("refeicao-marcas", "comi uma banana e um pão de queijo da padaria", text("Usei a medida padrão da banana. Não achei o pão de queijo da padaria."), snackToCheck)
            .then(text("Posso registrar só as calorias do pão de queijo, se você me disser quantas.")),
        "refeicao-dependente" to answered("refeicao-dependente", "a lia comeu meio sanduíche de queijo no lanche", text("Confira o lanche da Lia antes de registrar."), snackOfLia),
        "refeicao-registrada" to answered("refeicao-registrada", LUNCH, found, lunch(CardState.Done, CardLink("nutrition.diary"))).then(text("Almoço registrado no seu diário.")),
        "refeicao-falha" to answered("refeicao-falha", LUNCH, found, lunch(), failed("assistant.proposal.logFailed")),
    )
}
