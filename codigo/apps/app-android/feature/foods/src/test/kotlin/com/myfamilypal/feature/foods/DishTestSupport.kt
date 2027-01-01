package com.myfamilypal.feature.foods

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.domain.IngredientAmount
import com.myfamilypal.feature.foods.domain.LogItem
import com.myfamilypal.feature.foods.domain.LogResult
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.QuickChanges
import java.time.LocalDate

internal const val CURRY = "receita-frango-ao-curry-com-arroz"
internal const val RICE = "alimento-arroz-branco-cru"
internal const val COCONUT = "alimento-leite-de-coco"
internal const val CREAM = "alimento-creme-de-leite"
internal const val SUGAR = "alimento-acucar"

/** What the diary asked the service to keep of a dish (CMD-LogPlannedMeal, CMD-LogFood and CMD-UpdateDiaryEntry). */
internal class SentDishes {
    data class Planned(val servings: Double?, val replacement: LogItem?, val ingredientAmounts: List<IngredientAmount>)
    data class Update(val quantity: Double?, val ingredientAmounts: List<IngredientAmount>)

    val planned = mutableListOf<Planned>()
    val logged = mutableListOf<LogItem>()
    val updates = mutableListOf<Update>()

    fun over(real: FoodsGateway): FoodsGateway = object : FoodsGateway by real {
        override suspend fun logFood(familyId: String, memberId: String, date: LocalDate, meal: Meal, items: List<LogItem>): MfpResult<LogResult> {
            logged += items
            return real.logFood(familyId, memberId, date, meal, items)
        }

        override suspend fun logPlannedMeal(familyId: String, memberId: String, date: LocalDate, meal: Meal, servings: Double?, replacement: LogItem?, ingredientAmounts: List<IngredientAmount>): MfpResult<LogResult> {
            planned += Planned(servings, replacement, ingredientAmounts)
            return real.logPlannedMeal(familyId, memberId, date, meal, servings, replacement, ingredientAmounts)
        }

        override suspend fun updateDiaryEntry(familyId: String, entryId: String, meal: Meal?, measureId: String?, quantity: Double?, ingredientAmounts: List<IngredientAmount>, quick: QuickChanges?): MfpResult<Unit> {
            updates += Update(quantity, ingredientAmounts)
            return real.updateDiaryEntry(familyId, entryId, meal, measureId, quantity, ingredientAmounts, quick)
        }
    }
}
