package com.myfamilypal.feature.home.domain

import com.myfamilypal.core.common.MfpResult

/** Porta de saída do módulo `home` (a implementação HTTP/cache entra com o serviço correspondente). */
interface DayHighlightRepository {
    suspend fun list(): MfpResult<List<DayHighlight>>
}
