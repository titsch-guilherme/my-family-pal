package com.myfamilypal.feature.menu.adapters.outbound

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.core.contracts.AddShoppingItemsBody
import com.myfamilypal.core.contracts.ApproveWeeklyMenuBody
import com.myfamilypal.core.contracts.CommandAck
import com.myfamilypal.core.contracts.CommandResult
import com.myfamilypal.core.contracts.CoverageDto
import com.myfamilypal.core.contracts.DietaryRestrictionsDto
import com.myfamilypal.core.contracts.DismissMenuSetupGuideBody
import com.myfamilypal.core.contracts.ClearMenuDayBody
import com.myfamilypal.core.contracts.DiscardWeeklyMenuBody
import com.myfamilypal.core.contracts.DismissMenuWarningsBody
import com.myfamilypal.core.contracts.DuplicateMealBody
import com.myfamilypal.core.contracts.DuplicateWeeklyMenuBody
import com.myfamilypal.core.contracts.FamilyContracts
import com.myfamilypal.core.contracts.FlexibleIngredientDto
import com.myfamilypal.core.contracts.FoodDetailDto
import com.myfamilypal.core.contracts.FoodServingDto
import com.myfamilypal.core.contracts.GenerateMenuOptionsDto
import com.myfamilypal.core.contracts.GenerateWeeklyMenuBody
import com.myfamilypal.core.contracts.GenerateWeeklyMenuResult
import com.myfamilypal.core.contracts.IngredientAmountDto
import com.myfamilypal.core.contracts.IngredientMeasureDto
import com.myfamilypal.core.contracts.ItemAmountDto
import com.myfamilypal.core.contracts.ListFamilyMembersResponse
import com.myfamilypal.core.contracts.MacrosDto
import com.myfamilypal.core.contracts.MemberTargetsDto
import com.myfamilypal.core.contracts.MenuAdjustDto
import com.myfamilypal.core.contracts.MenuChoiceDto
import com.myfamilypal.core.contracts.MenuDayTotalDto
import com.myfamilypal.core.contracts.MenuIngredientDto
import com.myfamilypal.core.contracts.MenuItemDto
import com.myfamilypal.core.contracts.MenuMealDto
import com.myfamilypal.core.contracts.MenuPlanDto
import com.myfamilypal.core.contracts.MenuSetupGuideDto
import com.myfamilypal.core.contracts.MenuSlotDto
import com.myfamilypal.core.contracts.NutritionContracts as N
import com.myfamilypal.core.contracts.PickedItemDto
import com.myfamilypal.core.contracts.PreviewMealDto
import com.myfamilypal.core.contracts.PreviewMenuDayBody
import com.myfamilypal.core.contracts.PreviewMenuDayDto
import com.myfamilypal.core.contracts.RecipeDetailDto
import com.myfamilypal.core.contracts.RecipePageDto
import com.myfamilypal.core.contracts.RemoveShoppingItemBody
import com.myfamilypal.core.contracts.RestoreShoppingItemsBody
import com.myfamilypal.core.contracts.ServingChangeDto
import com.myfamilypal.core.contracts.SetShoppingItemsCheckedBody
import com.myfamilypal.core.contracts.ShoppingItemIdsResult
import com.myfamilypal.core.contracts.ShoppingListBody
import com.myfamilypal.core.contracts.ShoppingListDto
import com.myfamilypal.core.contracts.UpdateMenuMealBody
import com.myfamilypal.core.contracts.WeeklyMenuDto
import com.myfamilypal.core.contracts.WeeklyMenuResponse
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.NutritionApi
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.networking.ReadYourWrites.Companion.withMinVersion
import com.myfamilypal.core.networking.myContext
import com.myfamilypal.feature.menu.domain.AdjustedMeal
import com.myfamilypal.feature.menu.domain.Coverage
import com.myfamilypal.feature.menu.domain.DayPreview
import com.myfamilypal.feature.menu.domain.DayTotal
import com.myfamilypal.feature.menu.domain.Dish
import com.myfamilypal.feature.menu.domain.FlexibleAmount
import com.myfamilypal.feature.menu.domain.FlexibleIngredient
import com.myfamilypal.feature.menu.domain.FoodServing
import com.myfamilypal.feature.menu.domain.HandChanges
import com.myfamilypal.feature.menu.domain.IngredientMeasure
import com.myfamilypal.feature.menu.domain.ItemAmount
import com.myfamilypal.feature.menu.domain.MacroTargets
import com.myfamilypal.feature.menu.domain.Macros
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MealAdjust
import com.myfamilypal.feature.menu.domain.MealChange
import com.myfamilypal.feature.menu.domain.Member
import com.myfamilypal.feature.menu.domain.MemberRestrictions
import com.myfamilypal.feature.menu.domain.MenuChoice
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.MenuGuide
import com.myfamilypal.feature.menu.domain.MenuGuideStep
import com.myfamilypal.feature.menu.domain.MenuIngredient
import com.myfamilypal.feature.menu.domain.MenuItem
import com.myfamilypal.feature.menu.domain.MenuMeal
import com.myfamilypal.feature.menu.domain.MenuServing
import com.myfamilypal.feature.menu.domain.MenuStatus
import com.myfamilypal.feature.menu.domain.PickedItem
import com.myfamilypal.feature.menu.domain.PreviewDay
import com.myfamilypal.feature.menu.domain.RecipeInfo
import com.myfamilypal.feature.menu.domain.RecipeOption
import com.myfamilypal.feature.menu.domain.ShoppingChange
import com.myfamilypal.feature.menu.domain.ShoppingList
import com.myfamilypal.feature.menu.domain.Slot
import com.myfamilypal.feature.menu.domain.Suggestion
import com.myfamilypal.feature.menu.domain.Unavailable
import com.myfamilypal.feature.menu.domain.WeeklyMenu
import java.time.LocalDate
import java.util.Locale
import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

