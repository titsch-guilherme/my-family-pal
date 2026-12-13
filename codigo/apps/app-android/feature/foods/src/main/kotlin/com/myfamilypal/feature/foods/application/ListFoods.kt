package com.myfamilypal.feature.foods.application

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.domain.Food
import com.myfamilypal.feature.foods.domain.FoodRepository

/** Placeholder use case (ListFoods): one user intent, depending only on `domain`. */
class ListFoods(private val repository: FoodRepository) {
    suspend operator fun invoke(): MfpResult<List<Food>> = repository.list()
}
