package com.myfamilypal.feature.assistant

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.assistant.adapters.outbound.FakeAssistantGateway
import com.myfamilypal.feature.assistant.application.ListAssistantMessages
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

class ListAssistantMessagesTest {
    @Test
    fun `devolve os itens do repositorio`() = runTest {
        val result = ListAssistantMessages(FakeAssistantGateway())()

        assertEquals(FakeAssistantGateway.sample, assertIs<MfpResult.Success<*>>(result).value)
    }
}
