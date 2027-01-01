package com.myfamilypal.feature.foods.adapters.outbound

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.core.contracts.AddFoodMeasureBody
import com.myfamilypal.core.contracts.AddFoodToFamilyCatalogBody
import com.myfamilypal.core.contracts.ApiPaths
import com.myfamilypal.core.contracts.BarcodeLookupDto
import com.myfamilypal.core.contracts.CommandAck
import com.myfamilypal.core.contracts.CommandResult
import com.myfamilypal.core.contracts.CompositeIngredientBody
import com.myfamilypal.core.contracts.CopyDiaryMealBody
import com.myfamilypal.core.contracts.CreateCompositeFoodBody
import com.myfamilypal.core.contracts.CreateFoodBody
import com.myfamilypal.core.contracts.DailyFoodDto
import com.myfamilypal.core.contracts.DiaryEntryDto
import com.myfamilypal.core.contracts.DiaryEntryRefBody
import com.myfamilypal.core.contracts.DietaryRestrictionsDto
import com.myfamilypal.core.contracts.DishAmountDto
import com.myfamilypal.core.contracts.DishIngredientDto
import com.myfamilypal.core.contracts.EntryIdsResult
import com.myfamilypal.core.contracts.FamilyContracts
import com.myfamilypal.core.contracts.FoodBasisDto
import com.myfamilypal.core.contracts.FoodDetailDto
import com.myfamilypal.core.contracts.FoodDiaryDto
import com.myfamilypal.core.contracts.FoodIdResult
import com.myfamilypal.core.contracts.FoodPageDto
import com.myfamilypal.core.contracts.FoodRefBody
import com.myfamilypal.core.contracts.FoodSummaryDto
import com.myfamilypal.core.contracts.ListFamilyMembersResponse
import com.myfamilypal.core.contracts.LogFoodBody
import com.myfamilypal.core.contracts.LogItemDto
import com.myfamilypal.core.contracts.LogPlannedMealBody
import com.myfamilypal.core.contracts.MacrosDto
import com.myfamilypal.core.contracts.MemberRefNutritionBody
import com.myfamilypal.core.contracts.MemberTargetsDto
import com.myfamilypal.core.contracts.NewMeasureDto
import com.myfamilypal.core.contracts.NutritionContracts as N
import com.myfamilypal.core.contracts.PercentDto
import com.myfamilypal.core.contracts.PlannedItemDto
import com.myfamilypal.core.contracts.PlannedItemLogDto
import com.myfamilypal.core.contracts.FoodServingDto
import com.myfamilypal.core.contracts.PlannedMealDto
import com.myfamilypal.core.contracts.QuickChangesDto
import com.myfamilypal.core.contracts.QuickItemDto
import com.myfamilypal.core.contracts.RecentAndFavoritesDto
import com.myfamilypal.core.contracts.RecipeIngredientDto
import com.myfamilypal.core.contracts.RecipeItemDto
import com.myfamilypal.core.contracts.RecipePageDto
import com.myfamilypal.core.contracts.ServiceSlug
import com.myfamilypal.core.contracts.SetDailyFoodBody
import com.myfamilypal.core.contracts.SetDietaryRestrictionsBody
import com.myfamilypal.core.contracts.SetFavoriteItemBody
import com.myfamilypal.core.contracts.SetFoodAllergensBody
import com.myfamilypal.core.contracts.SetFoodMenuMealsBody
import com.myfamilypal.core.contracts.SetMemberMacroTargetsBody
import com.myfamilypal.core.contracts.SuggestionDto
import com.myfamilypal.core.contracts.TargetsDto
import com.myfamilypal.core.contracts.UpdateCompositeFoodBody
import com.myfamilypal.core.contracts.UpdateDiaryEntryBody
import com.myfamilypal.core.contracts.UpdateFoodBody
import com.myfamilypal.core.contracts.dailyFoodAmount
import com.myfamilypal.core.contracts.toWire
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.NutritionApi
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.networking.ReadYourWrites.Companion.withMinVersion
import com.myfamilypal.core.networking.myContext
import com.myfamilypal.feature.foods.domain.BarcodeLookup
import com.myfamilypal.feature.foods.domain.CompositeFoodInput
import com.myfamilypal.feature.foods.domain.Composition
import com.myfamilypal.feature.foods.domain.DailyAmount
import com.myfamilypal.feature.foods.domain.DailyFood
import com.myfamilypal.feature.foods.domain.DailyFoods
import com.myfamilypal.feature.foods.domain.DiaryEntry
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import com.myfamilypal.feature.foods.domain.DishIngredient
import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.FamilyMember
import com.myfamilypal.feature.foods.domain.FoodChanges
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodDiary
import com.myfamilypal.feature.foods.domain.FoodIngredient
import com.myfamilypal.feature.foods.domain.FoodInput
import com.myfamilypal.feature.foods.domain.FoodPage
import com.myfamilypal.feature.foods.domain.FoodServing
import com.myfamilypal.feature.foods.domain.FoodSource
import com.myfamilypal.feature.foods.domain.FoodSummary
import com.myfamilypal.feature.foods.domain.FoodsContext
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.domain.IngredientAmount
import com.myfamilypal.feature.foods.domain.IngredientMeasure
import com.myfamilypal.feature.foods.domain.ItemKind
import com.myfamilypal.feature.foods.domain.KcalRange
import com.myfamilypal.feature.foods.domain.LogItem
import com.myfamilypal.feature.foods.domain.LogResult
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.MealStatus
import com.myfamilypal.feature.foods.domain.MealSummary
import com.myfamilypal.feature.foods.domain.Measure
import com.myfamilypal.feature.foods.domain.MemberTargets
import com.myfamilypal.feature.foods.domain.NewMeasure
import com.myfamilypal.feature.foods.domain.PercentSplit
import com.myfamilypal.feature.foods.domain.PlannedItem
import com.myfamilypal.feature.foods.domain.PlannedItemLog
import com.myfamilypal.feature.foods.domain.PlannedMeal
import com.myfamilypal.feature.foods.domain.ProfileField
import com.myfamilypal.feature.foods.domain.QuickChanges
import com.myfamilypal.feature.foods.domain.QuickItem
import com.myfamilypal.feature.foods.domain.RecentAndFavorites
import com.myfamilypal.feature.foods.domain.RecipeHit
import com.myfamilypal.feature.foods.domain.Split
import com.myfamilypal.feature.foods.domain.Suggestion
import com.myfamilypal.feature.foods.domain.SuggestionExplanation
import com.myfamilypal.feature.foods.domain.SuggestionHealthWrites
import com.myfamilypal.feature.foods.domain.SuggestionParams
import com.myfamilypal.feature.foods.domain.SuggestionPrefill
import com.myfamilypal.feature.foods.domain.SuggestionProblem
import com.myfamilypal.feature.foods.domain.Targets
import com.myfamilypal.feature.foods.domain.TargetsHistoryItem
import com.myfamilypal.feature.foods.domain.TargetsInput
import com.myfamilypal.feature.foods.domain.TargetsOrigin
import com.myfamilypal.feature.foods.domain.WeightGoal
import java.time.LocalDate
import java.util.Locale
import javax.inject.Inject
import javax.inject.Singleton
import kotlin.math.roundToInt
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonObjectBuilder
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

