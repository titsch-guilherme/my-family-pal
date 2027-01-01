package com.myfamilypal.feature.foods.domain

import com.myfamilypal.core.common.MfpResult
import java.time.LocalDate

/**
 * Outbound port of the foods module: servico-alimentacao (`codigo/contratos/nutrition`) and the user's context from the
 * identity service. The same operations as the web-app's `FoodsGateway`. Failures carry the problem+json `code`.
 */
interface FoodsGateway {
    suspend fun getContext(): MfpResult<FoodsContext?>

    /** QRY-SearchFoods; without text it lists the catalog (DEC-071). */
    suspend fun searchFoods(familyId: String, text: String? = null, category: String? = null, cursor: String? = null): MfpResult<FoodPage>
    suspend fun getFood(familyId: String, foodId: String): MfpResult<FoodDetail>
    /** QRY-LookupFoodByBarcode: family catalog first, then the base (RF-ALI-DIARIO-004, RF-ALI-ALIMENTO-002, -008). */
    suspend fun lookupFoodByBarcode(familyId: String, barcode: String): MfpResult<BarcodeLookup>
    suspend fun createFood(familyId: String, input: FoodInput): MfpResult<String>

    /** CMD-CreateCompositeFood, CMD-UpdateCompositeFood: a food made of others (RF-ALI-ALIMENTO-018). */
    suspend fun createCompositeFood(familyId: String, input: CompositeFoodInput): MfpResult<String>
    suspend fun updateCompositeFood(familyId: String, foodId: String, input: CompositeFoodInput): MfpResult<Unit>

    /** `defaultMeasure`: the portion picked on the detail (RF-ALI-ALIMENTO-004 C01); null keeps the base item's. */
    suspend fun addFoodToFamilyCatalog(familyId: String, baseFoodId: String, defaultMeasure: NewMeasure? = null): MfpResult<String>
    suspend fun updateFood(familyId: String, foodId: String, changes: FoodChanges): MfpResult<Unit>
    suspend fun deleteFood(familyId: String, foodId: String): MfpResult<Unit>
    suspend fun addFoodMeasure(familyId: String, foodId: String, measure: NewMeasure): MfpResult<Unit>
    suspend fun setFoodAllergens(familyId: String, foodId: String, allergens: List<String>, notForDiets: List<String>): MfpResult<Unit>
    /** CMD-SetFoodMenuMeals: a family or base food; the base one stays uncopied (RF-ALI-ALIMENTO-019). */
    suspend fun setFoodMenuMeals(familyId: String, foodId: String, meals: List<Meal>): MfpResult<Unit>

    // Diary, targets and restrictions of a member (RF-ALI-DIARIO-*, RF-ALI-MACRO-*, RF-ALI-RESTRICAO-*).
    suspend fun getFoodDiary(familyId: String, memberId: String, date: LocalDate): MfpResult<FoodDiary>
    suspend fun listRecentAndFavoriteItems(familyId: String, memberId: String): MfpResult<RecentAndFavorites>
    suspend fun logFood(familyId: String, memberId: String, date: LocalDate, meal: Meal, items: List<LogItem>): MfpResult<LogResult>
    suspend fun updateDiaryEntry(familyId: String, entryId: String, meal: Meal? = null, measureId: String? = null, quantity: Double? = null, ingredientAmounts: List<IngredientAmount> = emptyList(), quick: QuickChanges? = null): MfpResult<Unit>
    suspend fun deleteDiaryEntry(familyId: String, entryId: String): MfpResult<Unit>

    /** "Comi o planejado": the meal of the approved menu with the member's serving (RF-ALI-DIARIO-006, DEC-104 item 11). */
    /** [servings] null keeps the planned portion; [replacement] logs that food or recipe instead (RN-ALI-DIARIO-020). */
    suspend fun logPlannedMeal(familyId: String, memberId: String, date: LocalDate, meal: Meal, servings: Double? = null, replacement: LogItem? = null, ingredientAmounts: List<IngredientAmount> = emptyList()): MfpResult<LogResult>
    /** The items eaten of a planned meal with several (RF-ALI-CARDAPIO-021 C09): all of them are recorded, or none. */
    suspend fun logPlannedItems(familyId: String, memberId: String, date: LocalDate, meal: Meal, items: List<PlannedItemLog>): MfpResult<LogResult>
    suspend fun copyDiaryMeal(familyId: String, memberId: String, fromDate: LocalDate, fromMeal: Meal, toDate: LocalDate, toMeal: Meal): MfpResult<LogResult>

    /** Family recipes in the search of "Adicionar alimento" (RF-ALI-DIARIO-005 C02). */
    suspend fun searchRecipes(familyId: String, text: String): MfpResult<List<RecipeHit>>
    suspend fun getRecipe(familyId: String, recipeId: String): MfpResult<RecipeHit>
    suspend fun setFavoriteItem(familyId: String, memberId: String, itemKind: ItemKind, itemId: String, favorite: Boolean): MfpResult<Unit>
    suspend fun getMemberMacroTargets(familyId: String, memberId: String, includeHistory: Boolean): MfpResult<MemberTargets>
    suspend fun setMemberMacroTargets(familyId: String, memberId: String, targets: TargetsInput): MfpResult<Unit>
    suspend fun deleteMemberMacroTargets(familyId: String, memberId: String): MfpResult<Unit>

    /** Without [params], only what the health area already knows of the member (RF-ALI-MACRO-010 C03). */
    suspend fun calculateSuggestedMacroTargets(familyId: String, memberId: String, params: SuggestionParams?): MfpResult<Suggestion>
    /** The name the member gave the active weight goal; null without one. */
    suspend fun getActiveWeightGoalTitle(familyId: String, memberId: String): MfpResult<String?>
    /** Writes in the health area what "Usar esta meta" found missing there, before the target itself. */
    suspend fun writeSuggestionHealth(familyId: String, memberId: String, writes: SuggestionHealthWrites, today: LocalDate): MfpResult<Unit>

    /** Puts [foodId] in the member's daily foods, or changes its amount; null takes it off (RF-ALI-MACRO-013). */
    suspend fun setDailyFood(familyId: String, memberId: String, foodId: String, amount: DailyAmount?): MfpResult<Unit>
    suspend fun getDietaryRestrictions(familyId: String, memberId: String): MfpResult<DietaryRestrictions>
    suspend fun setDietaryRestrictions(familyId: String, memberId: String, diet: String?, restrictions: List<String>): MfpResult<Unit>
}
