package com.myfamilypal.feature.home.domain

import com.myfamilypal.core.common.MfpResult

/** Outbound port of the `home` module (the HTTP/cache implementation comes with the matching service). */
interface DayHighlightRepository {
    suspend fun list(): MfpResult<List<DayHighlight>>
}
