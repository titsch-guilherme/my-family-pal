package com.myfamilypal.core.contracts

import kotlinx.serialization.EncodeDefault
import kotlinx.serialization.ExperimentalSerializationApi
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.addJsonObject
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put
import kotlinx.serialization.json.putJsonArray

// Contracts of servico-alimentacao (`codigo/contratos/nutrition`, v1): foods, diary, targets, restrictions, recipes
// and the weekly menu. Written by hand from the schemas until generation (ADR-0018). Enums stay as open Strings.

/** The commands require the four values, and the client leaves defaults out of the body: a 0 g macro is always written. */
@OptIn(ExperimentalSerializationApi::class)
@Serializable
data class MacrosDto(
    @EncodeDefault val kcal: Double = 0.0,
    @EncodeDefault val proteinG: Double = 0.0,
    @EncodeDefault val carbsG: Double = 0.0,
    @EncodeDefault val fatG: Double = 0.0,
)

@Serializable data class MeasureDto(val measureId: String = "", val kind: String, val name: String? = null, val baseAmount: Double)

@Serializable
data class FoodSummaryDto(
    val foodId: String,
    /** `base` | `family` */
    val source: String,
    val name: String,
    val brand: String? = null,
    val verified: Boolean = false,
    val defaultMeasure: String? = null,
    val defaultQuantity: Double? = null,
    val perDefault: MacrosDto,
    val baseAmount: Double? = null,
    /** `g` | `mL` */
    val baseUnit: String? = null,
    val nutrients: Map<String, Double>? = null,
)

@Serializable data class FoodPageDto(val items: List<FoodSummaryDto> = emptyList(), val nextCursor: String? = null)

@Serializable data class SplitDto(val carbs: Int = 0, val protein: Int = 0, val fat: Int = 0)

@Serializable
data class FoodDetailDto(
    val foodId: String,
    val source: String,
    val name: String,
    val brand: String? = null,
    /** `solid` | `liquid` */
    val state: String = "solid",
    val category: String? = null,
    val per100: MacrosDto,
    val nutrientsPer100: Map<String, Double>? = null,
    val measures: List<MeasureDto> = emptyList(),
    val defaultMeasureId: String? = null,
    val split: SplitDto = SplitDto(),
    val allergens: List<String>? = null,
    val notForDiets: List<String>? = null,
    val verified: Boolean = false,
    val barcode: String? = null,
    /** `open-food-facts` when the food, or the item it was copied from, came from there (RN-ALI-ALIMENTO-022). */
    val dataSource: String? = null,
    val createdBy: String? = null,
    val createdAt: String? = null,
    /** Meals where the generated menu may use the food (RF-ALI-ALIMENTO-019), in the day's order. */
    val menuMeals: List<String> = emptyList(),
    /** Only in a composite food (RF-ALI-ALIMENTO-018). */
    val composition: CompositionDto? = null,
    /** Only in a base item: the family already copied it (RF-ALI-ALIMENTO-004 C02). */
    val inFamily: Boolean = false,
)

@Serializable
data class CompositionIngredientDto(
    val foodId: String,
    val measureId: String,
    val name: String,
    val measureName: String,
    val quantity: Double,
    val values: MacrosDto,
    val baseAmount: Double,
    val baseUnit: String,
)

@Serializable data class CompositionDto(val servingName: String, val servingAmount: Double, val ingredients: List<CompositionIngredientDto> = emptyList(), val servings: Int = 1)

@Serializable data class FoodBasisDto(val kind: String, val servingAmount: Double? = null)

@Serializable data class NewMeasureDto(val kind: String, val baseAmount: Double, val name: String? = null, val measureId: String? = null)

@Serializable
data class CreateFoodBody(
    val familyId: String,
    val name: String,
    val state: String,
    val basis: FoodBasisDto,
    val values: MacrosDto,
    val brand: String? = null,
    val barcode: String? = null,
    val category: String? = null,
    val nutrients: Map<String, Double>? = null,
    val measures: List<NewMeasureDto>? = null,
    val allergens: List<String>? = null,
    val notForDiets: List<String>? = null,
)

@Serializable data class CompositeIngredientBody(val foodId: String, val measureId: String, val quantity: Double)

@Serializable
data class CreateCompositeFoodBody(
    val familyId: String,
    val name: String,
    val servingName: String,
    val ingredients: List<CompositeIngredientBody>,
    val category: String? = null,
    val menuMeals: List<String>? = null,
    val locale: String? = null,
    val servings: Int? = null,
)

