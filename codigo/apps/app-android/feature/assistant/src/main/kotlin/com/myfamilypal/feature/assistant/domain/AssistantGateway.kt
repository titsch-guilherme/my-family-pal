package com.myfamilypal.feature.assistant.domain

import com.myfamilypal.core.common.MfpResult

/** Outbound port of the `assistant` module (the HTTP/cache implementation comes with the matching service). */
interface AssistantGateway {
    suspend fun list(): MfpResult<List<AssistantMessage>>
}