/**
 * HTTP adapter of [MenuGateway] over `:core:networking`: servico-alimentacao (slug nutrition); the family, the role
 * and the members come from the identity service (QRY-GetMyContext, QRY-ListFamilyMembers), as the web's
 * `http-menu-gateway.ts`.
 */
@Singleton
class HttpMenuGateway @Inject constructor(private val api: ApiClient, private val versions: ReadYourWrites) : MenuGateway {
    private val nutrition = NutritionApi(api, versions)

    override suspend fun getContext(): MfpResult<MenuContext?> {
        val me = when (val r = api.myContext(versions)) {
            is MfpResult.Success -> r.value
            is MfpResult.Failure -> return if (r.error is MfpError.NotFound) MfpResult.Success(null) else r
        }
        val family = me.family ?: return MfpResult.Success(null)
        // Names decorate the servings and the coverage; the menu works without them.
        val page = versions.read(family.familyId) { minVersion ->
            api.query<ListFamilyMembersResponse>(FamilyContracts.listFamilyMembersPath, mapOf("familyId" to family.familyId, "limit" to "100").withMinVersion(minVersion))
        }
        val members = (page as? MfpResult.Success)
            ?.value?.items.orEmpty()
            .filter { it.status == "active" }
            .map { Member(it.memberId, it.displayName, it.kind == "dependent") }
        return MfpResult.Success(MenuContext(family.familyId, family.memberId, family.kind != "dependent" && family.role != null, members))
    }

    override suspend fun getWeeklyMenu(familyId: String, weekStart: LocalDate) =
        nutrition.query<WeeklyMenuResponse>(N.getWeeklyMenu, mapOf("familyId" to familyId, "weekStart" to weekStart.toString())).map { it.menu?.toDomain() }