/**
 * HTTP adapter of [FoodsGateway] over `:core:networking`: servico-alimentacao (slug nutrition); the family and the role
 * come from the identity service (QRY-GetMyContext), as the account module reads them.
 */
@Singleton
class HttpFoodsGateway @Inject constructor(private val api: ApiClient, private val versions: ReadYourWrites) : FoodsGateway {
    private val nutrition = NutritionApi(api, versions)


    override suspend fun getContext(): MfpResult<FoodsContext?> {
        val me = when (val r = api.myContext(versions)) {
            is MfpResult.Success -> r.value
            is MfpResult.Failure -> return if (r.error is MfpError.NotFound) MfpResult.Success(null) else r
        }
        val family = me.family ?: return MfpResult.Success(null)
        val dependent = family.kind == "dependent"
        // The own screens work without the list; opening another member's needs it, so its failure goes along (DIV-2123).
        val page = versions.read(family.familyId) { minVersion ->
            api.query<ListFamilyMembersResponse>(FamilyContracts.listFamilyMembersPath, mapOf("familyId" to family.familyId, "limit" to "100").withMinVersion(minVersion))
        }
        val members = (page as? MfpResult.Success)?.value?.items.orEmpty()
        val active = members.filter { it.status == "active" && (!dependent || it.memberId == family.memberId) }
        return MfpResult.Success(
            FoodsContext(
                familyId = family.familyId,
                memberId = family.memberId,
                canEdit = !dependent && family.role != null,
                memberNames = members.associate { it.memberId to it.displayName },
                members = active.map { FamilyMember(it.memberId, it.displayName, it.kind == "dependent") },
                membersError = (page as? MfpResult.Failure)?.error,
            ),
        )
    }

