package com.myfamilypal.feature.assistant

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.performClick
import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.AssistantField
import com.myfamilypal.core.navigation.CreatedFood
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.navigation.MfpDestination
import com.myfamilypal.core.navigation.MfpNavState
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.networking.FixedConnectivity
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.core.testing.SequentialIdGenerator
import com.myfamilypal.feature.assistant.adapters.inbound.ActionsRoute
import com.myfamilypal.feature.assistant.adapters.inbound.ActionsViewModel
import com.myfamilypal.feature.assistant.adapters.inbound.AssistantRoute
import com.myfamilypal.feature.assistant.adapters.inbound.AssistantViewModel
import com.myfamilypal.feature.assistant.adapters.inbound.ConversationsRoute
import com.myfamilypal.feature.assistant.adapters.inbound.ConversationsViewModel
import com.myfamilypal.feature.assistant.adapters.inbound.McpRoute
import com.myfamilypal.feature.assistant.adapters.inbound.McpViewModel
import com.myfamilypal.feature.assistant.adapters.inbound.momentText
import com.myfamilypal.feature.assistant.application.OpenTalk
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.McpAccess
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.Photo
import com.myfamilypal.feature.assistant.domain.ReducedPhoto
import com.myfamilypal.feature.assistant.fake.PrototypeConversations
import com.myfamilypal.feature.assistant.fake.PrototypeHistory
import com.myfamilypal.feature.assistant.fake.PrototypeMcp
import com.myfamilypal.feature.assistant.fake.PrototypeWorkouts
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowLooper
import java.time.Instant
import java.time.ZoneId
import java.util.Locale
import kotlin.test.assertEquals