@Serializable
data class UpdateCompositeFoodBody(
    val familyId: String,
    val foodId: String,
    val name: String? = null,
    val servingName: String? = null,
    val ingredients: List<CompositeIngredientBody>? = null,
    val category: String? = null,
    val locale: String? = null,
    val servings: Int? = null,
)

@Serializable data class FoodIdResult(val foodId: String)
@Serializable data class AddFoodToFamilyCatalogBody(val familyId: String, val baseFoodId: String, val defaultMeasure: NewMeasureDto? = null, val locale: String? = null)
@Serializable data class UpdateFoodBody(val familyId: String, val foodId: String, val name: String? = null, val category: String? = null, val values: MacrosDto? = null, val nutrients: Map<String, Double>? = null)
@Serializable data class FoodRefBody(val familyId: String, val foodId: String)
@Serializable data class AddFoodMeasureBody(val familyId: String, val foodId: String, val measure: NewMeasureDto)
@Serializable data class SetFoodMenuMealsBody(val familyId: String, val foodId: String, val meals: List<String>)
@Serializable data class SetFoodAllergensBody(val familyId: String, val foodId: String, val allergens: List<String>, val notForDiets: List<String>)

// ------------------------------------------------------------------------------------------------ diary

@Serializable
data class DiaryEntryDto(
    val entryId: String,
    val meal: String,
    /** `food` | `recipe` | `quick` | `planned` */
    val kind: String,
    val name: String,
    val values: MacrosDto,
    val recordedBy: String = "",
    val recordedAt: String = "",
    val sourceId: String? = null,
    val quantity: Double? = null,
    val measureName: String? = null,
    val measureId: String? = null,
    val nutrients: Map<String, Double>? = null,
    val warnings: List<String>? = null,
    val baseAmount: Double? = null,
    val baseUnit: String? = null,
    /** Logged with "Comi o planejado", also when swapped for a food (RN-ALI-DIARIO-020). */
    val fromMenu: Boolean = false,
    /** Of a recipe or composite food, kept with the entry (RN-ALI-DIARIO-021). */
    val ingredients: List<DishIngredientDto>? = null,
)

/** What one ingredient of a dish is for the portion: [recipeAmount] in the recipe, [amount] eaten or planned, in [unit]. */
@Serializable
data class DishIngredientDto(
    val foodId: String,
    val name: String,
    val unit: String,
    val measure: IngredientMeasureDto? = null,
    val flexible: Boolean = false,
    val recipeAmount: Double,
    val amount: Double,
    val recipeValues: MacrosDto,
)

/** An ingredient changed or taken out (0) in one entry; the others follow the recipe (RN-ALI-DIARIO-022). */
@Serializable data class DishAmountDto(val foodId: String, val amount: Double)

@Serializable data class PercentDto(val carbs: Int, val protein: Int, val fat: Int)

@Serializable
data class TargetsDto(
    val kcal: Double? = null,
    val proteinG: Double? = null,
    val carbsG: Double? = null,
    val fatG: Double? = null,
    /** `grams` | `percent` */
    val mode: String = "grams",
    val percent: PercentDto? = null,
    val origin: String? = null,
)

@Serializable data class KcalRangeDto(val minKcal: Double, val maxKcal: Double)
@Serializable data class MealSummaryDto(val meal: String, val totalKcal: Double = 0.0, val range: KcalRangeDto? = null, val status: String? = null)
/** One serving of a food of the menu: its default measure when it entered the menu (RF-ALI-ALIMENTO-019). */
@Serializable data class FoodServingDto(val quantity: Double, val measureId: String, val measureName: String, val baseAmount: Double, val baseUnit: String)

/** `itemKind` `food`: [recipeId] is the food's id and [serving] what one serving is (RF-ALI-ALIMENTO-019). */
@Serializable data class PlannedMealDto(val meal: String, val recipeId: String, val recipeName: String, val portion: Double, val kcal: Double, val itemKind: String? = null, val serving: FoodServingDto? = null, val ingredients: List<DishIngredientDto>? = null, val items: List<PlannedItemDto>? = null)
/** An item of a planned meal with several (RN-ALI-CARDAPIO-026): [quantity] is the member's, in the measure of [serving], or servings of a recipe. */
@Serializable data class PlannedItemDto(val itemId: String, val name: String, val itemKind: String, val quantity: Double, val kcal: Double, val serving: FoodServingDto? = null, val ingredients: List<DishIngredientDto>? = null)

