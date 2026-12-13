package com.myfamilypal.feature.foods.fake

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.domain.Food
import com.myfamilypal.feature.foods.domain.FoodRepository

/** Adaptador em memória da variante `mock` e dos testes (ADR-0051). Em dev e prod a porta é ligada pelo :app. */
class FakeFoodRepository : FoodRepository {
    override suspend fun list(): MfpResult<List<Food>> = MfpResult.Success(sample)

    companion object {
        val sample = listOf(
            Food("1", "Arroz cozido", "128 kcal por 100 g (exemplo)"),
            Food("2", "Feijão cozido", "77 kcal por 100 g (exemplo)"),
        )
    }
}
