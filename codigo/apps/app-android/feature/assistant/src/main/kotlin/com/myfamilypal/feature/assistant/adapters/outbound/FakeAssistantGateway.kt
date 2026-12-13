package com.myfamilypal.feature.assistant.adapters.outbound

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.assistant.domain.AssistantMessage
import com.myfamilypal.feature.assistant.domain.AssistantGateway

/** In-memory adapter (placeholder). Will be replaced by an HTTP adapter through `:core:networking`. */
class FakeAssistantGateway : AssistantGateway {
    override suspend fun list(): MfpResult<List<AssistantMessage>> = MfpResult.Success(sample)

    companion object {
        val sample = listOf(
            AssistantMessage("1", "Assistente", "Olá! Como posso ajudar a família hoje? (exemplo)"),
        )
    }
}