@Serializable
data class FoodDiaryDto(
    val date: String,
    val entries: List<DiaryEntryDto> = emptyList(),
    val totals: MacrosDto = MacrosDto(),
    val targets: TargetsDto? = null,
    val remainingKcal: Double? = null,
    val meals: List<MealSummaryDto> = emptyList(),
    val nutrients: Map<String, Double>? = null,
    val partialNutrients: List<String>? = null,
    val estimated: Boolean? = null,
    val plannedMeals: List<PlannedMealDto>? = null,
)

@Serializable
data class QuickItemDto(
    val itemKind: String,
    val itemId: String,
    val name: String,
    val values: MacrosDto,
    val verified: Boolean? = null,
    val lastQuantity: Double? = null,
    val lastMeasureId: String? = null,
    val measureName: String? = null,
    val baseAmount: Double? = null,
    val baseUnit: String? = null,
    val nutrients: Map<String, Double>? = null,
)

@Serializable data class RecentAndFavoritesDto(val recent: List<QuickItemDto> = emptyList(), val favorites: List<QuickItemDto> = emptyList())

@Serializable data class LogItemDto(val kind: String, val foodId: String? = null, val recipeId: String? = null, val measureId: String? = null, val quantity: Double? = null, val quickName: String? = null, val quick: MacrosDto? = null, val ingredientAmounts: List<DishAmountDto>? = null)
@Serializable data class LogFoodBody(val familyId: String, val memberId: String, val date: String, val meal: String, val items: List<LogItemDto>, val locale: String? = null)
@Serializable data class EntryIdsResult(val entryIds: List<String> = emptyList(), val warnings: List<String> = emptyList())
/** Only what changes: a value left out stays as it is, and 0 leaves a macro without a value (RN-ALI-DIARIO-023). */
@Serializable data class QuickChangesDto(val kcal: Double? = null, val proteinG: Double? = null, val carbsG: Double? = null, val fatG: Double? = null)
/** `quickName`: left out, the description stays; `JsonNull` goes back to the default one. */
@Serializable data class UpdateDiaryEntryBody(val familyId: String, val entryId: String, val meal: String? = null, val measureId: String? = null, val quantity: Double? = null, val ingredientAmounts: List<DishAmountDto>? = null, val quickName: JsonElement? = null, val quick: QuickChangesDto? = null)
@Serializable data class DiaryEntryRefBody(val familyId: String, val entryId: String)
/** `servings` changes the planned portion; `replacement` logs another food or recipe in its place (RN-ALI-DIARIO-020). */
@Serializable data class LogPlannedMealBody(val familyId: String, val memberId: String, val date: String, val meal: String, val servings: Double? = null, val replacement: LogItemDto? = null, val ingredientAmounts: List<DishAmountDto>? = null, val locale: String? = null, val items: List<PlannedItemLogDto>? = null)
/** An item eaten of a planned meal with several; without `quantity`, as the menu has it for the member. */
@Serializable data class PlannedItemLogDto(val itemId: String, val quantity: Double? = null, val replacement: LogItemDto? = null, val ingredientAmounts: List<DishAmountDto>? = null)
@Serializable data class CopyDiaryMealBody(val familyId: String, val memberId: String, val fromDate: String, val fromMeal: String, val toDate: String, val toMeal: String)
@Serializable data class SetFavoriteItemBody(val familyId: String, val memberId: String, val itemKind: String, val itemId: String, val favorite: Boolean)

@Serializable data class TargetsHistoryItemDto(val targets: TargetsDto, val changedBy: String = "", val changedAt: String = "")
/** A food eaten every day outside the menu (RF-ALI-MACRO-013); [measureName] is a name, a kind or a universal id. */
@Serializable
data class DailyFoodDto(
    val foodId: String,
    val name: String,
    val composite: Boolean = false,
    val measureId: String,
    val measureName: String,
    val quantity: Double,
    val baseAmount: Double,
    val baseUnit: String,
    val values: MacrosDto,
)

@Serializable data class DailyFoodsDto(val totals: MacrosDto, val items: List<DailyFoodDto> = emptyList())

@Serializable
data class MemberTargetsDto(
    val targets: TargetsDto? = null,
    val staleSuggestion: Boolean = false,
    val suggestionWeightKg: Double? = null,
    val currentWeightKg: Double? = null,
    val weightGoalTargetKg: Double? = null,
    val history: List<TargetsHistoryItemDto>? = null,
    val dailyFoods: DailyFoodsDto? = null,
)

