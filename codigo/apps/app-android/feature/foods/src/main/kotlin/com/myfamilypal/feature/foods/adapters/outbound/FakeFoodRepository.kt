package com.myfamilypal.feature.foods.adapters.outbound

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.domain.Food
import com.myfamilypal.feature.foods.domain.FoodRepository

/** In-memory adapter (placeholder). Will be replaced by an HTTP adapter through `:core:networking`. */
class FakeFoodRepository : FoodRepository {
    override suspend fun list(): MfpResult<List<Food>> = MfpResult.Success(sample)

    companion object {
        val sample = listOf(
            Food("1", "Arroz cozido", "128 kcal por 100 g (exemplo)"),
            Food("2", "Feijão cozido", "77 kcal por 100 g (exemplo)"),
        )
    }
}