    override suspend fun searchFoods(familyId: String, text: String?, category: String?, cursor: String?): MfpResult<FoodPage> {
        val params = buildMap {
            put("familyId", familyId)
            if (!text.isNullOrEmpty()) put("text", text)
            if (!category.isNullOrEmpty()) put("category", category)
            if (!cursor.isNullOrEmpty()) put("cursor", cursor)
            put("locale", appLocale())
        }
        return nutrition.query<FoodPageDto>(N.searchFoods, params).map { page -> FoodPage(page.items.map { it.toDomain() }, page.nextCursor) }
    }

    override suspend fun getFood(familyId: String, foodId: String) =
        nutrition.query<FoodDetailDto>(N.getFood, mapOf("familyId" to familyId, "foodId" to foodId, "locale" to appLocale())).map { it.toDomain() }

    override suspend fun lookupFoodByBarcode(familyId: String, barcode: String) =
        nutrition.query<BarcodeLookupDto>(N.lookupFoodByBarcode, mapOf("familyId" to familyId, "barcode" to barcode)).map { BarcodeLookup(it.foodId, it.canCreate) }

    override suspend fun createFood(familyId: String, input: FoodInput): MfpResult<String> {
        val body = CreateFoodBody(
            familyId = familyId,
            name = input.name,
            state = if (input.liquid) "liquid" else "solid",
            basis = if (input.servingAmount != null) FoodBasisDto("perServing", input.servingAmount) else FoodBasisDto("per100"),
            values = input.values.dto(),
            brand = input.brand,
            barcode = input.barcode,
            category = input.category,
            nutrients = input.nutrients.ifEmpty { null },
            measures = input.measures.map { it.dto() }.ifEmpty { null },
            allergens = input.allergens.ifEmpty { null },
            notForDiets = input.notForDiets.ifEmpty { null },
        )
        return nutrition.command<CreateFoodBody, CommandResult<FoodIdResult>>(N.createFood, body).map { it.result.foodId }
    }

    override suspend fun createCompositeFood(familyId: String, input: CompositeFoodInput): MfpResult<String> {
        val body = CreateCompositeFoodBody(familyId, input.name, input.servingName, input.ingredients.map { it.body() }, input.category, input.menuMeals.map { it.wire }.ifEmpty { null }, appLocale(), input.servings)
        return nutrition.command<CreateCompositeFoodBody, CommandResult<FoodIdResult>>(N.createCompositeFood, body).map { it.result.foodId }
    }

    override suspend fun updateCompositeFood(familyId: String, foodId: String, input: CompositeFoodInput): MfpResult<Unit> {
        val body = UpdateCompositeFoodBody(familyId, foodId, input.name, input.servingName, input.ingredients.map { it.body() }, input.category, appLocale(), input.servings)
        return nutrition.command<UpdateCompositeFoodBody, CommandAck>(N.updateCompositeFood, body).map { }
    }

    override suspend fun addFoodToFamilyCatalog(familyId: String, baseFoodId: String, defaultMeasure: NewMeasure?) =
        nutrition.command<AddFoodToFamilyCatalogBody, CommandResult<FoodIdResult>>(N.addFoodToFamilyCatalog, AddFoodToFamilyCatalogBody(familyId, baseFoodId, defaultMeasure?.dto(), appLocale())).map { it.result.foodId }

