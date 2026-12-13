package com.myfamilypal.feature.foods.domain

import com.myfamilypal.core.common.MfpResult

/** Outbound port of the `foods` module (the HTTP/cache implementation comes with the matching service). */
interface FoodRepository {
    suspend fun list(): MfpResult<List<Food>>
}
