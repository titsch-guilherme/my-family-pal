package com.myfamilypal.feature.assistant.domain

import com.myfamilypal.core.common.MfpResult

/** Porta de saída do módulo `assistant` (a implementação HTTP/cache entra com o serviço correspondente). */
interface AssistantGateway {
    suspend fun list(): MfpResult<List<AssistantMessage>>
}
