package com.myfamilypal.feature.assistant.application

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.assistant.domain.AssistantMessage
import com.myfamilypal.feature.assistant.domain.AssistantGateway

/** Caso de uso placeholder (ListAssistantMessages): uma intenção do usuário, dependendo só de `domain`. */
class ListAssistantMessages(private val repository: AssistantGateway) {
    suspend operator fun invoke(): MfpResult<List<AssistantMessage>> = repository.list()
}