    override suspend fun updateFood(familyId: String, foodId: String, changes: FoodChanges) =
        nutrition.command<UpdateFoodBody, CommandAck>(N.updateFood, UpdateFoodBody(familyId, foodId, changes.name, changes.category, changes.values?.dto(), changes.nutrients)).map { }

    override suspend fun deleteFood(familyId: String, foodId: String) = nutrition.command<FoodRefBody, CommandAck>(N.deleteFood, FoodRefBody(familyId, foodId)).map { }

    override suspend fun addFoodMeasure(familyId: String, foodId: String, measure: NewMeasure) =
        nutrition.command<AddFoodMeasureBody, CommandAck>(N.addFoodMeasure, AddFoodMeasureBody(familyId, foodId, measure.dto())).map { }

    override suspend fun setFoodAllergens(familyId: String, foodId: String, allergens: List<String>, notForDiets: List<String>) =
        nutrition.command<SetFoodAllergensBody, CommandAck>(N.setFoodAllergens, SetFoodAllergensBody(familyId, foodId, allergens, notForDiets)).map { }
    override suspend fun setFoodMenuMeals(familyId: String, foodId: String, meals: List<Meal>) =
        nutrition.command<SetFoodMenuMealsBody, CommandAck>(N.setFoodMenuMeals, SetFoodMenuMealsBody(familyId, foodId, meals.map { it.wire })).map { }

    override suspend fun getFoodDiary(familyId: String, memberId: String, date: LocalDate) =
        nutrition.query<FoodDiaryDto>(N.getFoodDiary, mapOf("familyId" to familyId, "memberId" to memberId, "date" to date.toString())).map { it.toDomain() }

    override suspend fun listRecentAndFavoriteItems(familyId: String, memberId: String) =
        nutrition.query<RecentAndFavoritesDto>(N.listRecentAndFavoriteItems, mapOf("familyId" to familyId, "memberId" to memberId, "locale" to appLocale())).map { r ->
            RecentAndFavorites(r.recent.map { it.toDomain() }, r.favorites.map { it.toDomain() })
        }

    override suspend fun logFood(familyId: String, memberId: String, date: LocalDate, meal: Meal, items: List<LogItem>): MfpResult<LogResult> {
        val body = LogFoodBody(familyId, memberId, date.toString(), meal.wire, items.map { it.dto() }, appLocale())
        return nutrition.command<LogFoodBody, CommandResult<EntryIdsResult>>(N.logFood, body).map { LogResult(it.result.entryIds, it.result.warnings) }
    }

    override suspend fun updateDiaryEntry(familyId: String, entryId: String, meal: Meal?, measureId: String?, quantity: Double?, ingredientAmounts: List<IngredientAmount>, quick: QuickChanges?) =
        nutrition.command<UpdateDiaryEntryBody, CommandAck>(
            N.updateDiaryEntry,
            UpdateDiaryEntryBody(
                familyId, entryId, meal?.wire, measureId, quantity, ingredientAmounts.dto(),
                quickName = quick?.name?.let { if (it.isEmpty()) JsonNull else JsonPrimitive(it) },
                quick = quick?.takeIf { it.hasValues }?.let { QuickChangesDto(it.kcal, it.proteinG, it.carbsG, it.fatG) },
            ),
        ).map { }

    override suspend fun deleteDiaryEntry(familyId: String, entryId: String) =
        nutrition.command<DiaryEntryRefBody, CommandAck>(N.deleteDiaryEntry, DiaryEntryRefBody(familyId, entryId)).map { }

    override suspend fun logPlannedMeal(familyId: String, memberId: String, date: LocalDate, meal: Meal, servings: Double?, replacement: LogItem?, ingredientAmounts: List<IngredientAmount>): MfpResult<LogResult> {
        val body = LogPlannedMealBody(familyId, memberId, date.toString(), meal.wire, servings, replacement?.dto(), ingredientAmounts.dto(), appLocale())
        return nutrition.command<LogPlannedMealBody, CommandResult<EntryIdsResult>>(N.logPlannedMeal, body).map { LogResult(it.result.entryIds) }
    }

