package com.myfamilypal.core.navigation

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/** A food or a recipe as it was picked in the search: [quantity] of its measure (servings, of a recipe) is the starting portion. */
data class PickedFood(val isFood: Boolean, val itemId: String, val measureId: String?, val quantity: Double, val name: String)

/**
 * The foods picked in the search of the diary for a meal of the menu, on their way back to the screen that opened it
 * (RF-ALI-CARDAPIO-021, RN-ALI-CARDAPIO-027). The foods and the menu features do not know each other: the search leaves them
 * here and the menu's screen takes them, once.
 */
class PickedFoods {
    /** For the meal [meal] (contract) of [date] (ISO); [swap] is the item they take the place of. */
    data class Picked(val date: String, val meal: String, val foods: List<PickedFood>, val swap: String? = null)

    private val _waiting = MutableStateFlow<Picked?>(null)
    val waiting: StateFlow<Picked?> = _waiting.asStateFlow()

    fun give(picked: Picked) { _waiting.value = picked }

    /** What was picked for the meals of a screen, and only them. */
    fun take(isMine: (Picked) -> Boolean): Picked? = _waiting.value?.takeIf(isMine)?.also { _waiting.value = null }

    /** Foods still waiting for their meal are the account's: the next one on this device starts clean (DIV-2212). */
    fun signedOut() { _waiting.value = null }
}
