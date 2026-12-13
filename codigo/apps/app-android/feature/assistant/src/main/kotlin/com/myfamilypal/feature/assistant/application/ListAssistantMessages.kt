package com.myfamilypal.feature.assistant.application

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.assistant.domain.AssistantMessage
import com.myfamilypal.feature.assistant.domain.AssistantGateway

/** Placeholder use case (ListAssistantMessages): one user intent, depending only on `domain`. */
class ListAssistantMessages(private val repository: AssistantGateway) {
    suspend operator fun invoke(): MfpResult<List<AssistantMessage>> = repository.list()
}