/** What the health area already knows of the member (DEC-744), so the screen asks only the rest. */
@Serializable
data class SuggestionPrefillDto(
    val goal: String? = null,
    val currentWeightKg: Double? = null,
    val targetWeightKg: Double? = null,
    val hasWeightGoal: Boolean = false,
    val activityLevel: String? = null,
    val restingKcal: Int? = null,
)

@Serializable
data class SuggestionExplanationDto(val bmrKcal: Int, val factor: Double, val adjustmentKcal: Int, val floorApplied: Boolean, val maintenanceKcal: Int? = null)

@Serializable
data class SuggestionDto(
    val suggested: TargetsDto? = null,
    val explanation: SuggestionExplanationDto? = null,
    val missingProfile: List<String> = emptyList(),
    val prefill: SuggestionPrefillDto = SuggestionPrefillDto(),
    val problem: String? = null,
)

/**
 * The body of SetDailyFood. `amount` null takes the food off the list and the contract requires the key, which the
 * app's client leaves out when null: it goes as a [JsonElement] (see [SetMemberMacroTargetsBody]). Build it with
 * [dailyFoodAmount].
 */
@Serializable data class SetDailyFoodBody(val familyId: String, val memberId: String, val foodId: String, val amount: JsonElement)

fun dailyFoodAmount(measureId: String, quantity: Double): JsonElement = buildJsonObject { put("measureId", measureId); put("quantity", quantity) }

/**
 * The body of SetMemberMacroTargets. `targets` goes as a [JsonObject] because the contract requires `proteinG`,
 * `carbsG`, `fatG` and `mode` even when null or equal to the default, and the app's client leaves out both (review of
 * PR 467, finding 5: a target in grams went without `mode` and the service answered 400). Build it with [toWire].
 */
@Serializable data class SetMemberMacroTargetsBody(val familyId: String, val memberId: String, val targets: JsonObject)

/** The targets as the contract writes them: the required keys always present, a missing macro as `null`. */
fun TargetsDto.toWire(): JsonObject = buildJsonObject {
    kcal?.let { put("kcal", it) }
    put("proteinG", proteinG?.let(::JsonPrimitive) ?: JsonNull)
    put("carbsG", carbsG?.let(::JsonPrimitive) ?: JsonNull)
    put("fatG", fatG?.let(::JsonPrimitive) ?: JsonNull)
    put("mode", mode)
    percent?.let { put("percent", buildJsonObject { put("carbs", it.carbs); put("protein", it.protein); put("fat", it.fat) }) }
    origin?.let { put("origin", it) }
}
@Serializable data class MemberRefNutritionBody(val familyId: String, val memberId: String)

@Serializable data class DietaryRestrictionsDto(val diet: String? = null, val restrictions: List<String> = emptyList(), val excludedAllergens: List<String> = emptyList())
@Serializable data class SetDietaryRestrictionsBody(val familyId: String, val memberId: String, val diet: String?, val restrictions: List<String>)

// ---------------------------------------------------------------------------------------------- recipes

@Serializable data class RecipeItemDto(val recipeId: String, val name: String, val perServing: MacrosDto, val servings: Int? = null, val meals: List<String>? = null, val prepMinutes: Int? = null, val allergens: List<String>? = null, val notForDiets: List<String>? = null, val ingredients: List<RecipeIngredientDto>? = null)
@Serializable data class RecipePageDto(val items: List<RecipeItemDto> = emptyList(), val nextCursor: String? = null)

@Serializable
data class RecipeIngredientDto(
    val foodId: String,
    val measureId: String? = null,
    val name: String,
    val measureName: String? = null,
    val quantity: Double,
    val values: MacrosDto,
    val baseAmount: Double? = null,
    val baseUnit: String? = null,
    val allergens: List<String>? = null,
    val flexible: Boolean? = null,
)

@Serializable
data class RecipeDetailDto(
    val recipeId: String,
    val name: String,
    val servings: Int,
    val meals: List<String>? = null,
    val ingredients: List<RecipeIngredientDto> = emptyList(),
    val perServing: MacrosDto,
    val nutrientsPerServing: Map<String, Double>? = null,
    val partialNutrients: List<String>? = null,
    val instructions: String? = null,
    val prepMinutes: Int? = null,
    val allergens: List<String>? = null,
    val notForDiets: List<String>? = null,
    val createdBy: String? = null,
    val menuWeeks: List<String>? = null,
)