    override suspend fun generateMenu(familyId: String, weekStart: LocalDate, replaceExisting: Boolean, includeLateSnack: Boolean, choices: List<MenuChoice>?) =
        nutrition.command<GenerateWeeklyMenuBody, CommandResult<GenerateWeeklyMenuResult>>(
            N.generateWeeklyMenu,
            GenerateWeeklyMenuBody(familyId, weekStart.toString(), replaceExisting, GenerateMenuOptionsDto(includeLateSnack), appLocale(), choices?.let { MenuPlanDto(it.wire(), missing = "empty") }),
        ).map { it.result.warnings }

    override suspend fun updateMeal(familyId: String, menuId: String, change: MealChange): MfpResult<Unit> {
        val body = UpdateMenuMealBody(
            familyId, menuId, change.slot.date.toString(), change.slot.meal.wire, change.recipeId,
            change.byHand.servingsDto(),
            change.byHand.amountsDto(),
            change.recalculate.ifEmpty { null },
            // Names a marked food of the base catalog in the app's language (DEC-1565).
            appLocale().takeIf { change.recipeId != null || change.items.isNotEmpty() },
            change.items.dto(),
            change.byHand.itemsDto(),
        )
        return nutrition.command<UpdateMenuMealBody, CommandAck>(N.updateMenuMeal, body).map { }
    }

    /** It reads the write table, so it needs no version of what this run wrote. */
    private suspend fun preview(body: PreviewMenuDayBody) = api.keylessCommand<PreviewMenuDayBody, PreviewMenuDayDto>(N.previewMenuDay, body)

    override suspend fun previewMeal(familyId: String, date: LocalDate, adjust: MealAdjust): MfpResult<AdjustedMeal> {
        val change = MenuAdjustDto(adjust.meal.wire, adjust.recipeId, adjust.recalculate.ifEmpty { null }, adjust.items.dto(), adjust.byHand.servingsDto(), adjust.byHand.itemsDto(), adjust.byHand.amountsDto())
        return when (val r = preview(PreviewMenuDayBody(familyId, date.toString(), emptyList(), adjust = change, locale = appLocale()))) {
            is MfpResult.Success -> r.value.adjusted?.let { a -> a.meal.toDomain()?.let { MfpResult.Success(AdjustedMeal(it, a.dayTotals.map { t -> t.toDomain() })) } } ?: MfpResult.Failure(MfpError.Unknown())
            is MfpResult.Failure -> r
        }
    }

    override suspend fun previewDay(familyId: String, input: PreviewDay): MfpResult<DayPreview> {
        val body = PreviewMenuDayBody(
            familyId, input.date.toString(), input.choices.wire(), input.includeLateSnack, input.suggestFor?.wire,
            complete = input.complete.takeIf { it }, locale = appLocale(),
        )
        return preview(body).map { r ->
            DayPreview(
                input.date,
                r.meals.mapNotNull { it.toDomain(input.date) },
                r.coverage.map { it.toDomain() },
                r.suggestions.map { Suggestion(it.recipeId, it.name, it.perServing.toDomain()) },
                r.completed.orEmpty().mapNotNull { c -> Meal.of(c.meal)?.let { MenuChoice(LocalDate.parse(c.date), it, c.recipeId, c.items.orEmpty().map { i -> i.toDomain() }) } },
                r.unavailable.mapNotNull { u -> Meal.of(u.meal)?.let { Unavailable(Slot(LocalDate.parse(u.date), it), u.itemIds) } },
            )
        }
    }

    override suspend fun listDishes(familyId: String, date: LocalDate) =
        preview(PreviewMenuDayBody(familyId, date.toString(), emptyList(), listDishes = true, locale = appLocale())).map { r ->
            r.dishes.orEmpty().map { Dish(it.recipeId, it.itemKind == "food", it.name, meals(it.meals), it.perServing.toDomain(), it.warnings) }
        }

    override suspend fun getTargets(familyId: String, memberId: String) =
        nutrition.query<MemberTargetsDto>(N.getMemberMacroTargets, mapOf("familyId" to familyId, "memberId" to memberId)).map { r ->
            r.targets?.let { MacroTargets(it.kcal, it.proteinG, it.carbsG, it.fatG) }
        }