/** Conversas and Ações do assistente, mocked layer: the three screens of the assistant as the app links them, over a scripted service. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h1200dp")
class ConversationsTest {
    @get:Rule val compose = createComposeRule()

    private val gateway = ScriptedGateway().apply {
        listed = MfpResult.Success(PrototypeHistory.conversations)
        acted = MfpResult.Success(PrototypeHistory.actions)
    }
    private val mcp = ScriptedMcpGateway()
    private val connectivity = FixedConnectivity(true)
    private val session = FakeSessionProvider(Session("guilherme", "family-1", "admin", displayName = "Guilherme"))
    private val open = OpenTalk()
    private val workout = ScriptedWorkout()
    /** The stacks of the app: what is below a screen is not always what opened it. */
    private val nav = MfpNavState(MfpRoute.Home)
    private val stack: List<Any> get() = nav.stackOf(MfpDestination.Assistant)

    private fun open(route: MfpRoute? = MfpRoute.AssistantConversations, initial: Conversation = Conversation()) {
        val assistant = AssistantViewModel(
            gateway, connectivity, session, MemberPreferencesStore(), CreatedFood(), { ReducedPhoto.Ready(Photo(byteArrayOf(1))) }, ScriptedDictation(), workout,
            SequentialIdGenerator("r"), initial, AssistantField(), open,
        )
        val conversations = ConversationsViewModel(gateway, connectivity, session, open, mcp)
        val actions = ActionsViewModel(gateway, connectivity)
        val connection = McpViewModel(mcp, connectivity)
        if (nav.current != MfpDestination.Assistant) listOfNotNull(MfpRoute.Assistant, route).forEach(nav::navigate)
        val navigator = object : MfpNavigator {
            override fun navigate(route: MfpRoute) = nav.navigate(route)
            override fun back() { nav.back() }
            override fun replace(route: MfpRoute) = nav.replace(route)
        }
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides navigator) {
                MfpTheme {
                    when (nav.top) {
                        MfpRoute.AssistantConversations -> ConversationsRoute(conversations)
                        MfpRoute.AssistantActions -> ActionsRoute(actions)
                        MfpRoute.AssistantMcp -> McpRoute(connection)
                        MfpRoute.Assistant -> AssistantRoute(assistant)
                        else -> Unit
                    }
                }
            }
        }
        settle()
    }

    private fun settle() {
        ShadowLooper.idleMainLooper()
        compose.waitForIdle()
    }

    private fun tap(label: String, at: Int = 0) {
        compose.onAllNodes((hasText(label) or hasContentDescription(label)) and hasClickAction())[at].performClick()
        settle()
    }

    private fun sees(vararg texts: String) = texts.forEach { compose.onNode(hasText(it, substring = true)).assertIsDisplayed() }
    private fun times(text: String) = compose.onAllNodes(hasText(text, substring = true)).fetchSemanticsNodes().size

    @Test
    fun `(RF-IA-CONVERSA-009) C01 Lista de conversas - from the last used, each with its title and its day`() {
        open(route = null)
        tap("Conversas")
        sees("Almoço de hoje", "Hoje, 13:01", "Treino de força", "Convite do Pedro", "Ontem, 09:01", "Cardápio sem peixe", "5 dez", "28 nov")
        val tops = listOf("Almoço de hoje", "Treino de força", "Convite do Pedro", "Cardápio sem peixe").map { compose.onNode(hasText(it)).fetchSemanticsNode().positionInRoot.y }
        assertEquals(tops.sorted(), tops)
    }

    @Test
    fun `(RF-IA-MCP-002) C02 Endereço à mão no app - the way in from Conversas, with and without conversations`() {
        mcp.access = MfpResult.Success(PrototypeMcp.access("conectar"))
        open()
        tap("Conectar outra IA")
        assertEquals(MfpRoute.AssistantMcp, nav.top)
        sees("Como conectar")
        gateway.listed = MfpResult.Success(emptyList())
        tap("Voltar")
        settle()
        sees("Ações do assistente", "Conectar outra IA")
    }

    @Test
    fun `(RF-IA-MCP-002) C03 Quem não foi liberado não vê a opção - nor when the read fails, and no error shows`() {
        mcp.access = MfpResult.Success(McpAccess.NotGranted)
        open()
        sees("Ações do assistente")
        assertEquals(1, mcp.reads)
        assertEquals(0, times("Conectar outra IA"))
        mcp.access = MfpResult.Failure(MfpError.Network())
        tap("Ações do assistente")
        tap("Voltar")
        assertEquals(2, mcp.reads)
        assertEquals(0, times("Conectar outra IA") + times("Não foi possível"))
        sees("Almoço de hoje")
    }

    @Test
    fun `(RF-IA-CONVERSA-009) C02 Histórico privado and C07 Retenção - who sees them, and for how long`() {
        open()
        sees("Só você vê suas conversas. Elas são apagadas depois de 90 dias sem mensagens novas.")
    }

    @Test
    fun `(RF-IA-CONVERSA-009) C03 Retomar uma conversa - its messages and cards, with the way back to the list`() {
        gateway.stored = MfpResult.Success(PrototypeConversations.byState.getValue("resultado"))
        open()
        tap("Convite do Pedro")
        sees("Pronto. Registrei 62 kg para a Marina hoje.", "Peso da Marina")
        assertEquals("conv-resultado", open.conversationId)
        tap("Voltar")
        sees("Convite do Pedro")
        // The one on the screen is already there: nothing is read again.
        tap("Almoço de hoje")
        sees("Peso da Marina")
        assertEquals(1, gateway.reads)
    }

    /** Conversas is left at the bottom by opening the assistant again from the Início, and going back from it. */
    private fun openFromTheBottom() {
        nav.navigate(MfpRoute.Assistant)
        nav.navigate(MfpRoute.AssistantConversations)
        nav.select(MfpDestination.Home)
        nav.navigate(MfpRoute.Assistant)
        nav.back()
        open()
        assertEquals(listOf<Any>(MfpRoute.AssistantConversations), stack)
    }

    @Test
    fun `(RF-IA-CONVERSA-009) C03 from the list with nothing below - the conversation opens, and not the Início`() {
        gateway.stored = MfpResult.Success(PrototypeConversations.byState.getValue("resultado"))
        openFromTheBottom()
        tap("Convite do Pedro")
        sees("Peso da Marina")
    }

    @Test
    fun `(RF-IA-CONVERSA-009) C04 from the list with nothing below - Nova conversa opens the assistant`() {
        openFromTheBottom()
        tap("Nova conversa")
        sees("Como posso ajudar hoje?")
    }

    @Test
    fun `(RF-IA-CONVERSA-009) C03 a second tap while it opens does not leave the assistant`() {
        gateway.stored = MfpResult.Success(PrototypeConversations.byState.getValue("resultado"))
        open()
        val row = compose.onNode(hasText("Convite do Pedro") and hasClickAction())
        compose.mainClock.autoAdvance = false
        row.performClick()
        row.performClick()
        compose.mainClock.autoAdvance = true
        settle()
        assertEquals(listOf<Any>(MfpRoute.Assistant), stack)
        sees("Peso da Marina")
    }

    @Test
    fun `(RF-IA-CONVERSA-009) C03 what a resumed conversation asked of the workout is only told`() {
        workout.workout = PrototypeWorkouts.set
        gateway.stored = MfpResult.Success(PrototypeConversations.byState.getValue("treino-serie-voz"))
        open()
        val before = workout.workout
        tap("Treino de força")
        assertEquals(before, workout.workout)
        assertEquals(0, times("Desfazer"))
    }

    /** Opens the conversation whose last request the phone told as [told]: it is only said, never done or told again. */
    private fun reopens(told: MessagePart.SessionAction.Told) {
        val spoken = PrototypeConversations.byState.getValue("treino-serie-voz")
        val last = spoken.messages.last()
        gateway.stored = MfpResult.Success(spoken.copy(messages = spoken.messages.dropLast(1) + last.copy(parts = last.parts.map { if (it is MessagePart.SessionAction) it.copy(told = told) else it })))
        workout.workout = PrototypeWorkouts.set
        open()
        tap("Treino de força")
        assertEquals(PrototypeWorkouts.set, workout.workout)
        assertEquals(emptyList(), gateway.reported)
    }

    @Test
    fun `(RF-IA-TREINO-003) C09 a reopened conversation still says what the phone did not log (DIV-2816)`() {
        reopens(MessagePart.SessionAction.Told.Stale)
        sees("Nada foi registrado: o treino mudou enquanto eu respondia.")
    }

    @Test
    fun `(RF-IA-TREINO-003) C07 a reopened conversation still says what was undone (DIV-2816)`() {
        reopens(MessagePart.SessionAction.Told.Undone)
        sees("Desfeita")
        assertEquals(0, times("Desfazer"))
    }

    @Test
    fun `(RF-IA-TREINO-007) a reopened conversation still says what the phone could not do (DIV-2816)`() {
        reopens(MessagePart.SessionAction.Told.Failed)
        sees("Não consegui concluir. Nada foi alterado.")
    }

    @Test
    fun `(RF-IA-CONVERSA-009) C03 a conversation that cannot be read - the list stays, and says so`() {
        open()
        tap("Almoço de hoje")
        sees("Não foi possível carregar", "Treino de força")
        connectivity.set(false)
        tap("Almoço de hoje")
        assertEquals(listOf<MfpRoute>(MfpRoute.Assistant, MfpRoute.AssistantConversations), stack)
    }

    @Test
    fun `(RF-IA-CONVERSA-009) a conversation left for another person is not theirs`() {
        open.ask(OpenTalk.Change.Resume("marina", PrototypeConversations.byState.getValue("resultado")))
        open(route = null)
        assertEquals(0, times("Peso da Marina"))
        sees("Como posso ajudar hoje?")
    }

    @Test
    fun `(RF-IA-CONVERSA-009) C04 Nova conversa - empty, with the suggestions`() {
        open(initial = PrototypeConversations.byState.getValue("resultado"))
        tap("Nova conversa")
        sees("Como posso ajudar hoje?", "Registrar o que comi")
        assertEquals(listOf<MfpRoute>(MfpRoute.Assistant), stack)
    }

    @Test
    fun `(RF-IA-CONVERSA-009) C05 Apagar uma conversa - only after the confirmation, and it does not come back`() {
        open()
        tap("Apagar conversa")
        sees("Apagar esta conversa?", "O que o assistente já fez continua valendo e segue na lista de ações.")
        tap("Cancelar")
        assertEquals(emptyList(), gateway.deleted)
        tap("Apagar conversa")
        tap("Apagar")
        assertEquals(listOf<String?>("conv-resultado"), gateway.deleted)
        sees("Conversa apagada", "Treino de força")
        assertEquals(0, times("Almoço de hoje"))
        // The reads of the service follow a moment later: what was deleted here stays away.
        tap("Ações do assistente")
        tap("Voltar")
        assertEquals(0, times("Almoço de hoje"))
    }

    @Test
    fun `(RF-IA-CONVERSA-009) C05 deleting the conversation on the screen empties it, another one does not`() {
        open(initial = PrototypeConversations.byState.getValue("resultado"))
        tap("Apagar conversa", at = 1)
        tap("Apagar")
        assertEquals("conv-resultado", open.conversationId)
        tap("Apagar conversa", at = 0)
        tap("Apagar")
        assertEquals(null, open.conversationId)
        tap("Voltar")
        sees("Como posso ajudar hoje?")
    }

    @Test
    fun `(RF-IA-CONVERSA-009) C05 a deletion that failed - the conversation stays, and it says so`() {
        gateway.deletion = MfpResult.Failure(MfpError.Network())
        open()
        tap("Apagar conversa")
        tap("Apagar")
        sees("Não consegui concluir. Nada foi alterado.", "Almoço de hoje")
    }

    @Test
    fun `(RF-IA-CONVERSA-009) C06 Apagar todas as conversas - the list is empty, and says so`() {
        open(initial = PrototypeConversations.byState.getValue("resultado"))
        tap("Apagar todas as conversas")
        sees("Apagar todas as conversas?")
        tap("Apagar tudo")
        assertEquals(listOf<String?>(null), gateway.deleted)
        sees("Nenhuma conversa guardada", "Suas conversas com o assistente aparecem aqui. Só você as vê.")
        assertEquals(0, times("Apagar todas as conversas"))
        assertEquals(null, open.conversationId)
    }

    @Test
    fun `(RF-IA-CONVERSA-009) the list that did not load is asked again`() {
        gateway.listed = MfpResult.Failure(MfpError.Network())
        open()
        sees("Não foi possível carregar")
        gateway.listed = MfpResult.Success(PrototypeHistory.conversations)
        tap("Tentar de novo")
        sees("Almoço de hoje")
    }

    @Test
    fun `(RF-IA-LIMITES-013) C01 Minhas ações, C03 Ações sobre os dependentes and C07 Período - what, for whom, when and who asked`() {
        open()
        tap("Ações do assistente")
        sees("Últimos 90 dias. Valores de saúde não aparecem nesta lista.", "Para Marina · Hoje, 12:10", "Criou o convite da Ana", "Para Lia · Hoje, 10:10 · Pedido por Marina", "Salvou o plano Força 4 dias")
    }

    @Test
    fun `(RF-IA-LIMITES-013) C02 Resultado de cada ação - done, declined, failed, cancelled or undone, and what was confirmed`() {
        open(MfpRoute.AssistantActions)
        sees("Recusada", "Falhou", "Cancelada", "Desfeita", "Hoje, 09:10 · Confirmada por você")
        assertEquals(5, times("Feita"))
    }

    @Test
    fun `(RF-IA-LIMITES-013) C05 Sem valores de saúde - the weight is not in the line`() {
        open(MfpRoute.AssistantActions)
        assertEquals(2, times("Registrou o peso"))
        assertEquals(0, times("kg"))
    }

    @Test
    fun `(RF-IA-LIMITES-013) C06 Nenhuma ação - says that nothing was done yet`() {
        gateway.acted = MfpResult.Success(emptyList())
        open(MfpRoute.AssistantActions)
        sees("O assistente ainda não fez nada em seu nome", "Quando ele registrar, criar ou alterar algo por você, aparece aqui.")
    }

    @Test
    fun `(RF-IA-LIMITES-013) the answer about what was done leads to the whole list`() {
        open(route = null, initial = RecordedHistory.actionsOfTheDay)
        assertEquals(0, times("Abrir na tela"))
        tap("Ver todas as ações")
        sees("Últimos 90 dias. Valores de saúde não aparecem nesta lista.", "Criou o convite da Ana")
        assertEquals(listOf<MfpRoute>(MfpRoute.Assistant, MfpRoute.AssistantActions), stack)
    }

    private fun openActionsOverMcp() {
        gateway.acted = MfpResult.Success(RecordedHistory.actionsOverMcp)
        open(MfpRoute.AssistantActions)
    }

    @Test
    fun `(RF-IA-MCP-006) C01 Ação com o nome do cliente and C02 Ação sobre um dependente - who asked, next to what was asked in the app`() {
        openActionsOverMcp()
        sees("Hoje, 12:40 · Confirmada por você · pelo Claude", "Para Lia · Hoje, 12:20 · pelo Claude")
        compose.onNode(hasText("Ontem, 09:10 · Confirmada por você")).assertIsDisplayed()
        assertEquals(4, times("pelo Claude"))
    }

    @Test
    fun `(RF-IA-MCP-006) C03 Sem valores de saúde - the weight sent by another app is not in the line`() {
        openActionsOverMcp()
        sees("Registrou o peso", "Hoje, 12:10 · pelo Claude")
        assertEquals(0, times("kg"))
    }

    @Test
    fun `(RF-IA-MCP-006) C04 Tentativa recusada - is in the list, as refused`() {
        openActionsOverMcp()
        sees("Criar um convite", "Ontem, 18:30 · pelo Claude", "Recusada")
    }

    @Test
    fun `(RF-IA-CONVERSA-009) a conversation still being answered goes on being read after it is resumed`() {
        gateway.stored = MfpResult.Success(PrototypeConversations.byState.getValue("respondendo"))
        open()
        tap("Almoço de hoje")
        sees("Resposta interrompida")
        gateway.stored = MfpResult.Success(Conversation("conv-respondendo", PrototypeConversations.byState.getValue("resultado").messages))
        ShadowLooper.idleMainLooper(4, java.util.concurrent.TimeUnit.SECONDS)
        settle()
        sees("Peso da Marina")
    }

    @Test
    fun `the day of a moment is said in the language and in the time of the device`() {
        val zone = ZoneId.of("America/Sao_Paulo")
        val now = Instant.parse("2026-12-08T22:00:00Z")
        val english = Locale.forLanguageTag("en-US")
        val portuguese = Locale.forLanguageTag("pt-BR")
        // Past midnight in UTC, still the day before here.
        assertEquals("Ontem, 21:30", momentText(Instant.parse("2026-12-08T00:30:00Z"), now, zone, portuguese))
        assertEquals("Today, 9:01 AM", momentText(Instant.parse("2026-12-08T12:01:00Z"), now, zone, english))
        assertEquals("5 dez" to "Dec 5", Instant.parse("2026-12-05T18:20:00Z").let { momentText(it, now, zone, portuguese) to momentText(it, now, zone, english) })
    }
}