@Serializable data class IngredientInputDto(val foodId: String, val measureId: String, val quantity: Double, val flexible: Boolean? = null)

@Serializable
data class CreateRecipeBody(
    val familyId: String,
    val name: String,
    val servings: Int,
    val meals: List<String>,
    val ingredients: List<IngredientInputDto>,
    val instructions: String? = null,
    val prepMinutes: Int? = null,
    /** Language of the app (DEC-347): base-catalog ingredients keep their name in it. */
    val locale: String? = null,
)

@Serializable
data class UpdateRecipeBody(
    val familyId: String,
    val recipeId: String,
    val name: String? = null,
    val servings: Int? = null,
    val meals: List<String>? = null,
    val ingredients: List<IngredientInputDto>? = null,
    val instructions: String? = null,
    val prepMinutes: Int? = null,
    val locale: String? = null,
)

@Serializable data class RecipeRefBody(val familyId: String, val recipeId: String)
@Serializable data class RecipeIdResult(val recipeId: String)

/** A recipe of the app (base recipe catalog); [familyRecipeId] is the family's copy, while there is one (RF-ALI-RECEITA-010). */
@Serializable
data class BaseRecipeItemDto(
    val baseRecipeId: String,
    val name: String,
    val perServing: MacrosDto,
    val servings: Int,
    val meals: List<String> = emptyList(),
    val allergens: List<String>? = null,
    val familyRecipeId: String? = null,
)

@Serializable data class BaseRecipePageDto(val items: List<BaseRecipeItemDto> = emptyList(), val nextCursor: String? = null)

@Serializable
data class BaseRecipeDetailDto(
    val baseRecipeId: String,
    val name: String,
    val servings: Int,
    val meals: List<String> = emptyList(),
    val ingredients: List<RecipeIngredientDto> = emptyList(),
    val perServing: MacrosDto,
    val allergens: List<String>? = null,
    val familyRecipeId: String? = null,
)

@Serializable data class AddRecipeToFamilyBody(val familyId: String, val baseRecipeId: String, val locale: String? = null)

// ------------------------------------------------------------------------------------------------- menu

@Serializable data class MenuServingDto(val memberId: String, val servings: Double, val manual: Boolean? = null)
/** `itemKind` `food`: [recipeId] is the food's id and [serving] what one serving is (RF-ALI-ALIMENTO-019). */
@Serializable data class MenuMealDto(val date: String, val meal: String, val recipeId: String, val recipeName: String, val servings: List<MenuServingDto> = emptyList(), val perServing: MacrosDto, val itemKind: String? = null, val serving: FoodServingDto? = null, val flexibleIngredients: List<FlexibleIngredientDto>? = null, val ingredients: List<MenuIngredientDto>? = null, val items: List<MenuItemDto>? = null)
/** An item of a meal made in the search: [members] eat [ItemMemberDto.quantity] of its measure, or servings of a recipe (RN-ALI-CARDAPIO-026). */
@Serializable data class MenuItemDto(val itemKind: String, val itemId: String, val name: String, val quantity: Double, val serving: FoodServingDto? = null, val perServing: MacrosDto, val members: List<ItemMemberDto> = emptyList(), val flexibleIngredients: List<FlexibleIngredientDto>? = null, val ingredients: List<MenuIngredientDto>? = null, val warnings: List<String> = emptyList())
@Serializable data class ItemMemberDto(val memberId: String, val quantity: Double, val manual: Boolean = false)
/** An item as it was picked in the search: [quantity] of its measure is one serving of the plate. */
@Serializable data class PickedItemDto(val itemKind: String, val itemId: String, val measureId: String? = null, val quantity: Double)
@Serializable data class ItemAmountDto(val memberId: String, val itemId: String, val quantity: Double)
/** The food's own measure the recipe uses ("slice"), worth [baseAmount] g or mL; its amount moves by a quarter of it (RN-ALI-CARDAPIO-020). */
@Serializable data class IngredientMeasureDto(val measureId: String, val measureName: String, val baseAmount: Double)
/** An ingredient of one serving of the dish and what it is worth (RN-ALI-CARDAPIO-020). */
@Serializable data class MenuIngredientDto(val foodId: String, val name: String, val unit: String, val measure: IngredientMeasureDto? = null, val flexible: Boolean = false, val amountPerServing: Double, val values: MacrosDto)
/** A flexible ingredient of the meal: what each member eats of it, in [unit] (RN-ALI-CARDAPIO-017, -018). */
@Serializable data class FlexibleIngredientDto(val foodId: String, val name: String, val unit: String, val amountPerServing: Double, val members: List<FlexibleMemberDto> = emptyList(), val totalAmount: Double = 0.0, val measure: IngredientMeasureDto? = null)
@Serializable data class FlexibleMemberDto(val memberId: String, val amount: Double, val adjusted: Boolean = false, val manual: Boolean = false)
@Serializable data class CoveragePercentDto(val kcal: Double = 0.0, val protein: Double? = null, val carbs: Double? = null, val fat: Double? = null)
@Serializable data class CoverageDto(val memberId: String, val date: String, val percent: CoveragePercentDto)
/** What the menu gives a member in a day, with or without a target (RN-ALI-CARDAPIO-020). */
@Serializable data class MenuDayTotalDto(val memberId: String, val date: String, val values: MacrosDto)

