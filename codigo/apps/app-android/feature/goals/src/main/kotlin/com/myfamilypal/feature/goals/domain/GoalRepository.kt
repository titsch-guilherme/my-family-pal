package com.myfamilypal.feature.goals.domain

import com.myfamilypal.core.common.MfpResult

/** Porta de saída do módulo `goals` (a implementação HTTP/cache entra com o serviço correspondente). */
interface GoalRepository {
    suspend fun list(): MfpResult<List<Goal>>
}