    override suspend fun logPlannedItems(familyId: String, memberId: String, date: LocalDate, meal: Meal, items: List<PlannedItemLog>): MfpResult<LogResult> {
        val eaten = items.map { PlannedItemLogDto(it.itemId, it.quantity, it.replacement?.dto(), it.ingredientAmounts.dto()) }
        val body = LogPlannedMealBody(familyId, memberId, date.toString(), meal.wire, locale = appLocale(), items = eaten)
        return nutrition.command<LogPlannedMealBody, CommandResult<EntryIdsResult>>(N.logPlannedMeal, body).map { LogResult(it.result.entryIds) }
    }

    override suspend fun copyDiaryMeal(familyId: String, memberId: String, fromDate: LocalDate, fromMeal: Meal, toDate: LocalDate, toMeal: Meal) =
        nutrition.command<CopyDiaryMealBody, CommandResult<EntryIdsResult>>(N.copyDiaryMeal, CopyDiaryMealBody(familyId, memberId, fromDate.toString(), fromMeal.wire, toDate.toString(), toMeal.wire)).map { LogResult(it.result.entryIds) }

    override suspend fun searchRecipes(familyId: String, text: String) =
        nutrition.query<RecipePageDto>(N.searchRecipes, mapOf("familyId" to familyId, "text" to text)).map { page -> page.items.map { it.toDomain() } }

    override suspend fun getRecipe(familyId: String, recipeId: String) =
        nutrition.query<RecipeItemDto>(N.getRecipe, mapOf("familyId" to familyId, "recipeId" to recipeId)).map { it.toDomain() }

    override suspend fun setFavoriteItem(familyId: String, memberId: String, itemKind: ItemKind, itemId: String, favorite: Boolean) =
        nutrition.command<SetFavoriteItemBody, CommandAck>(N.setFavoriteItem, SetFavoriteItemBody(familyId, memberId, itemKind.wire, itemId, favorite)).map { }

    override suspend fun getMemberMacroTargets(familyId: String, memberId: String, includeHistory: Boolean): MfpResult<MemberTargets> {
        val params = buildMap { put("familyId", familyId); put("memberId", memberId); if (includeHistory) put("includeHistory", "true"); put("locale", appLocale()) }
        return nutrition.query<MemberTargetsDto>(N.getMemberMacroTargets, params).map { r ->
            MemberTargets(
                r.targets?.toDomain(),
                r.staleSuggestion,
                r.history.orEmpty().map { TargetsHistoryItem(it.targets.toDomain(), it.changedBy, it.changedAt) },
                r.dailyFoods?.let { daily -> DailyFoods(daily.totals.toDomain(), daily.items.map { it.toDomain() }) },
                r.suggestionWeightKg,
                r.currentWeightKg,
                r.weightGoalTargetKg,
            )
        }
    }

    override suspend fun setMemberMacroTargets(familyId: String, memberId: String, targets: TargetsInput): MfpResult<Unit> {
        val dto = TargetsDto(targets.kcal, targets.proteinG, targets.carbsG, targets.fatG, if (targets.percentMode) "percent" else "grams", targets.percent?.let { PercentDto(it.carbs, it.protein, it.fat) }, targets.origin?.wire)
        return nutrition.command<SetMemberMacroTargetsBody, CommandAck>(N.setMemberMacroTargets, SetMemberMacroTargetsBody(familyId, memberId, dto.toWire())).map { }
    }

    override suspend fun deleteMemberMacroTargets(familyId: String, memberId: String) =
        nutrition.command<MemberRefNutritionBody, CommandAck>(N.deleteMemberMacroTargets, MemberRefNutritionBody(familyId, memberId)).map { }

    override suspend fun calculateSuggestedMacroTargets(familyId: String, memberId: String, params: SuggestionParams?): MfpResult<Suggestion> {
        val query = buildMap {
            put("familyId", familyId)
            put("memberId", memberId)
            if (params == null) return@buildMap
            put("goal", params.goal.wire)
            put("activityLevel", params.activityLevel.replace('-', '_'))
            params.pacePercentPerWeek?.let { put("pacePercentPerWeek", it.toString()) }
            params.restingKcal?.let { put("restingKcal", it.toString()) }
            params.weightKg?.let { put("weightKg", it.toString()) }
            params.targetWeightKg?.let { put("targetWeightKg", it.toString()) }
            params.heightCm?.let { put("heightCm", it.toString()) }
            params.sex?.let { put("sex", it.wire) }
            params.birthDate?.let { put("birthDate", it.toString()) }
        }
        return nutrition.query<SuggestionDto>(N.calculateSuggestedMacroTargets, query).map { it.toDomain() }
    }

