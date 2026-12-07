package com.myfamilypal.feature.menu.application

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.domain.PlannedMeal
import com.myfamilypal.feature.menu.domain.MenuRepository

/** Caso de uso placeholder (ListPlannedMeals): uma intenção do usuário, dependendo só de `domain`. */
class ListPlannedMeals(private val repository: MenuRepository) {
    suspend operator fun invoke(): MfpResult<List<PlannedMeal>> = repository.list()
}