@Serializable
data class WeeklyMenuDto(
    val menuId: String,
    val weekStart: String,
    val status: String,
    val includeLateSnack: Boolean? = null,
    val approvedAt: String? = null,
    val meals: List<MenuMealDto> = emptyList(),
    val coverage: List<CoverageDto> = emptyList(),
    val warnings: List<String>? = null,
    val dayTotals: List<MenuDayTotalDto>? = null,
)

@Serializable data class WeeklyMenuResponse(val menu: WeeklyMenuDto? = null)
@Serializable data class GenerateMenuOptionsDto(val includeLateSnack: Boolean)
@Serializable data class GenerateWeeklyMenuBody(val familyId: String, val weekStart: String, val replaceExisting: Boolean, val options: GenerateMenuOptionsDto, val locale: String? = null, val plan: MenuPlanDto? = null)
/** The step by step: [choices] are [MenuChoiceDto.toWire]; `missing` `empty` leaves a meal without a choice empty. */
@Serializable data class MenuPlanDto(val choices: List<JsonObject>, val missing: String)
@Serializable data class GenerateWeeklyMenuResult(val menuId: String = "", val warnings: List<String> = emptyList())
@Serializable data class MenuSlotDto(val date: String, val meal: String)
@Serializable data class ServingChangeDto(val memberId: String, val servings: Double)
@Serializable data class IngredientAmountDto(val memberId: String, val foodId: String, val amount: Double, val itemId: String? = null)
@Serializable data class UpdateMenuMealBody(val familyId: String, val menuId: String, val date: String, val meal: String, val recipeId: String? = null, val servings: List<ServingChangeDto>? = null, val ingredientAmounts: List<IngredientAmountDto>? = null, val recalculate: List<String>? = null, val locale: String? = null, val items: List<PickedItemDto>? = null, val itemAmounts: List<ItemAmountDto>? = null)
/** `POST /queries/PreviewMenuDay` (ADR-0092): the only query by POST, for the choices of a week do not fit in the address. */
@Serializable
data class MenuChoiceDto(val date: String, val meal: String, val recipeId: String? = null, val items: List<PickedItemDto>? = null) {
    /** With the `null` of "Não planejar", which the client leaves out of the other bodies; [items] go in the place of it. */
    fun toWire(): JsonObject = buildJsonObject {
        put("date", date)
        put("meal", meal)
        if (items == null) {
            put("recipeId", recipeId)
        } else {
            putJsonArray("items") {
                items.forEach { i ->
                    addJsonObject {
                        put("itemKind", i.itemKind)
                        put("itemId", i.itemId)
                        i.measureId?.let { put("measureId", it) }
                        put("quantity", i.quantity)
                    }
                }
            }
        }
    }
}
@Serializable data class MenuAdjustDto(val meal: String, val recipeId: String? = null, val recalculate: List<String>? = null, val items: List<PickedItemDto>? = null, val servings: List<ServingChangeDto>? = null, val itemAmounts: List<ItemAmountDto>? = null, val ingredientAmounts: List<IngredientAmountDto>? = null)
@Serializable data class PreviewMenuDayBody(
    val familyId: String,
    val date: String,
    /** [MenuChoiceDto.toWire]. */
    val choices: List<JsonObject>,
    val includeLateSnack: Boolean? = null,
    val suggestFor: String? = null,
    val listDishes: Boolean? = null,
    val complete: Boolean? = null,
    val adjust: MenuAdjustDto? = null,
    val locale: String? = null,
)
@Serializable data class PreviewMealDto(val meal: String, val recipeId: String, val recipeName: String, val perServing: MacrosDto, val warnings: List<String> = emptyList(), val servings: List<MenuServingDto> = emptyList(), val flexibleIngredients: List<FlexibleIngredientDto>? = null, val itemKind: String? = null, val serving: FoodServingDto? = null, val items: List<MenuItemDto>? = null)
/** A choice whose dish left the catalog; with [itemIds], only those items did. */
@Serializable data class UnavailableDto(val date: String, val meal: String, val itemIds: List<String>? = null)
@Serializable data class MenuSuggestionDto(val recipeId: String, val name: String, val perServing: MacrosDto, val flexibleNames: List<String>? = null)
/** `itemKind` `recipe` | `food`; [warnings] are `allergen:<x>` or `diet:<y>` of who eats (RN-ALI-CARDAPIO-021). */
@Serializable data class MenuDishDto(val recipeId: String, val itemKind: String, val name: String, val meals: List<String> = emptyList(), val perServing: MacrosDto, val warnings: List<String> = emptyList())
@Serializable data class AdjustedMealDto(val meal: MenuMealDto, val dayTotals: List<MenuDayTotalDto> = emptyList())
@Serializable
data class PreviewMenuDayDto(
    val date: String,
    val partial: Boolean = false,
    val meals: List<PreviewMealDto> = emptyList(),
    val coverage: List<CoverageDto> = emptyList(),
    val suggestions: List<MenuSuggestionDto> = emptyList(),
    val dishes: List<MenuDishDto>? = null,
    val completed: List<MenuChoiceDto>? = null,
    val adjusted: AdjustedMealDto? = null,
    val unavailable: List<UnavailableDto> = emptyList(),
)
@Serializable data class ApproveWeeklyMenuBody(val familyId: String, val menuId: String)
/** CMD-ClearMenuDay (RF-ALI-CARDAPIO-019) and CMD-DiscardWeeklyMenu (RF-ALI-CARDAPIO-020). */
@Serializable data class ClearMenuDayBody(val familyId: String, val menuId: String, val date: String)
@Serializable data class DiscardWeeklyMenuBody(val familyId: String, val menuId: String)
@Serializable data class DuplicateMealBody(val familyId: String, val menuId: String, val from: MenuSlotDto, val to: List<MenuSlotDto>)
@Serializable data class DuplicateWeeklyMenuBody(val familyId: String, val sourceWeekStart: String, val targetWeekStart: String, val replaceExisting: Boolean)

