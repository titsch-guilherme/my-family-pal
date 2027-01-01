package com.myfamilypal.feature.assistant.fake

import com.myfamilypal.feature.assistant.domain.CardLink
import com.myfamilypal.feature.assistant.domain.CardState
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.MessageState
import com.myfamilypal.feature.assistant.domain.NoticeKind
import com.myfamilypal.feature.assistant.domain.Photo
import com.myfamilypal.feature.assistant.domain.ProposalFlag
import com.myfamilypal.feature.assistant.domain.ProposalItem
import com.myfamilypal.feature.assistant.domain.ProposalKind
import com.myfamilypal.feature.assistant.fake.PrototypeConversations.exchange
import com.myfamilypal.feature.assistant.fake.PrototypeConversations.text
import com.myfamilypal.feature.assistant.fake.PrototypeDecisions.soon

/** Requests made with a photo, and recipes read from one, of the approved prototype (RF-IA-CONVERSA-014, RF-IA-RECEITA-001). */
internal object PrototypePhotos {
    private const val THIS_RECIPE = "cria essa receita"

    /** No picture: the app draws a camera in its place, as the prototype. */
    private val somePhoto = Photo(ByteArray(1))

    private fun withPhoto(id: String, request: String, vararg answer: MessagePart, photo: Photo? = somePhoto): Conversation {
        val said = exchange(id, request, MessageState.Complete, *answer)
        val asked = said.messages.first()
        return said.copy(messages = listOf(asked.copy(parts = listOf(MessagePart.Attachment) + asked.parts, photo = photo)) + said.messages.drop(1))
    }

    private fun proposal(kind: ProposalKind, id: String, title: String, items: List<ProposalItem>, total: String? = null, subtitle: String? = null, state: CardState = CardState.Pending) =
        MessagePart.Proposal(id, kind, title, subtitle, items = items, total = total, isSaveEnabled = true, state = state, expiresAt = soon(state))

    private val lunch = proposal(
        ProposalKind.MealLog, "pa-foto", "Almoço · hoje",
        listOf(
            ProposalItem("Arroz branco cozido", "1 escumadeira (90 g) · 117 kcal", ProposalFlag.DefaultMeasure),
            ProposalItem("Feijão carioca cozido", "1 concha (140 g) · 106 kcal", ProposalFlag.DefaultMeasure),
            ProposalItem("Filé de frango grelhado", "1 filé (120 g) · 191 kcal", ProposalFlag.DefaultMeasure),
        ),
        total = "414 kcal · 36 g de proteína",
    )

    private val pumpkin = listOf(ProposalItem("Abóbora cabotiá", "600 g"), ProposalItem("Cebola", "1 unidade (110 g)"))
    private val seasoning = listOf(ProposalItem("Alho", "2 dentes (6 g)"), ProposalItem("Azeite de oliva", "1 colher de sopa (13 g)"))
    private fun soup(items: List<ProposalItem>, total: String? = null, state: CardState = CardState.Pending) =
        proposal(ProposalKind.Recipe, "pa-receita", "Creme de abóbora", items, total, "4 porções · 40 min · Almoço e jantar", state)

    private val toSolve = soup(pumpkin + seasoning + ProposalItem("Gengibre em pó", flag = ProposalFlag.NotFound) + ProposalItem("Sal", flag = ProposalFlag.NoQuantity)).copy(isSaveEnabled = false)
    private fun ready(state: CardState = CardState.Pending) =
        soup(pumpkin + seasoning + ProposalItem("Gengibre", "1 colher de chá (2 g)"), "118 kcal por porção", state).copy(pendingActionId = "pa-receita-2")

    private val twoToSolve = text("Li a receita. Dois ingredientes precisam da sua atenção antes de salvar.")
    private val notRead = text("Não consegui ler uma receita nessa foto. Tente outra foto ou cole o texto.")
    private val askForPhoto = arrayOf(text("Tire uma foto da receita escrita ou escolha uma da galeria."), MessagePart.PickPhoto)
    private const val BY_PHOTO = "quero criar uma receita por foto"

    val byState: Map<String, Conversation> by lazy {
        mapOf(
            "foto-prato" to withPhoto("foto-prato", "registra meu almoço", text("Reconheci três alimentos. Confira as quantidades antes de registrar."), lunch),
            "foto-embalagem" to withPhoto("foto-embalagem", "que alimento é esse?", text("Parece ser Iogurte natural integral. Para confirmar, leia o código de barras."), MessagePart.OpenScanner),
            "foto-equipamento" to withPhoto("foto-equipamento", "que exercício eu faço aqui?", text("Parece uma polia alta. Você pode fazer puxada na polia, tríceps corda e pullover na polia.")),
            "foto-saude" to withPhoto("foto-saude", "o que é essa mancha?", MessagePart.Notice(NoticeKind.Safety, "assistant.photo.health")),
            "foto-ilegivel" to withPhoto("foto-ilegivel", THIS_RECIPE, notRead),
            // The same, opened again on another device: the photo stayed on the one that sent it.
            "foto-historico" to withPhoto("foto-historico", THIS_RECIPE, notRead, photo = null),
            "receita-foto" to exchange("receita-foto", BY_PHOTO, MessageState.Complete, *askForPhoto),
            "foto-recusada" to exchange("foto-recusada", BY_PHOTO, MessageState.Complete, *askForPhoto),
            "receita" to withPhoto("receita", THIS_RECIPE, twoToSolve, toSolve).run {
                copy(messages = messages + exchange("receita-depois", "", MessageState.Complete, text("Posso trocar o gengibre em pó por Gengibre, do catálogo, e tirar o sal.")).messages.last())
            },
            "receita-pronta" to withPhoto("receita-antes", THIS_RECIPE, twoToSolve, soup(pumpkin, state = CardState.Superseded).copy(isSaveEnabled = false)).run {
                copy(messages = messages + exchange("receita-pronta", "pode trocar e tirar o sal", MessageState.Complete, text("Feito. Agora todos os ingredientes estão no catálogo."), ready()).messages)
            },
            "receita-salva" to withPhoto("receita-salva", THIS_RECIPE, text("Li a receita e todos os ingredientes estão no catálogo."), ready(CardState.Done).copy(link = CardLink("nutrition.recipe", "rec-creme"))),
        )
    }
}