    override suspend fun approveMenu(familyId: String, menuId: String) =
        nutrition.command<ApproveWeeklyMenuBody, CommandAck>(N.approveWeeklyMenu, ApproveWeeklyMenuBody(familyId, menuId)).map { }

    override suspend fun dismissWarnings(familyId: String, menuId: String, warnings: List<String>) =
        nutrition.command<DismissMenuWarningsBody, CommandAck>(N.dismissMenuWarnings, DismissMenuWarningsBody(familyId, menuId, warnings)).map { }

    override suspend fun clearDay(familyId: String, menuId: String, date: LocalDate) =
        nutrition.command<ClearMenuDayBody, CommandAck>(N.clearMenuDay, ClearMenuDayBody(familyId, menuId, date.toString())).map { }

    override suspend fun discardMenu(familyId: String, menuId: String) =
        nutrition.command<DiscardWeeklyMenuBody, CommandAck>(N.discardWeeklyMenu, DiscardWeeklyMenuBody(familyId, menuId)).map { }

    override suspend fun duplicateMeal(familyId: String, menuId: String, from: Slot, to: List<Slot>) =
        nutrition.command<DuplicateMealBody, CommandAck>(N.duplicateMeal, DuplicateMealBody(familyId, menuId, from.dto(), to.map { it.dto() })).map { }

    override suspend fun duplicateWeek(familyId: String, sourceWeekStart: LocalDate, targetWeekStart: LocalDate, replaceExisting: Boolean) =
        nutrition.command<DuplicateWeeklyMenuBody, CommandAck>(
            N.duplicateWeeklyMenu,
            DuplicateWeeklyMenuBody(familyId, sourceWeekStart.toString(), targetWeekStart.toString(), replaceExisting),
        ).map { }

    override suspend fun listRecipes(familyId: String): MfpResult<List<RecipeOption>> {
        val out = mutableListOf<RecipeOption>()
        var cursor: String? = null
        do {
            val params = buildMap { put("familyId", familyId); cursor?.let { put("cursor", it) } }
            val page = when (val r = nutrition.query<RecipePageDto>(N.searchRecipes, params)) {
                is MfpResult.Success -> r.value
                is MfpResult.Failure -> return r
            }
            out += page.items.map { RecipeOption(it.recipeId, it.name, meals(it.meals), it.perServing.kcal) }
            cursor = page.nextCursor
        } while (cursor != null && out.size < 500)
        return MfpResult.Success(out)
    }

    override suspend fun getRecipe(familyId: String, recipeId: String) =
        nutrition.query<RecipeDetailDto>(N.getRecipe, mapOf("familyId" to familyId, "recipeId" to recipeId)).map { r ->
            val sources = mutableMapOf<String, MutableList<String>>()
            r.ingredients.forEach { i -> i.allergens.orEmpty().forEach { a -> sources.getOrPut(a) { mutableListOf() } += i.name } }
            RecipeInfo(r.recipeId, r.name, meals(r.meals), r.allergens.orEmpty(), r.notForDiets.orEmpty(), sources)
        }

    override suspend fun getFood(familyId: String, foodId: String) =
        nutrition.query<FoodDetailDto>(N.getFood, mapOf("familyId" to familyId, "foodId" to foodId)).map { f ->
            RecipeInfo(f.foodId, f.name, meals(f.menuMeals), f.allergens.orEmpty(), f.notForDiets.orEmpty())
        }

    override suspend fun getRestrictions(familyId: String, memberId: String) =
        nutrition.query<DietaryRestrictionsDto>(N.getDietaryRestrictions, mapOf("familyId" to familyId, "memberId" to memberId)).map<DietaryRestrictionsDto, MemberRestrictions?> {
            MemberRestrictions(memberId, it.diet, it.restrictions, it.excludedAllergens)
        }

