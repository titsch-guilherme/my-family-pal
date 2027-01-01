package com.myfamilypal.feature.assistant

import android.app.Application
import android.content.Intent
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.hasScrollToIndexAction
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipeDown
import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.assistant.adapters.inbound.cardText
import com.myfamilypal.feature.assistant.domain.ActionDomain
import com.myfamilypal.feature.assistant.domain.AnswerEvent
import com.myfamilypal.feature.assistant.domain.CardState
import com.myfamilypal.feature.assistant.domain.Chosen
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.Decision
import com.myfamilypal.feature.assistant.domain.Message
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.NoticeKind
import com.myfamilypal.feature.assistant.domain.Resolution
import com.myfamilypal.feature.assistant.domain.SharedInvite
import com.myfamilypal.feature.assistant.fake.PrototypeConversations
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File
import java.time.Instant
import kotlin.test.assertEquals
import kotlin.test.assertNotEquals
import kotlin.test.assertTrue

/** What waits for a touch of the person, mocked layer: the real screen and rules over a scripted service, in Portuguese on a phone. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class DecisionCardsTest {
    @get:Rule val compose = createComposeRule()

    private fun shown(state: String, change: (MessagePart) -> MessagePart = { it }): AssistantHarness {
        val talk = PrototypeConversations.byState.getValue(state)
        return AssistantHarness(compose, initial = talk.copy(messages = talk.messages.map { it.copy(parts = it.parts.map(change)) }))
    }

    private fun AssistantHarness.resolves(resolution: Resolution, stored: String? = null) {
        if (stored != null) gateway.stored = MfpResult.Success(PrototypeConversations.byState.getValue(stored))
        gateway.resolution.complete(MfpResult.Success(resolution))
        settle()
    }

    private fun AssistantHarness.answers(text: String, vararg parts: MessagePart) {
        val started = AnswerEvent.Started("c1", "a9")
        says(started, AnswerEvent.TextDelta("a9", 0, text), *parts.mapIndexed { at, part -> AnswerEvent.PartAdded("a9", at + 1, part) }.toTypedArray(), AnswerEvent.Completed("a9"))
        ends()
    }

    @Test
    fun `(RF-IA-CONVERSA-004) C03 Escolha por botão - the touch is the request, sent again as it was`() {
        val app = shown("escolha")
        app.tap("Iogurte grego")
        val sent = app.requests.single()
        assertEquals("Iogurte grego" to Chosen("choice-iogurte", "food-1"), sent.text to sent.choice)
        app.hasButton("Iogurte natural integral", enabled = false)
        app.ends(MfpError.Network())
        app.tap("Tentar de novo")
        assertEquals(sent, app.requests.last())
    }

    @Test
    fun `(RF-IA-LIMITES-004) C02 Confirmação simples - the summary, in whose name, and nothing done before the touch`() {
        val app = shown("confirmacao")
        app.sees("Cancelar o convite de Pedro", "O link do convite deixa de funcionar")
        app.seesTimes("Em nome de Guilherme", 2)
        app.hasButton("Confirmar")
        app.hasButton("Cancelar")
        assertEquals(emptyList(), app.gateway.decided)
    }

    @Test
    fun `(RF-IA-LIMITES-004) C03 Confirmação reforçada - what is lost, and the action named on the button`() {
        val app = shown("reforcada")
        app.sees("Remover Marina da família", "Os dados dela nesta família são apagados", "Isso não pode ser desfeito.")
        app.hasButton("Remover Marina")
        app.hasNoButton("Confirmar")
    }

    @Test
    fun `(RF-IA-LIMITES-004) C04 Ação que só pode ser feita na interface - a button to the screen`() {
        val app = shown("so-na-tela")
        app.tap("Abrir na tela")
        assertEquals(listOf<MfpRoute>(MfpRoute.Family), app.wentTo)
    }

    @Test
    fun `(RF-IA-LIMITES-005) C01 Confirmação por botão - confirmed, and then what was done, read from the service`() {
        val app = shown("confirmacao")
        app.tap("Confirmar")
        assertEquals(listOf("pa-pedro" to Decision.Confirm), app.gateway.decided)
        app.resolves(Resolution.Done, stored = "confirmada")
        app.sees("Confirmada", "Convite cancelado.", "Convite do Pedro")
        app.hasNoButton("Confirmar")
        assertEquals(emptyList(), app.requests)
    }

    @Test
    fun `(RF-IA-LIMITES-005) C03 Confirmação expira - by itself on the screen, and it can be asked again`() {
        val expiry = Instant.now().plusSeconds(1)
        val app = shown("confirmacao") { if (it is MessagePart.Confirmation) it.copy(expiresAt = expiry) else it }
        app.hasButton("Confirmar")
        Thread.sleep(1_100)
        compose.mainClock.advanceTimeBy(1_100)
        app.settle()
        app.sees("Esta confirmação expirou")
        app.hasNoButton("Confirmar")
        app.tap("Pedir de novo")
        assertEquals("cancela o convite do pedro", app.requests.single().text)
    }

    @Test
    fun `(RF-IA-LIMITES-005) C03 Confirmação expira - the service says so when the touch is late`() {
        val app = shown("confirmacao")
        app.tap("Confirmar")
        app.resolves(Resolution.Expired)
        app.sees("Esta confirmação expirou")
    }

    @Test
    fun `(RF-IA-LIMITES-005) C04 Outro pedido cancela a confirmação`() {
        val app = shown("confirmacao")
        app.send("deixa para lá, quais receitas temos?")
        app.sees("Cancelada")
        app.hasNoButton("Confirmar")
    }

    @Test
    fun `(RF-IA-LIMITES-005) C05 Toque repetido - decided once, and nothing else can be asked meanwhile`() {
        val app = shown("confirmacao")
        app.tap("Confirmar")
        app.tap("Confirmar")
        app.hasButton("Cancelar", enabled = false)
        app.send("oi")
        assertEquals(1 to 0, app.gateway.decided.size to app.requests.size)
        app.sees("oi")
    }

    @Test
    fun `(RF-IA-LIMITES-005) C06 Cancelar - nothing is changed`() {
        val app = shown("confirmacao")
        app.tap("Cancelar")
        assertEquals(listOf("pa-pedro" to Decision.Reject), app.gateway.decided)
        app.resolves(Resolution.Rejected)
        app.sees("Cancelada")
    }

    @Test
    fun `a touch with no answer changes nothing by itself - what the service keeps tells`() {
        val app = shown("confirmacao")
        app.gateway.stored = MfpResult.Success(PrototypeConversations.byState.getValue("cancelada"))
        app.tap("Confirmar")
        app.gateway.resolution.complete(MfpResult.Failure(MfpError.Network()))
        app.settle()
        app.sees("Cancelada", "Tudo bem, não cancelei o convite.")
    }

    /** The title and the button come as keys of the catalog, from any area of the product: each card needs its words. */
    @Test
    fun `(RF-IA-LIMITES-005) C01 Confirmação por botão - every change the service asks to confirm has its title and its button here`() {
        val tools = File(System.getProperty("user.dir"), "../../../../servicos/api-agente/src/adapters/outbound/tools")
        // Never on a confirmation: the title of a command made at once and of two cards with a button of their own.
        val elsewhere = setOf("preferences.training", "recipes.newRecipeTitle", "session.startWorkout")
        val keys = tools.listFiles { file -> file.extension == "ts" && "generated" !in file.name }.orEmpty().flatMap { file ->
            Regex("""\b(?:title|confirm|titleKey|confirmLabelKey): '([^']+)'""").findAll(file.readText()).map { it.groupValues[1] }
        }.toSet() - elsewhere
        assertTrue(keys.size > 60, "only ${keys.size} in $tools")
        val words = mutableMapOf<String, String?>()
        compose.setContent { keys.forEach { words[it] = cardText(it, mapOf("name" to "Lia")) } }
        compose.waitForIdle()
        assertEquals(emptySet(), words.filterValues { it.isNullOrBlank() || '%' in it || '{' in it }.keys)
        assertEquals("Renomear a família", words["family.rename"])
    }

    @Test
    fun `a change this version cannot name can only be cancelled`() {
        val app = shown("confirmacao") { if (it is MessagePart.Confirmation) it.copy(titleKey = "assistant.confirm.title.somethingNew") else it }
        app.hasNoButton("Confirmar")
        app.hasButton("Cancelar")
        app.doesNotSee("somethingNew")
    }

    @Test
    fun `offline, a card waits`() {
        val app = shown("confirmacao")
        app.setOnline(false)
        app.hasButton("Confirmar", enabled = false)
    }

    @Test
    fun `(RF-IA-LIMITES-010) C02 Papel muda entre o resumo e a confirmação - the notice, with nothing to try again`() {
        val app = shown("sem-permissao")
        app.sees("Você não tem mais permissão para isso.", "Cancelada")
        app.hasNoButton("Tentar de novo")
    }

    @Test
    fun `(RF-IA-LIMITES-011) C01 Muitas alterações em um pedido - one per line`() {
        val app = shown("lote")
        app.sees("Fazer 6 alterações", "A · Peito e tríceps: descanso de 60 s em 4 exercícios", "Mobilidade: descanso de 60 s em 3 exercícios", "6.")
        app.doesNotSee("Alteração")
    }

    @Test
    fun `(RF-IA-LIMITES-011) C03 Falha no meio do lote - what was done and what was not`() {
        val app = shown("lote")
        val batch = PrototypeConversations.byState.getValue("lote")
        val answer = batch.messages.last()
        val confirmed = answer.parts.map { if (it is MessagePart.Confirmation) it.copy(state = CardState.Done) else it }
        app.gateway.stored = MfpResult.Success(
            batch.copy(
                messages = batch.messages.dropLast(1) + answer.copy(
                    parts = confirmed + MessagePart.ResultCard("a-1", ActionDomain.Health, "Peito e tríceps") +
                        MessagePart.Notice(NoticeKind.Error, "assistant.error.partial", mapOf("item" to "Mobilidade")),
                ),
            ),
        )
        app.tap("Confirmar")
        app.resolves(Resolution.Failed)
        app.sees("Não foi salvo: Mobilidade")
        app.hasNoButton("Confirmar")
    }

    @Test
    fun `(RF-IA-PLANOS-001) C05 Ajustar pelo botão - the field asks what to change, and the old proposal is replaced`() {
        val app = shown("ajustar")
        app.tap("Ajustar")
        app.field.assertIsFocused()
        assertEquals("O que você quer mudar?", app.hint)
        app.send("tira o treino B")
        val plan = PrototypeConversations.byState.getValue("ajustar").messages.last().parts.filterIsInstance<MessagePart.Proposal>().single()
        app.answers("Tirei.", plan.copy(pendingActionId = "pa-2", title = "Força 3 dias"))
        app.sees("Substituída", "Força 3 dias")
        assertEquals(null, app.hint)
    }

    @Test
    fun `(RF-IA-PLANOS-001) C09 Proposta expira - another request, which is no adjustment of it`() {
        val app = shown("ajustar")
        app.send("quais receitas temos?")
        app.answers("Três.")
        app.sees("Esta proposta expirou")
        app.doesNotSee("Substituída")
    }

    @Test
    fun `(RF-IA-REGISTRO-001) C02 Nada registrado sem o toque - all that will be saved is on the card`() {
        val app = shown("refeicao")
        app.sees("Proposta de refeição".uppercase(), "Arroz branco cozido", "150 g · 195 kcal", "Total", "492 kcal · 43 g de proteína")
        assertEquals(emptyList(), app.gateway.decided)
    }

    @Test
    fun `(RF-IA-REGISTRO-001) C03 Registrar - one touch saves, and the diary is one touch away`() {
        val app = shown("refeicao")
        app.tap("Registrar")
        app.sees("Salvando…")
        app.hasButton("Descartar", enabled = false)
        app.resolves(Resolution.Done, stored = "refeicao-registrada")
        app.sees("Registrada", "Almoço registrado no seu diário.")
        app.tap("Abrir")
        assertEquals(listOf<MfpRoute>(MfpRoute.Diary()), app.wentTo)
    }

    @Test
    fun `(RF-IA-REGISTRO-001) C13 Tudo ou nada - what was not saved is saved again as it is on the card`() {
        val app = shown("refeicao")
        app.tap("Registrar")
        app.resolves(Resolution.Failed, stored = "refeicao-falha")
        app.sees("Não consegui registrar. Nada foi alterado.")
        app.tap("Tentar de novo")
        assertEquals(listOf("pa-almoco" to Decision.Confirm, "pa-almoco" to Decision.Confirm), app.gateway.decided)
        assertEquals(emptyList(), app.requests)
    }

    @Test
    fun `what has to be solved first cannot be saved, and can be discarded`() {
        val app = shown("refeicao-marcas") { if (it is MessagePart.Proposal) it.copy(isSaveEnabled = false) else it }
        app.sees("Medida padrão", "Não encontrado")
        app.hasButton("Registrar", enabled = false)
        app.tap("Descartar")
        app.resolves(Resolution.Rejected)
        app.sees("Descartada")
    }

    @Test
    fun `an answer that is only a card shows`() {
        val app = AssistantHarness(compose)
        app.send("cancela o convite")
        val card = PrototypeConversations.byState.getValue("confirmacao").messages.last().parts.last()
        app.says(AnswerEvent.Started("c1", "a1"), AnswerEvent.PartAdded("a1", 0, card))
        app.says(AnswerEvent.Completed("a1"))
        app.ends()
        app.sees("Cancelar o convite de Pedro")
        assertNotEquals(CardState.Expired, (card as MessagePart.Card).state)
        assertEquals(1, app.announced().count { "Cancelar o convite de Pedro" in it })
    }

    @Test
    fun `an older question can no longer be answered by its buttons`() {
        val talk = PrototypeConversations.byState.getValue("escolha")
        val app = AssistantHarness(compose, initial = Conversation("c1", talk.messages + Message("m9", talk.messages[0].role, talk.messages[0].state, listOf(MessagePart.Text("deixa")))))
        app.hasButton("Iogurte grego", enabled = false)
    }

    @Test
    @Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp")
    fun `(RF-IA-CONVERSA-011) C03 Texto chegando - who flings back to the start of the conversation stays there`() {
        shown("plano")
        val list = compose.onNode(hasScrollToIndexAction())
        val place = { list.fetchSemanticsNode().config[SemanticsProperties.VerticalScrollAxisRange].value() }
        assertNotEquals(0f, place())
        repeat(8) { list.performTouchInput { swipeDown() } }
        compose.waitForIdle()
        assertEquals(0f, place())
    }

    private val shareSheets get() = generateSequence { shadowOf(ApplicationProvider.getApplicationContext<Application>()).nextStartedActivity }
        .map { it.getParcelableExtra(Intent.EXTRA_INTENT, Intent::class.java)?.getStringExtra(Intent.EXTRA_TEXT) }.toList()

    @Test
    fun `(RF-IA-CONVERSA-010) C04 Nada sai do dispositivo sem toque - the touch opens the share sheet with the link read then`() {
        val app = shown("convite")
        assertEquals(emptyList(), app.gateway.invitesRead)
        // An invite just made may not be in the readings of the family yet.
        app.gateway.invites += listOf(MfpResult.Failure(MfpError.NotFound()), MfpResult.Success(SharedInvite("https://my-family-pal.com/i/abc", "Guilherme", "Família Castro")))
        app.tap("Compartilhar convite")
        assertEquals(emptyList(), shareSheets)
        app.leaveOpen(seconds = 4)
        assertEquals(listOf<String?>("Guilherme convidou você para a família Família Castro no My Family Pal. Toque para entrar: https://my-family-pal.com/i/abc"), shareSheets)
        assertEquals(listOf("inv-ana", "inv-ana"), app.gateway.invitesRead)
    }

    @Test
    fun `(RF-IA-CONVERSA-010) says when the link of the invite cannot be read, and lets the person try again`() {
        val app = shown("convite")
        app.gateway.invites += List(3) { MfpResult.Failure(MfpError.Network()) }
        app.tap("Compartilhar convite")
        app.leaveOpen(seconds = 4)
        app.sees("Não foi possível recuperar o link deste convite.")
        app.tap("Fechar")
        assertEquals(emptyList(), shareSheets)
        app.hasButton("Compartilhar convite")
    }

    @Test
    fun `(RF-IA-CONVERSA-010) shares nothing without a connection`() {
        val app = shown("convite")
        app.setOnline(false)
        app.hasButton("Compartilhar convite", enabled = false)
    }

    @Test
    fun `(RF-IA-CONVERSA-010) C02 Ler código de barras - the reader opens at the touch, and the code read is asked`() {
        val app = shown("leitor")
        app.tap("Abrir leitor")
        assertEquals(listOf<MfpRoute>(MfpRoute.AssistantBarcode), app.wentTo)
        app.createdFood.giveCode("7891000100103")
        app.settle()
        assertEquals("7891000100103", app.requests.single().text)
        assertEquals(null, app.createdFood.scannedCode.value)
    }
}