/** QRY-LookupFoodByBarcode (RF-ALI-ALIMENTO-002, -008; RF-ALI-DIARIO-004). */
@Serializable data class BarcodeLookupDto(val foodId: String? = null, val canCreate: Boolean)

/** QRY-GetMenuSetupGuide (RF-ALI-CARDAPIO-013, RN-ALI-CARDAPIO-014): `step` is `targets` | `breakfast` | `lunch_dinner` | `snack`. */
@Serializable data class MenuGuideStepDto(val step: String, val done: Boolean, val count: Int, val required: Int, val memberId: String? = null)
@Serializable data class MenuSetupGuideDto(val visible: Boolean, val completedSteps: Int = 0, val steps: List<MenuGuideStepDto> = emptyList())
@Serializable data class DismissMenuSetupGuideBody(val familyId: String)

/** CMD-DismissMenuWarnings (RN-ALI-CARDAPIO-015): only for the member, until the menu changes. */
@Serializable data class DismissMenuWarningsBody(val familyId: String, val menuId: String, val warnings: List<String>)

// ------------------------------------------------------------------------------------------------- shopping list

@Serializable data class ShoppingFoodDto(val foodId: String, val name: String)
@Serializable data class ShoppingMeasureDto(val quantity: Double, val measureId: String, val measureName: String)
@Serializable data class ShoppingAmountDto(val value: Double, val unit: String, val measure: ShoppingMeasureDto? = null)

/** `kind` `menu`: [food] and [amount]; `written`: [text] (RN-ALI-COMPRAS-002). */
@Serializable data class ShoppingItemDto(val itemId: String, val kind: String, val text: String? = null, val food: ShoppingFoodDto? = null, val amount: ShoppingAmountDto? = null, val checkedAt: String? = null)