    override suspend fun getSetupGuide(familyId: String) =
        nutrition.query<MenuSetupGuideDto>(N.getMenuSetupGuide, mapOf("familyId" to familyId)).map { g ->
            MenuGuide(g.visible, g.steps.mapNotNull { s -> MenuGuideStep.Kind.of(s.step)?.let { MenuGuideStep(it, s.done, s.count, s.required, s.memberId) } })
        }

    override suspend fun dismissSetupGuide(familyId: String) =
        nutrition.command<DismissMenuSetupGuideBody, CommandAck>(N.dismissMenuSetupGuide, DismissMenuSetupGuideBody(familyId)).map { }

    /** Waits for what this run wrote: an item just checked never comes back unchecked, and "Ver lista" already shows the
     * menu approved a moment before (ADR-0078; `GetShoppingList` in `codigo/contratos/nutrition/read-scopes.json`). */
    override suspend fun getShoppingList(familyId: String): MfpResult<ShoppingList> =
        nutrition.query<ShoppingListDto>(N.getShoppingList, mapOf("familyId" to familyId)).map { it.toDomain() }

    override suspend fun prepareShoppingList(familyId: String) =
        nutrition.command<ShoppingListBody, CommandAck>(N.prepareShoppingList, ShoppingListBody(familyId)).map { }

    override suspend fun addShoppingItems(familyId: String, texts: List<String>) =
        nutrition.command<AddShoppingItemsBody, CommandResult<ShoppingItemIdsResult>>(N.addShoppingItems, AddShoppingItemsBody(familyId, texts)).itemIds()

    override suspend fun updateShoppingItem(familyId: String, itemId: String, change: ShoppingChange): MfpResult<Unit> {
        val body = buildJsonObject {
            put("familyId", familyId)
            put("itemId", itemId)
            when (change) {
                is ShoppingChange.Text -> put("text", change.text)
                is ShoppingChange.Place -> put("beforeItemId", change.beforeItemId?.let(::JsonPrimitive) ?: JsonNull)
            }
        }
        return nutrition.command<JsonObject, CommandAck>(N.updateShoppingItem, body).map { }
    }

    override suspend fun setShoppingItemsChecked(familyId: String, itemIds: List<String>, checked: Boolean) =
        nutrition.command<SetShoppingItemsCheckedBody, CommandAck>(N.setShoppingItemsChecked, SetShoppingItemsCheckedBody(familyId, itemIds, checked)).map { }

    override suspend fun removeShoppingItem(familyId: String, itemId: String) =
        nutrition.command<RemoveShoppingItemBody, CommandAck>(N.removeShoppingItem, RemoveShoppingItemBody(familyId, itemId)).map { }

    override suspend fun clearCheckedShoppingItems(familyId: String) =
        nutrition.command<ShoppingListBody, CommandResult<ShoppingItemIdsResult>>(N.clearCheckedShoppingItems, ShoppingListBody(familyId)).itemIds()

    override suspend fun restoreShoppingItems(familyId: String, itemIds: List<String>) =
        nutrition.command<RestoreShoppingItemsBody, CommandAck>(N.restoreShoppingItems, RestoreShoppingItemsBody(familyId, itemIds)).map { }

    private fun MfpResult<CommandResult<ShoppingItemIdsResult>>.itemIds(): MfpResult<List<String>> =
        map { it.result.itemIds }
}

