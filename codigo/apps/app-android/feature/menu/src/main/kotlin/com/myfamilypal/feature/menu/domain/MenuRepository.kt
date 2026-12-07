package com.myfamilypal.feature.menu.domain

import com.myfamilypal.core.common.MfpResult

/** Porta de saída do módulo `menu` (a implementação HTTP/cache entra com o serviço correspondente). */
interface MenuRepository {
    suspend fun list(): MfpResult<List<PlannedMeal>>
}
