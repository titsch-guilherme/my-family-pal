package com.myfamilypal.core.navigation

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.serialization.Serializable

/** The form that waits, on "Escolha o ingrediente", for a food another screen finds or registers. */
@Serializable
enum class IngredientFor { Recipe, CompositeFood }

/**
 * The food registered or found by its barcode for a recipe or a composite food being written, on its way back to that
 * form (RF-ALI-RECEITA-003 C05, RF-ALI-RECEITA-013, RF-ALI-ALIMENTO-022). The foods and the recipes features do not know
 * each other: the food's screen leaves the id here and the form takes it, once. Each kind of form has its own place,
 * because a composite food may be written over a recipe that also waits.
 */
class CreatedFood {
    private val waiting = IngredientFor.entries.associateWith { MutableStateFlow<String?>(null) }

    fun foodId(to: IngredientFor): StateFlow<String?> = waiting.getValue(to).asStateFlow()
    fun give(foodId: String, to: IngredientFor) { waiting.getValue(to).value = foodId }
    fun taken(by: IngredientFor) { waiting.getValue(by).value = null }

    private val code = MutableStateFlow<String?>(null)

    /** The barcode read for the conversation with the assistant, which looks for the food itself (RF-IA-CONVERSA-010). */
    val scannedCode: StateFlow<String?> = code.asStateFlow()
    fun giveCode(barcode: String) { code.value = barcode }
    fun codeTaken() { code.value = null }

    /** A food still waiting for its form is the account's: the next one on this device starts clean (DIV-2212). */
    fun signedOut() {
        waiting.values.forEach { it.value = null }
        codeTaken()
    }
}
