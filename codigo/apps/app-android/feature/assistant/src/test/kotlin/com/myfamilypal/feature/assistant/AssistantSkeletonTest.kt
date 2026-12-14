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
 * Skeleton of the Assistant screen: it shows the conversation the gateway returns and makes no other call. This is not
 * evidence of RF-IDF-MEMBRO-010 C03 (the same permission rule in the assistant): that needs the api-agente, and the
 * scenario stays N/A in the validation record until then (code review cr01, AST-003).
 */
class AssistantSkeletonTest {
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
    fun `the skeleton shows the conversation the gateway returns, without calling anything else`() = runTest(main.dispatcher) {
        val gateway = RefusingGateway(conversation)
        val vm = AssistantViewModel(ListAssistantMessages(gateway))
        advanceUntilIdle()
        val items = assertIs<AssistantUiState.Content>(vm.uiState.value).items
        assertEquals(conversation, items)
        assertEquals("Não posso remover membros: só um administrador da família pode fazer isso. Peça ao Guilherme.", items.last().subtitle)
        // The app only reads the conversation: no other call to the service.
        assertEquals(1, gateway.calls)
    }
}
