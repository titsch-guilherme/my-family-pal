package com.myfamilypal.feature.workouts.domain

import com.myfamilypal.core.common.MfpResult

/** Porta de saída do módulo `workouts` (a implementação HTTP/cache entra com o serviço correspondente). */
interface WorkoutRepository {
    suspend fun list(): MfpResult<List<Workout>>
}
