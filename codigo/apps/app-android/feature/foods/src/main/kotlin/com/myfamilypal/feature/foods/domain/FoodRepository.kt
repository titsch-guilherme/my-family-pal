package com.myfamilypal.feature.foods.domain

import com.myfamilypal.core.common.MfpResult

/** Porta de saída do módulo `foods` (a implementação HTTP/cache entra com o serviço correspondente). */
interface FoodRepository {
    suspend fun list(): MfpResult<List<Food>>
}