    override suspend fun getActiveWeightGoalTitle(familyId: String, memberId: String): MfpResult<String?> =
        api.query<HealthGoalsDto>(ApiPaths.query(ServiceSlug.Health, 1, "ListGoals"), mapOf("familyId" to familyId, "memberId" to memberId, "status" to "active"))
            .map { goals -> goals.items.firstOrNull { it.type == "body_weight" }?.title }

    // The profile and the weight go first: the target keeps the weight in force when it is saved (RN-ALI-MACRO-016).
    override suspend fun writeSuggestionHealth(familyId: String, memberId: String, writes: SuggestionHealthWrites, today: LocalDate): MfpResult<Unit> {
        val profile = writes.profile
        if (!profile.isEmpty) {
            val sent = health("UpdateHealthProfile", familyId, memberId) {
                profile.heightCm?.let { put("heightCm", it) }
                profile.sex?.let { put("sex", it.wire) }
                profile.birthDate?.let { put("birthDate", it.toString()) }
                profile.activityLevel?.let { put("activityLevel", it) }
                profile.restingKcal?.let { put("restingEnergyKcal", it) }
            }
            if (sent is MfpResult.Failure) return sent
        }
        val goal = writes.weightGoal
        return when {
            goal != null -> health("CreateGoal", familyId, memberId) {
                put("type", "body_weight")
                put("measureId", "body-weight")
                put("unit", "kg")
                put("title", goal.title)
                put("initialValue", goal.initialKg)
                put("targetValue", goal.targetKg)
            }
            writes.weightKg != null -> health("RecordProgress", familyId, memberId) {
                put("measureId", "body-weight")
                put("unit", "kg")
                put("value", writes.weightKg)
                put("date", today.toString())
            }
            else -> MfpResult.Success(Unit)
        }
    }

    private suspend fun health(name: String, familyId: String, memberId: String, fields: JsonObjectBuilder.() -> Unit): MfpResult<Unit> {
        val body = buildJsonObject { put("familyId", familyId); put("memberId", memberId); fields() }
        return api.command<JsonObject, CommandAck>(ApiPaths.command(ServiceSlug.Health, 1, name), body).map { }
    }

    override suspend fun setDailyFood(familyId: String, memberId: String, foodId: String, amount: DailyAmount?) =
        nutrition.command<SetDailyFoodBody, CommandAck>(N.setDailyFood, SetDailyFoodBody(familyId, memberId, foodId, amount?.let { dailyFoodAmount(it.measureId, it.quantity) } ?: JsonNull)).map { }

    override suspend fun getDietaryRestrictions(familyId: String, memberId: String) =
        nutrition.query<DietaryRestrictionsDto>(N.getDietaryRestrictions, mapOf("familyId" to familyId, "memberId" to memberId)).map { DietaryRestrictions(it.diet, it.restrictions, it.excludedAllergens) }

    override suspend fun setDietaryRestrictions(familyId: String, memberId: String, diet: String?, restrictions: List<String>) =
        nutrition.command<SetDietaryRestrictionsBody, CommandAck>(N.setDietaryRestrictions, SetDietaryRestrictionsBody(familyId, memberId, diet, restrictions)).map { }
}

private fun MacrosDto.toDomain() = Macros(kcal, proteinG, carbsG, fatG)
private fun DailyFoodDto.toDomain() = DailyFood(foodId, name, composite, measureId, measureName, quantity, baseAmount, baseUnit == "mL", values.toDomain())
private fun Macros.dto() = MacrosDto(kcal, proteinG, carbsG, fatG)
private fun NewMeasure.dto() = NewMeasureDto(kind, baseAmount, name, measureId)

private fun FoodIngredient.body() = CompositeIngredientBody(foodId, measureId, quantity)

