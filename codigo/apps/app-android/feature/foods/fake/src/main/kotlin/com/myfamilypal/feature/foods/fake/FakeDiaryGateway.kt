package com.myfamilypal.feature.foods.fake

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import com.myfamilypal.feature.foods.domain.FoodChanges
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodDiary
import com.myfamilypal.feature.foods.domain.FoodInput
import com.myfamilypal.feature.foods.domain.FoodPage
import com.myfamilypal.feature.foods.domain.FoodsContext
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.domain.ItemKind
import com.myfamilypal.feature.foods.domain.LogItem
import com.myfamilypal.feature.foods.domain.LogResult
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.MemberTargets
import com.myfamilypal.feature.foods.domain.NewMeasure
import com.myfamilypal.feature.foods.domain.RecentAndFavorites
import com.myfamilypal.feature.foods.domain.RecipeHit
import com.myfamilypal.feature.foods.domain.TargetsInput
import java.time.LocalDate

/** Diary, targets and restrictions of the fake (the catalog methods live in [FakeFoodsGateway]). */
internal class FakeDiaryGateway(private val state: FakeFoodsState) : FoodsGateway {
    private val todo: MfpResult.Failure = MfpResult.Failure(MfpError.Unknown())

    override suspend fun getContext(): MfpResult<FoodsContext?> = MfpResult.Success(state.context)
    override suspend fun searchFoods(familyId: String, text: String?, category: String?, cursor: String?): MfpResult<FoodPage> = todo
    override suspend fun getFood(familyId: String, foodId: String): MfpResult<FoodDetail> = todo
    override suspend fun createFood(familyId: String, input: FoodInput): MfpResult<String> = todo
    override suspend fun addFoodToFamilyCatalog(familyId: String, baseFoodId: String, defaultMeasure: NewMeasure?): MfpResult<String> = todo
    override suspend fun updateFood(familyId: String, foodId: String, changes: FoodChanges): MfpResult<Unit> = todo
    override suspend fun deleteFood(familyId: String, foodId: String): MfpResult<Unit> = todo
    override suspend fun addFoodMeasure(familyId: String, foodId: String, measure: NewMeasure): MfpResult<Unit> = todo
    override suspend fun setFoodAllergens(familyId: String, foodId: String, allergens: List<String>, notForDiets: List<String>): MfpResult<Unit> = todo

    override suspend fun getFoodDiary(familyId: String, memberId: String, date: LocalDate): MfpResult<FoodDiary> = todo
    override suspend fun listRecentAndFavoriteItems(familyId: String, memberId: String): MfpResult<RecentAndFavorites> = todo
    override suspend fun logFood(familyId: String, memberId: String, date: LocalDate, meal: Meal, items: List<LogItem>): MfpResult<LogResult> = todo
    override suspend fun updateDiaryEntry(familyId: String, entryId: String, meal: Meal?, measureId: String?, quantity: Double?): MfpResult<Unit> = todo
    override suspend fun deleteDiaryEntry(familyId: String, entryId: String): MfpResult<Unit> = todo
    override suspend fun logPlannedMeal(familyId: String, memberId: String, date: LocalDate, meal: Meal): MfpResult<LogResult> = todo
    override suspend fun copyDiaryMeal(familyId: String, memberId: String, fromDate: LocalDate, fromMeal: Meal, toDate: LocalDate, toMeal: Meal): MfpResult<LogResult> = todo
    override suspend fun searchRecipes(familyId: String, text: String): MfpResult<List<RecipeHit>> = todo
    override suspend fun getRecipe(familyId: String, recipeId: String): MfpResult<RecipeHit> = todo
    override suspend fun setFavoriteItem(familyId: String, memberId: String, itemKind: ItemKind, itemId: String, favorite: Boolean): MfpResult<Unit> = todo
    override suspend fun getMemberMacroTargets(familyId: String, memberId: String, includeHistory: Boolean): MfpResult<MemberTargets> = todo
    override suspend fun setMemberMacroTargets(familyId: String, memberId: String, targets: TargetsInput): MfpResult<Unit> = todo
    override suspend fun deleteMemberMacroTargets(familyId: String, memberId: String): MfpResult<Unit> = todo
    override suspend fun getDietaryRestrictions(familyId: String, memberId: String): MfpResult<DietaryRestrictions> = todo
    override suspend fun setDietaryRestrictions(familyId: String, memberId: String, diet: String?, restrictions: List<String>): MfpResult<Unit> = todo
}
