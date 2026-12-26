package com.myfamilypal.feature.foods.application

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.domain.FoodChanges
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodForm
import com.myfamilypal.feature.foods.domain.FoodPage
import com.myfamilypal.feature.foods.domain.FoodRules
import com.myfamilypal.feature.foods.domain.FoodsContext
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.domain.MenuMealGroup
import com.myfamilypal.feature.foods.domain.NewMeasure
import com.myfamilypal.feature.foods.domain.compositeInput
import com.myfamilypal.feature.foods.domain.validate

/**
 * Intents of the food catalog (RF-ALI-ALIMENTO-*): the context of who is using it, search, detail and the family's
 * changes. The form is validated here before anything goes to the service.
 */
class FoodsUseCases(val gateway: FoodsGateway) {

    /** No family in the context (the account exists but is not in a family). */
    val noFamily: MfpError = MfpError.NotFound("no-family")

    suspend fun context(): MfpResult<FoodsContext> = when (val r = gateway.getContext()) {
        is MfpResult.Failure -> r
        is MfpResult.Success -> r.value?.let { MfpResult.Success(it) } ?: MfpResult.Failure(noFamily)
    }

    /** RF-ALI-ALIMENTO-001, -012: family first, then the base; `text` shorter than 2 characters is ignored. */
    suspend fun search(context: FoodsContext, text: String, category: String?, cursor: String? = null): MfpResult<FoodPage> {
        val clean = searchText(text)
        return gateway.searchFoods(context.familyId, clean.ifEmpty { null }, category, cursor)
    }

    suspend fun food(context: FoodsContext, foodId: String): MfpResult<FoodDetail> = gateway.getFood(context.familyId, foodId)

    /** RF-ALI-ALIMENTO-004: adds a base item; `measure` is the one picked on the detail when not its default. */
    suspend fun addToFamily(context: FoodsContext, food: FoodDetail, measure: NewMeasure?) = gateway.addFoodToFamilyCatalog(context.familyId, food.foodId, measure)

    /** RF-ALI-ALIMENTO-005, -006: creates (returns the new id) or updates (returns [foodId]) from a valid form. */
    suspend fun save(context: FoodsContext, form: FoodForm, foodId: String?): MfpResult<String> {
        if (form.composite) return saveComposite(context, form, foodId)
        val input = form.validate().input ?: return MfpResult.Failure(MfpError.Validation(code = "invalid-form"))
        if (foodId == null) return gateway.createFood(context.familyId, input)
        val changes = FoodChanges(name = input.name, category = input.category, values = input.values, nutrients = input.nutrients)
        return when (val r = gateway.updateFood(context.familyId, foodId, changes)) {
            is MfpResult.Failure -> r
            is MfpResult.Success -> MfpResult.Success(foodId)
        }
    }

    /** RF-ALI-ALIMENTO-018: the values come from the ingredients; the menu meals only go when creating. */
    private suspend fun saveComposite(context: FoodsContext, form: FoodForm, foodId: String?): MfpResult<String> {
        val input = form.compositeInput() ?: return MfpResult.Failure(MfpError.Validation(code = "invalid-form"))
        if (foodId == null) return gateway.createCompositeFood(context.familyId, input)
        return when (val r = gateway.updateCompositeFood(context.familyId, foodId, input)) {
            is MfpResult.Failure -> r
            is MfpResult.Success -> MfpResult.Success(foodId)
        }
    }

    /** RF-ALI-ALIMENTO-007 */
    suspend fun delete(context: FoodsContext, foodId: String) = gateway.deleteFood(context.familyId, foodId)

    /** RF-ALI-ALIMENTO-010 C03: equivalence rounded to 2 decimals; name trimmed, blank means the kind's name. */
    suspend fun addMeasure(context: FoodsContext, foodId: String, kind: String, amount: Double, name: String) =
        gateway.addFoodMeasure(context.familyId, foodId, NewMeasure(kind, FoodRules.round2(amount), name.trim().ifEmpty { null }))

    /** RF-ALI-RESTRICAO-006 */
    suspend fun setAllergens(context: FoodsContext, foodId: String, allergens: List<String>, notForDiets: List<String>) =
        gateway.setFoodAllergens(context.familyId, foodId, allergens, notForDiets)

    /** RF-ALI-ALIMENTO-019: the meals where the generated menu may use the food; no group takes it out. */
    suspend fun setMenuMeals(context: FoodsContext, foodId: String, groups: Set<MenuMealGroup>) =
        gateway.setFoodMenuMeals(context.familyId, foodId, MenuMealGroup.meals(groups))

    companion object {
        /** Text that goes to the search: trimmed, at least 2 characters (RF-ALI-ALIMENTO-001 C03), else empty. */
        fun searchText(text: String): String = text.trim().replace(Regex("\\s+"), " ").let { if (it.length >= 2) it else "" }
    }
}
