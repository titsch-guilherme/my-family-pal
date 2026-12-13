package com.myfamilypal.feature.menu.domain

import com.myfamilypal.core.common.MfpResult

/** Outbound port of the `menu` module (the HTTP/cache implementation comes with the matching service). */
interface MenuRepository {
    suspend fun list(): MfpResult<List<PlannedMeal>>
}
