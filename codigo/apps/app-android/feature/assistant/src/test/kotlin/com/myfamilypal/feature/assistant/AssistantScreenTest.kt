package com.myfamilypal.feature.assistant

import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertIsNotFocused
import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.AssistantField
import com.myfamilypal.core.navigation.MemberPreferences
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.PreferencesBackend
import com.myfamilypal.core.navigation.PreferencesUpdate
import com.myfamilypal.feature.assistant.domain.ActionDomain
import com.myfamilypal.feature.assistant.domain.AnswerEvent
import com.myfamilypal.feature.assistant.domain.CardLink
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.Message
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.MessageState
import com.myfamilypal.feature.assistant.domain.NoticeKind
import com.myfamilypal.feature.assistant.domain.Role
import com.myfamilypal.feature.assistant.fake.PrototypeConversations
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNotEquals

/** The start and the conversation of the assistant, mocked layer: the real screen and rules over a scripted service, in Portuguese on a phone. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class AssistantScreenTest {
    @get:Rule val compose = createComposeRule()

    private val started = AnswerEvent.Started("c1", "a1")
    private val done = AnswerEvent.Completed("a1")
    private fun says(text: String) = AnswerEvent.TextDelta("a1", 0, text)
    private fun start(state: String) = ScriptedGateway(MfpResult.Success(PrototypeConversations.start(state)))
    private fun refused(kind: NoticeKind, key: String, params: Map<String, String> = emptyMap(), retry: Boolean = false) =
        AnswerEvent.Failed("a1", MessagePart.Notice(kind, key, params, retry))
    private fun old(text: String) = Conversation("c1", listOf(Message("m1", Role.User, MessageState.Complete, listOf(MessagePart.Text(text)))))

    @Test
    fun `(RF-IA-CONVERSA-001) C01 Abrir o assistente - the question, the suggestions, the field and in whose name`() {
        val app = AssistantHarness(compose)
        app.sees("Como posso ajudar hoje?", "Em nome de Guilherme", "Montar o cardápio da semana")
        app.field.assertIsEnabled()
        app.hasButton("Enviar", enabled = false)
        assertEquals(emptyList(), app.requests)
    }

    @Test
    fun `(RF-IA-CONVERSA-001) C02 Sem sessão ou sem família - who has no family goes to the entry of the app`() {
        val app = AssistantHarness(compose, ScriptedGateway(MfpResult.Failure(MfpError.Forbidden("not-a-family-member"))))
        assertEquals(emptyList(), app.wentTo)
        // A person who has just joined may not be known by the service yet: only after a few tries.
        app.leaveOpen(8)
        assertEquals(listOf<MfpRoute>(MfpRoute.AccountStart), app.wentTo)
    }

    @Test
    fun `(RF-IA-LIMITES-010) C01 Usuário removido com conversa aberta - the request is refused, and the app says so in its entry`() {
        val app = AssistantHarness(compose, initial = old("quais receitas temos?"))
        app.gateway.start = MfpResult.Failure(MfpError.Forbidden("not-a-family-member"))
        app.send("e de sobremesa?")
        app.ends(MfpError.Forbidden("not-a-family-member"))
        app.leaveOpen(8)
        // "Você não faz mais parte da família…" is shown by the entry of the app (module 01).
        assertEquals(listOf<MfpRoute>(MfpRoute.AccountStart), app.wentTo)
    }

    @Test
    fun `(RF-INI-RESUMO-005) C01 Abrir o assistente pelo Início - the focus is on the field, and only that time`() {
        val asked = AssistantField().apply { ask() }
        val app = AssistantHarness(compose, asked = asked)
        app.field.assertIsFocused()
        assertEquals(emptyList(), app.requests)
        assertFalse(asked.take())
    }

    @Test
    fun `opened by its tab, the field waits for the touch`() {
        AssistantHarness(compose).field.assertIsNotFocused()
    }

    @Test
    fun `(RF-IA-CONVERSA-006) C01 Sugestões para administrador - includes inviting someone`() {
        AssistantHarness(compose).offers("Montar o cardápio da semana", "Registrar o que comi", "Criar um treino", "Convidar alguém")
    }

    @Test
    fun `(RF-IA-CONVERSA-006) C02 Sugestões para membro - only those the service sent, and none the app does not know`() {
        val member = PrototypeConversations.start("inicio-membro")
        val app = AssistantHarness(compose, ScriptedGateway(MfpResult.Success(member.copy(suggestions = member.suggestions + "somethingNew"))))
        app.offers("Registrar meu peso")
        app.sees("Em nome de Marina")
        app.doesNotSee("Convidar alguém", "somethingNew")
    }

    @Test
    fun `(RF-IA-CONVERSA-006) C03 Sugestões para dependente com conta - only about their own data`() {
        val app = AssistantHarness(compose, start("inicio-dependente"))
        app.offers("Ver meu treino de hoje", "Registrar o que comi", "Registrar meu peso")
        app.sees("Em nome de Lia")
        app.doesNotSee("Convidar alguém", "Montar o cardápio da semana", "Criar um treino")
    }

    @Test
    fun `(RF-IA-CONVERSA-006) C04 Tocar em uma sugestão - its text is sent as a request`() {
        val app = AssistantHarness(compose)
        app.tap("Convidar alguém")
        assertEquals("Convidar alguém" to "invite", app.requests.single().let { it.text to it.suggestionId })
        app.sees("Convidar alguém", "Pensando")
        app.doesNotSee("Registrar o que comi")
    }

    @Test
    fun `(RF-IA-CONVERSA-008) C01 Erro do serviço - trying again takes the place of the attempt that failed`() {
        val app = AssistantHarness(compose)
        app.send("registra meu peso")
        app.says(started, refused(NoticeKind.Error, "assistant.error.failed", retry = true))
        app.ends()
        app.sees("Não consegui concluir. Nada foi alterado.")
        app.tap("Tentar de novo")
        assertEquals(listOf("registra meu peso", "registra meu peso"), app.requests.map { it.text })
        // The failed answer already exists on the service: the same id would only repeat it.
        assertNotEquals(app.requests[0].clientMessageId, app.requests[1].clientMessageId)
        app.doesNotSee("Não consegui concluir")
        app.says(started, says("Registrado."), done)
        app.ends()
        app.sees("Registrado.")
        app.seesTimes("registra meu peso", 1)
    }

    @Test
    fun `(RF-IA-CONVERSA-011) C01 Pensando - the request shows at once`() {
        val app = AssistantHarness(compose)
        app.send("quais receitas temos?")
        app.sees("quais receitas temos?", "Pensando")
        app.doesNotSee("Como posso ajudar hoje?")
    }

    @Test
    fun `(RF-IA-CONVERSA-011) C02 Consultando e salvando - what the assistant is doing`() {
        val app = AssistantHarness(compose)
        app.send("registra meu peso")
        app.says(started, AnswerEvent.ToolStarted("a1", "assistant.status.reading"))
        app.sees("Consultando")
        app.says(AnswerEvent.ToolFinished("a1"), AnswerEvent.ToolStarted("a1", "assistant.status.saving"))
        app.sees("Salvando")
        app.doesNotSee("Consultando")
    }

    @Test
    fun `(RF-IA-CONVERSA-011) C03 Texto chegando - little by little, with Parar in the place of Enviar`() {
        val app = AssistantHarness(compose)
        app.send("quais receitas temos?")
        app.says(started, says("Vocês têm"))
        app.sees("Vocês têm")
        app.hasButton("Parar")
        app.hasNoButton("Enviar")
        app.says(says(" 3 receitas."))
        app.sees("Vocês têm 3 receitas.")
        app.says(done)
        app.ends()
        app.hasNoButton("Parar")
    }

    @Test
    fun `(RF-IA-CONVERSA-011) C04 Parar a resposta - the text stays where it is, and the service is told`() {
        val app = AssistantHarness(compose)
        app.send("quais receitas temos?")
        app.says(started, says("Vocês têm"))
        app.tap("Parar")
        app.says(says(" 3 receitas."))
        app.sees("Vocês têm", "Resposta interrompida")
        app.doesNotSee("3 receitas")
        assertEquals(listOf("c1" to "a1"), app.gateway.stopped)
        app.hasButton("Enviar", enabled = false)
    }

    @Test
    fun `(RF-IA-CONVERSA-011) C06 Um pedido de cada vez - the next one can be written, not sent`() {
        val app = AssistantHarness(compose)
        app.send("quais receitas temos?")
        app.write("e as de frango?")
        app.hasNoButton("Enviar")
        assertEquals(1, app.requests.size)
        app.says(started, says("Três."), done)
        app.ends()
        app.tap("Enviar")
        assertEquals("e as de frango?", app.requests.last().text)
    }

    @Test
    fun `(RF-IA-CONVERSA-011) C07 Leitor de tela - the bubble is announced only when it ends, with who said it`() {
        val app = AssistantHarness(compose)
        app.send("quais receitas temos?")
        app.says(started, says("Vocês têm"))
        assertEquals(emptyList(), app.announced().filter { "Vocês têm" in it })
        app.says(says(" 3 receitas."), done)
        app.ends()
        assertEquals(1, app.announced().count { it == listOf("Assistente disse", "Vocês têm 3 receitas.") }, "${app.announced()}")
    }

    @Test
    fun `(RF-IA-CONVERSA-012) C01 Limite do mês atingido - the date, the field off and the conversation still there`() {
        val app = AssistantHarness(compose, start("limite"), old("pedido antigo"))
        app.sees("1º de janeiro", "pedido antigo")
        app.field.assertIsNotEnabled()
    }

    @Test
    fun `(RF-IA-CONVERSA-012) C02 Limite atingido no meio de uma conversa - the next request receives the notice`() {
        val app = AssistantHarness(compose)
        app.gateway.start = start("limite").start
        app.send("oi")
        app.says(refused(NoticeKind.Limit, "assistant.limit.title", mapOf("date" to "2027-01-01")))
        app.ends()
        app.field.assertIsNotEnabled()
        app.hasNoButton("Tentar de novo")
        // In the conversation and above it.
        app.seesTimes("1º de janeiro", 2)
    }

    @Test
    fun `(RF-IA-CONVERSA-012) C03 Muitos pedidos em pouco tempo - the notice, and the field stays on`() {
        val app = AssistantHarness(compose)
        app.send("e o de amanhã?")
        app.says(refused(NoticeKind.Limit, "assistant.error.rate"))
        app.ends()
        app.sees("Muitos pedidos em pouco tempo. Tente de novo em instantes.")
        app.field.assertIsEnabled()
    }

    @Test
    fun `(RF-IA-CONVERSA-012) C04 Assistente indisponível - trying again sends the same request, once on the screen`() {
        val app = AssistantHarness(compose)
        app.send("o que tem hoje?")
        app.says(refused(NoticeKind.Unavailable, "assistant.unavailable.title", retry = true))
        app.ends()
        app.sees("Assistente indisponível")
        app.tap("Tentar de novo")
        assertEquals(app.requests[0].clientMessageId, app.requests[1].clientMessageId)
        app.seesTimes("o que tem hoje?", 1)
        app.doesNotSee("Assistente indisponível")
    }

    @Test
    fun `(RF-IA-CONVERSA-012) C05 Mensagem longa demais - the counter, and nothing can be sent`() {
        val app = AssistantHarness(compose)
        app.write("🍎".repeat(2_000))
        app.hasButton("Enviar")
        app.write(PrototypeConversations.longDraft)
        app.sees("2.140 de 2.000")
        app.hasButton("Enviar", enabled = false)
    }

    @Test
    fun `(RF-IA-CONVERSA-013) C01 Abrir sem conexão - the notice, and what was loaded can still be read`() {
        val app = AssistantHarness(compose, initial = old("pedido antigo"), online = false)
        app.sees("Sem conexão. O assistente precisa de internet.", "pedido antigo")
        app.field.assertIsNotEnabled()
        app.setOnline(true)
        app.field.assertIsEnabled()
        app.doesNotSee("Sem conexão")
    }

    @Test
    fun `(RF-IA-CONVERSA-013) C02 Enviar sem conexão - not sent, and only a tap sends it again`() {
        val app = AssistantHarness(compose)
        app.write("o que tem hoje?")
        app.setOnline(false)
        app.field.assertIsEnabled()
        app.tap("Enviar")
        app.ends(MfpError.Network())
        app.sees("Não enviada")
        app.setOnline(true)
        assertEquals(1, app.requests.size)
        app.tap("Tentar de novo")
        assertEquals(app.requests[0].clientMessageId, app.requests[1].clientMessageId)
        app.doesNotSee("Não enviada")
    }

    @Test
    fun `(RF-IA-CONVERSA-008) what the assistant did reaches the language and the units of the app, once now and once when the reads caught up`() {
        var reads = 0
        val backend = object : PreferencesBackend {
            override suspend fun load() = MemberPreferences().also { reads++ }
            override suspend fun save(update: PreferencesUpdate) = Unit
        }
        val app = AssistantHarness(compose, preferences = MemberPreferencesStore().also { runBlocking { it.configure(backend, "guilherme") } })
        app.send("usa libras")
        app.says(started, says("Pronto."))
        assertEquals(1, reads)
        app.says(AnswerEvent.PartAdded("a1", 1, MessagePart.ResultCard("act-1", ActionDomain.Family, "Unidades")), AnswerEvent.Completed("a1"))
        assertEquals(2, reads)
        app.leaveOpen(4)
        assertEquals(3, reads)
        app.leaveOpen(30)
        assertEquals(3, reads)
    }

    @Test
    fun `(RF-IA-CONVERSA-013) C03 Conexão cai durante a resposta - the text stays, and the conversation comes back from the service`() {
        val app = AssistantHarness(compose)
        app.send("cria o treino")
        app.says(started, says("Criei o"))
        app.setOnline(false)
        app.ends(MfpError.Network())
        app.sees("Criei o", "Resposta interrompida")
        assertEquals(0, app.gateway.reads)
        val card = MessagePart.ResultCard("x", ActionDomain.Health, "Treino de segunda", link = CardLink("health.workout", "w1"))
        app.gateway.stored = MfpResult.Success(
            Conversation(
                "c1",
                listOf(
                    Message("s1", Role.User, MessageState.Complete, listOf(MessagePart.Text("cria o treino"))),
                    Message("a1", Role.Assistant, MessageState.Complete, listOf(MessagePart.Text("Criei o treino."), card)),
                ),
            ),
        )
        app.setOnline(true)
        app.sees("Criei o treino.", "Treino de segunda")
        app.doesNotSee("Resposta interrompida")
        assertEquals(1, app.gateway.reads)
        app.tap("Abrir")
        assertEquals(listOf<MfpRoute>(MfpRoute.WorkoutEdit("w1")), app.wentTo)
    }

    @Test
    fun `(RF-IA-CONVERSA-018) C01 Pausado com data para voltar`() {
        val app = AssistantHarness(compose, start("pausado"))
        app.sees("Assistente pausado", "O assistente volta em 20/12. As telas do app continuam funcionando.")
        app.field.assertIsNotEnabled()
    }

    @Test
    fun `(RF-IA-CONVERSA-018) C02 Pausado sem data - who to talk to`() {
        AssistantHarness(compose, start("pausado-sem-data")).sees("As telas do app continuam funcionando. Dúvidas: support@my-family-pal.com")
    }

    @Test
    fun `(RF-IA-CONVERSA-018) C04 Pausa no meio de uma conversa - the next request receives the notice`() {
        val app = AssistantHarness(compose)
        app.gateway.start = start("pausado-sem-data").start
        app.send("oi")
        app.says(refused(NoticeKind.Unavailable, "assistant.paused.title"))
        app.ends()
        app.seesTimes("Assistente pausado", 2)
        app.field.assertIsNotEnabled()
    }

    @Test
    fun `(RF-IA-CONVERSA-018) C05 Fim da pausa - the field comes back without opening the app again`() {
        val app = AssistantHarness(compose, start("pausado-sem-data"))
        app.field.assertIsNotEnabled()
        app.gateway.start = start("inicio").start
        app.leaveOpen(61)
        app.doesNotSee("Assistente pausado")
        app.send("oi")
        assertEquals(1, app.requests.size)
    }

    @Test
    fun `an emergency notice comes before the answer, and stays when the request is refused`() {
        val notice = AnswerEvent.PartAdded("a1", 0, MessagePart.Notice(NoticeKind.Safety, "assistant.safety.emergency"))
        val app = AssistantHarness(compose)
        app.send("estou com dor no peito")
        app.says(notice, refused(NoticeKind.Limit, "assistant.error.rate"))
        app.ends()
        app.sees("Se for uma emergência, procure atendimento médico agora.", "Muitos pedidos em pouco tempo")
    }

    @Test
    fun `a new conversation starts empty, and keeps what was being written`() {
        val app = AssistantHarness(compose, initial = old("pedido antigo"))
        app.write("rascunho")
        app.tap("Nova conversa")
        app.doesNotSee("pedido antigo")
        app.sees("Como posso ajudar hoje?", "rascunho")
    }
}
