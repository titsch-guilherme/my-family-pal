package com.myfamilypal.core.navigation

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * The food registered from a recipe being written ([MfpRoute.FoodCreateForRecipe]), on its way back to that recipe
 * (RF-ALI-RECEITA-003 C05). The foods and the recipes features do not know each other: the food form leaves the id
 * here and the recipe takes it, once.
 */
class CreatedFood {
    private val _foodId = MutableStateFlow<String?>(null)
    val foodId: StateFlow<String?> = _foodId.asStateFlow()

    fun give(foodId: String) { _foodId.value = foodId }
    fun taken() { _foodId.value = null }
}