private fun FoodSummaryDto.toDomain() = FoodSummary(
    foodId = foodId,
    source = if (source == "family") FoodSource.Family else FoodSource.Base,
    name = name,
    brand = brand,
    verified = verified,
    defaultMeasure = defaultMeasure,
    defaultQuantity = defaultQuantity,
    perDefault = perDefault.toDomain(),
    baseAmount = baseAmount ?: 100.0,
    liquid = baseUnit == "mL",
    nutrients = nutrients.orEmpty(),
)

private const val OPEN_FOOD_FACTS = "open-food-facts"

private fun FoodDetailDto.toDomain() = FoodDetail(
    foodId = foodId,
    source = if (source == "family") FoodSource.Family else FoodSource.Base,
    name = name,
    brand = brand,
    liquid = state == "liquid",
    category = category,
    per100 = per100.toDomain(),
    nutrientsPer100 = nutrientsPer100.orEmpty(),
    measures = measures.map { Measure(it.measureId, it.kind, it.name, it.baseAmount) },
    defaultMeasureId = defaultMeasureId,
    split = Split(split.carbs, split.protein, split.fat),
    allergens = allergens.orEmpty(),
    notForDiets = notForDiets.orEmpty(),
    verified = verified,
    branded = dataSource == OPEN_FOOD_FACTS,
    barcode = barcode,
    createdBy = createdBy,
    createdAt = createdAt,
    menuMeals = menuMeals.mapNotNull { Meal.of(it) },
    composition = composition?.let { c ->
        Composition(c.servingName, c.servingAmount, c.ingredients.map { FoodIngredient(it.foodId, it.measureId, it.name, it.measureName, it.quantity, it.values.toDomain(), it.baseAmount, it.baseUnit == "mL") }, c.servings)
    },
    inFamily = inFamily,
)

/** Absent when nothing changed: the service then follows the recipe or the menu. */
private fun List<IngredientAmount>.dto() = ifEmpty { null }?.map { DishAmountDto(it.foodId, it.amount) }

private fun DishIngredientDto.toDomain() =
    DishIngredient(foodId, name, unit == "mL", measure?.let { IngredientMeasure(it.measureId, it.measureName, it.baseAmount) }, flexible, recipeAmount, amount, recipeValues.toDomain())

private fun LogItem.dto() = when (this) {
    is LogItem.Food -> LogItemDto("food", foodId = foodId, measureId = measureId, quantity = quantity, ingredientAmounts = ingredientAmounts.dto())
    is LogItem.Recipe -> LogItemDto("recipe", recipeId = recipeId, quantity = quantity, ingredientAmounts = ingredientAmounts.dto())
    is LogItem.Quick -> LogItemDto("quick", quickName = name, quick = values.dto())
}

private fun TargetsDto.toDomain() = Targets(
    kcal = kcal,
    proteinG = proteinG,
    carbsG = carbsG,
    fatG = fatG,
    percentMode = mode == "percent",
    percent = percent?.let { PercentSplit(it.carbs, it.protein, it.fat) },
    origin = TargetsOrigin.entries.firstOrNull { it.wire == origin },
)

private fun SuggestionDto.toDomain() = Suggestion(
    prefill = SuggestionPrefill(
        goal = WeightGoal.entries.firstOrNull { it.wire == prefill.goal },
        currentWeightKg = prefill.currentWeightKg,
        targetWeightKg = prefill.targetWeightKg,
        hasWeightGoal = prefill.hasWeightGoal,
        activityLevel = prefill.activityLevel?.replace('_', '-'),
        restingKcal = prefill.restingKcal,
    ),
    suggested = suggested?.toDomain(),
    explanation = explanation?.let {
        SuggestionExplanation(it.bmrKcal, it.factor, it.adjustmentKcal, it.floorApplied, it.maintenanceKcal ?: ((it.bmrKcal * it.factor / 10).roundToInt() * 10))
    },
    missingProfile = missingProfile.mapNotNull { field -> ProfileField.entries.firstOrNull { it.wire == field } },
    problem = SuggestionProblem.entries.firstOrNull { it.wire == problem },
)