private fun meals(list: List<String>?) = list.orEmpty().mapNotNull { Meal.of(it) }
private fun List<MenuChoice>.wire() = map { MenuChoiceDto(it.date.toString(), it.meal.wire, it.recipeId, it.items.dto()).toWire() }
private fun List<PickedItem>.dto() = map { PickedItemDto(if (it.isFood) "food" else "recipe", it.itemId, it.measureId, it.quantity) }.ifEmpty { null }
private fun PickedItemDto.toDomain() = PickedItem(itemKind == "food", itemId, measureId, quantity)
private fun HandChanges.servingsDto() = servings.map { ServingChangeDto(it.memberId, it.servings) }.ifEmpty { null }
private fun HandChanges.itemsDto() = items.map { ItemAmountDto(it.memberId, it.itemId, it.quantity) }.ifEmpty { null }
private fun HandChanges.amountsDto() = amounts.map { IngredientAmountDto(it.memberId, it.foodId, it.amount, it.itemId) }.ifEmpty { null }
private fun Slot.dto() = MenuSlotDto(date.toString(), meal.wire)

private fun WeeklyMenuDto.toDomain() = WeeklyMenu(
    menuId = menuId,
    weekStart = LocalDate.parse(weekStart),
    status = if (status == "approved") MenuStatus.Approved else MenuStatus.Draft,
    includeLateSnack = includeLateSnack == true,
    meals = meals.mapNotNull { it.toDomain() },
    coverage = coverage.map { it.toDomain() },
    warnings = warnings.orEmpty(),
    dayTotals = dayTotals.orEmpty().map { it.toDomain() },
)

private fun MenuMealDto.toDomain(): MenuMeal? = Meal.of(meal)?.let { slot ->
    MenuMeal(
        LocalDate.parse(date), slot, recipeId, recipeName,
        servings.map { MenuServing(it.memberId, it.servings, it.manual == true) },
        perServing.toDomain(),
        serving?.takeIf { itemKind == "food" }?.toDomain(),
        flexibleIngredients.orEmpty().map { it.toDomain() },
        ingredients.orEmpty().map { it.toDomain() },
        items.orEmpty().map { it.toDomain() },
    )
}

private fun MenuItemDto.toDomain() = MenuItem(
    itemKind == "food", itemId, name, quantity, serving?.takeIf { itemKind == "food" }?.toDomain(), perServing.toDomain(),
    members.map { ItemAmount(it.memberId, it.quantity, it.manual) },
    flexibleIngredients.orEmpty().map { it.toDomain() },
    ingredients.orEmpty().map { it.toDomain() },
    warnings,
)

private fun FoodServingDto.toDomain() = FoodServing(quantity, measureId, measureName, baseAmount, baseUnit == "mL")
private fun MenuIngredientDto.toDomain() = MenuIngredient(foodId, name, unit == "mL", measure?.toDomain(), flexible, amountPerServing, values.toDomain())

private fun PreviewMealDto.toDomain(date: LocalDate): MenuMeal? = Meal.of(meal)?.let { slot ->
    MenuMeal(
        date, slot, recipeId, recipeName, servings.map { MenuServing(it.memberId, it.servings) }, perServing.toDomain(),
        serving?.takeIf { itemKind == "food" }?.toDomain(),
        flexibleIngredients.orEmpty().map { it.toDomain() },
        items = items.orEmpty().map { it.toDomain() },
        warnings = warnings,
    )
}

private fun CoverageDto.toDomain() = Coverage(memberId, LocalDate.parse(date), percent.kcal, percent.protein, percent.carbs, percent.fat)

private fun FlexibleIngredientDto.toDomain() =
    FlexibleIngredient(foodId, name, unit == "mL", amountPerServing, members.map { FlexibleAmount(it.memberId, it.amount, it.adjusted, it.manual) }, totalAmount, measure?.toDomain())

private fun MacrosDto.toDomain() = Macros(kcal, proteinG, carbsG, fatG)
private fun IngredientMeasureDto.toDomain() = IngredientMeasure(measureId, measureName, baseAmount)
private fun MenuDayTotalDto.toDomain() = DayTotal(memberId, LocalDate.parse(date), values.toDomain())

/** Language of the base items' names in the menu (DEC-1565): pt-BR unless the app runs in English, as the foods. */
internal fun appLocale(locale: Locale = Locale.getDefault()): String = if (locale.language == "en") "en-US" else "pt-BR"
