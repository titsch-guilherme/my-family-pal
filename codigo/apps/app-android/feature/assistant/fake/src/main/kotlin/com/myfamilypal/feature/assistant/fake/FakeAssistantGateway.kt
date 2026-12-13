package com.myfamilypal.feature.assistant.fake

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.assistant.domain.AssistantMessage
import com.myfamilypal.feature.assistant.domain.AssistantGateway

/** Adaptador em memória da variante `mock` e dos testes (ADR-0051). Em dev e prod a porta é ligada pelo :app. */
class FakeAssistantGateway : AssistantGateway {
    override suspend fun list(): MfpResult<List<AssistantMessage>> = MfpResult.Success(sample)

    companion object {
        val sample = listOf(
            AssistantMessage("1", "Assistente", "Olá! Como posso ajudar a família hoje? (exemplo)"),
        )
    }
}