/** The member's goals in the health area, only what the suggestion shows of them. */
@Serializable private data class HealthGoalsDto(val items: List<HealthGoalDto> = emptyList())
@Serializable private data class HealthGoalDto(val type: String = "", val title: String = "")

private fun DiaryEntryDto.toDomain() = DiaryEntry(
    entryId = entryId,
    meal = Meal.of(meal) ?: Meal.Breakfast,
    kind = when (kind) { "recipe" -> EntryKind.Recipe; "quick" -> EntryKind.Quick; "planned" -> EntryKind.Planned; else -> EntryKind.Food },
    name = name,
    values = values.toDomain(),
    recordedBy = recordedBy,
    recordedAt = recordedAt,
    sourceId = sourceId,
    quantity = quantity,
    measureName = measureName,
    measureId = measureId,
    nutrients = nutrients.orEmpty(),
    warnings = warnings.orEmpty(),
    baseAmount = baseAmount,
    liquid = baseUnit == "mL",
    fromMenu = fromMenu || kind == "planned",
    ingredients = ingredients?.map { it.toDomain() },
)

private fun PlannedMealDto.toDomain(): PlannedMeal? {
    val serving = serving?.takeIf { itemKind == "food" }?.toDomain()
    return Meal.of(meal)?.let { PlannedMeal(it, recipeId, recipeName, portion, kcal, serving, ingredients?.map { i -> i.toDomain() }, items.orEmpty().map { i -> i.toDomain() }) }
}

private fun PlannedItemDto.toDomain(): PlannedItem {
    val food = itemKind == "food"
    return PlannedItem(itemId, name, food, quantity, kcal, serving?.takeIf { food }?.toDomain(), ingredients?.map { it.toDomain() })
}

private fun FoodServingDto.toDomain() = FoodServing(quantity, measureId, measureName, baseAmount, baseUnit == "mL")

private fun FoodDiaryDto.toDomain() = FoodDiary(
    date = LocalDate.parse(date),
    entries = entries.map { it.toDomain() },
    totals = totals.toDomain(),
    targets = targets?.toDomain(),
    remainingKcal = remainingKcal,
    meals = meals.mapNotNull { m ->
        Meal.of(m.meal)?.let { meal ->
            MealSummary(meal, m.totalKcal, m.range?.let { KcalRange(it.minKcal, it.maxKcal) }, when (m.status) { "below" -> MealStatus.Below; "within" -> MealStatus.Within; "above" -> MealStatus.Above; else -> null })
        }
    },
    nutrients = nutrients.orEmpty(),
    partialNutrients = partialNutrients.orEmpty(),
    estimated = estimated == true,
    plannedMeals = plannedMeals.orEmpty().mapNotNull { it.toDomain() },
)

private fun QuickItemDto.toDomain() = QuickItem(
    itemKind = if (itemKind == "recipe") ItemKind.Recipe else ItemKind.Food,
    itemId = itemId,
    name = name,
    values = values.toDomain(),
    verified = verified == true,
    lastQuantity = lastQuantity,
    lastMeasureId = lastMeasureId,
    measureName = measureName,
    baseAmount = baseAmount,
    liquid = baseUnit == "mL",
    nutrients = nutrients.orEmpty(),
)

private fun RecipeItemDto.toDomain() = RecipeHit(recipeId, name, perServing.toDomain(), servings, allergens.orEmpty(), notForDiets.orEmpty(), ingredients.orEmpty().mapNotNull { it.toDomain() }, meals.orEmpty().mapNotNull(Meal::of))

/** An ingredient without its measure or amount in g or mL (from before they were kept) has nothing to adjust. */
private fun RecipeIngredientDto.toDomain(): FoodIngredient? {
    val amount = baseAmount ?: return null
    return FoodIngredient(foodId, measureId ?: return null, name, measureName ?: return null, quantity, values.toDomain(), amount, baseUnit == "mL", flexible == true)
}

/** Language of the base items' names (ADR-0075 option D): pt-BR unless the app runs in English, as the exercises. */
internal fun appLocale(locale: Locale = Locale.getDefault()): String = if (locale.language == "en") "en-US" else "pt-BR"
