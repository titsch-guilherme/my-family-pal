package com.myfamilypal.feature.assistant

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.assistant.adapters.inbound.AssistantUiState
import com.myfamilypal.feature.assistant.adapters.inbound.AssistantViewModel
import com.myfamilypal.feature.assistant.application.ListAssistantMessages
import com.myfamilypal.feature.assistant.domain.AssistantGateway
import com.myfamilypal.feature.assistant.domain.AssistantMessage
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

/**
 * A regra de permissão é a mesma no assistente (RN-IDF-MEMBRO-012): quem decide é o serviço (api-agente); o app mostra
 * a resposta dele. Aqui, o assistente recusou um pedido que a matriz não concede (Marina, papel Membro, pedindo para
 * remover alguém) e o app exibe a explicação, sem nenhuma ação própria.
 */
class AssistantPermissionTest {
    @get:Rule val main = MainDispatcherRule()

    private val conversation = listOf(
        AssistantMessage("1", "Marina", "Remova o Pedro da família."),
        AssistantMessage("2", "Assistente", "Não posso remover membros: só um administrador da família pode fazer isso. Peça ao Guilherme."),
    )

    private class RefusingGateway(private val messages: List<AssistantMessage>) : AssistantGateway {
        var calls = 0
        override suspend fun list(): MfpResult<List<AssistantMessage>> {
            calls++
            return MfpResult.Success(messages)
        }
    }

    @Test
    fun `(RF-IDF-MEMBRO-010) C03 o assistente não executa a ação negada e o app mostra o motivo`() = runTest(main.dispatcher) {
        val gateway = RefusingGateway(conversation)
        val vm = AssistantViewModel(ListAssistantMessages(gateway))
        advanceUntilIdle()
        val items = assertIs<AssistantUiState.Content>(vm.uiState.value).items
        assertEquals(conversation, items)
        assertEquals("Não posso remover membros: só um administrador da família pode fazer isso. Peça ao Guilherme.", items.last().subtitle)
        // O app só lê a conversa: nenhuma outra chamada ao serviço.
        assertEquals(1, gateway.calls)
    }
}