/** QRY-GetShoppingList (RF-ALI-COMPRAS-001): `ready` is false until the family's list is prepared. */
@Serializable data class ShoppingListDto(val ready: Boolean, val toBuy: List<ShoppingItemDto> = emptyList(), val checked: List<ShoppingItemDto> = emptyList())
@Serializable data class ShoppingListBody(val familyId: String)
@Serializable data class AddShoppingItemsBody(val familyId: String, val texts: List<String>)
@Serializable data class SetShoppingItemsCheckedBody(val familyId: String, val itemIds: List<String>, val checked: Boolean)
@Serializable data class RemoveShoppingItemBody(val familyId: String, val itemId: String)
@Serializable data class RestoreShoppingItemsBody(val familyId: String, val itemIds: List<String>)
@Serializable data class ShoppingItemIdsResult(val itemIds: List<String> = emptyList())

object NutritionContracts {
    private fun q(name: String) = ApiPaths.query(ServiceSlug.Nutrition, 1, name)
    private fun c(name: String) = ApiPaths.command(ServiceSlug.Nutrition, 1, name)

    val searchFoods = q("SearchFoods")
    val getFood = q("GetFood")
    val lookupFoodByBarcode = q("LookupFoodByBarcode")
    val createFood = c("CreateFood")
    val createCompositeFood = c("CreateCompositeFood")
    val updateCompositeFood = c("UpdateCompositeFood")
    val addFoodToFamilyCatalog = c("AddFoodToFamilyCatalog")
    val updateFood = c("UpdateFood")
    val deleteFood = c("DeleteFood")
    val addFoodMeasure = c("AddFoodMeasure")
    val setFoodAllergens = c("SetFoodAllergens")
    val setFoodMenuMeals = c("SetFoodMenuMeals")

    val getFoodDiary = q("GetFoodDiary")
    val listRecentAndFavoriteItems = q("ListRecentAndFavoriteItems")
    val logFood = c("LogFood")
    val updateDiaryEntry = c("UpdateDiaryEntry")
    val deleteDiaryEntry = c("DeleteDiaryEntry")
    val logPlannedMeal = c("LogPlannedMeal")
    val copyDiaryMeal = c("CopyDiaryMeal")
    val setFavoriteItem = c("SetFavoriteItem")
    val getMemberMacroTargets = q("GetMemberMacroTargets")
    val setMemberMacroTargets = c("SetMemberMacroTargets")
    val deleteMemberMacroTargets = c("DeleteMemberMacroTargets")
    val calculateSuggestedMacroTargets = q("CalculateSuggestedMacroTargets")
    val setDailyFood = c("SetDailyFood")
    val getDietaryRestrictions = q("GetDietaryRestrictions")
    val setDietaryRestrictions = c("SetDietaryRestrictions")

    val searchRecipes = q("SearchRecipes")
    val getRecipe = q("GetRecipe")
    val createRecipe = c("CreateRecipe")
    val updateRecipe = c("UpdateRecipe")
    val deleteRecipe = c("DeleteRecipe")
    val searchBaseRecipes = q("SearchBaseRecipes")
    val getBaseRecipe = q("GetBaseRecipe")
    val addRecipeToFamily = c("AddRecipeToFamily")

    val getWeeklyMenu = q("GetWeeklyMenu")
    val getHomeNutritionSummary = q("GetHomeNutritionSummary")
    val generateWeeklyMenu = c("GenerateWeeklyMenu")
    val previewMenuDay = q("PreviewMenuDay")
    val updateMenuMeal = c("UpdateMenuMeal")
    val approveWeeklyMenu = c("ApproveWeeklyMenu")
    val duplicateMeal = c("DuplicateMeal")
    val duplicateWeeklyMenu = c("DuplicateWeeklyMenu")
    val getMenuSetupGuide = q("GetMenuSetupGuide")
    val dismissMenuSetupGuide = c("DismissMenuSetupGuide")
    val dismissMenuWarnings = c("DismissMenuWarnings")
    val clearMenuDay = c("ClearMenuDay")
    val discardWeeklyMenu = c("DiscardWeeklyMenu")

    val getShoppingList = q("GetShoppingList")
    val prepareShoppingList = c("PrepareShoppingList")
    val addShoppingItems = c("AddShoppingItems")
    /** The body is a JSON object: `beforeItemId: null` (the end) is not the same as no `beforeItemId` (same place). */
    val updateShoppingItem = c("UpdateShoppingItem")
    val setShoppingItemsChecked = c("SetShoppingItemsChecked")
    val removeShoppingItem = c("RemoveShoppingItem")
    val clearCheckedShoppingItems = c("ClearCheckedShoppingItems")
    val restoreShoppingItems = c("RestoreShoppingItems")
}
