package com.myfamilypal.feature.menu.adapters.outbound

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.core.contracts.CommandResult
import com.myfamilypal.core.contracts.AddShoppingItemsBody
import com.myfamilypal.core.contracts.ApproveWeeklyMenuBody
import com.myfamilypal.core.contracts.CommandAck
import com.myfamilypal.core.contracts.DietaryRestrictionsDto
import com.myfamilypal.core.contracts.DismissMenuSetupGuideBody
import com.myfamilypal.core.contracts.MenuSetupGuideDto
import com.myfamilypal.core.contracts.DuplicateMealBody
import com.myfamilypal.core.contracts.DuplicateWeeklyMenuBody
import com.myfamilypal.core.contracts.FamilyContracts
import com.myfamilypal.core.contracts.GenerateMenuOptionsDto
import com.myfamilypal.core.contracts.GenerateWeeklyMenuBody
import com.myfamilypal.core.contracts.GenerateWeeklyMenuResult
import com.myfamilypal.core.contracts.ListFamilyMembersResponse
import com.myfamilypal.core.contracts.MenuSlotDto
import com.myfamilypal.core.contracts.MyContextDto
import com.myfamilypal.core.contracts.NutritionContracts as N
import com.myfamilypal.core.contracts.FoodDetailDto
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
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.networking.ReadYourWrites.Companion.withMinVersion
import com.myfamilypal.feature.menu.domain.Coverage
import com.myfamilypal.feature.menu.domain.FoodServing
import com.myfamilypal.feature.menu.domain.Macros
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.Member
import com.myfamilypal.feature.menu.domain.MemberRestrictions
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.MenuGuide
import com.myfamilypal.feature.menu.domain.MenuGuideStep
import com.myfamilypal.feature.menu.domain.MenuMeal
import com.myfamilypal.feature.menu.domain.MenuServing
import com.myfamilypal.feature.menu.domain.MenuStatus
import com.myfamilypal.feature.menu.domain.RecipeInfo
import com.myfamilypal.feature.menu.domain.RecipeOption
import com.myfamilypal.feature.menu.domain.ServingChange
import com.myfamilypal.feature.menu.domain.ShoppingChange
import com.myfamilypal.feature.menu.domain.ShoppingList
import com.myfamilypal.feature.menu.domain.Slot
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

    override suspend fun getContext(): MfpResult<MenuContext?> {
        val me = when (val r = api.query<MyContextDto>(FamilyContracts.getMyContextPath)) {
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
        api.query<WeeklyMenuResponse>(N.getWeeklyMenu, mapOf("familyId" to familyId, "weekStart" to weekStart.toString())).map { it.menu?.toDomain() }

    override suspend fun generateMenu(familyId: String, weekStart: LocalDate, replaceExisting: Boolean, includeLateSnack: Boolean) =
        api.command<GenerateWeeklyMenuBody, CommandResult<GenerateWeeklyMenuResult>>(
            N.generateWeeklyMenu,
            GenerateWeeklyMenuBody(familyId, weekStart.toString(), replaceExisting, GenerateMenuOptionsDto(includeLateSnack), appLocale()),
        ).also { if (it is MfpResult.Success) versions.record(it.value.versions) }.map { it.result.warnings }

    override suspend fun updateMeal(familyId: String, menuId: String, slot: Slot, recipeId: String?, servings: List<ServingChange>): MfpResult<Unit> {
        val body = UpdateMenuMealBody(familyId, menuId, slot.date.toString(), slot.meal.wire, recipeId, servings.map { ServingChangeDto(it.memberId, it.servings) }.ifEmpty { null })
        return api.command<UpdateMenuMealBody, CommandAck>(N.updateMenuMeal, body).recorded()
    }

    override suspend fun approveMenu(familyId: String, menuId: String) =
        api.command<ApproveWeeklyMenuBody, CommandAck>(N.approveWeeklyMenu, ApproveWeeklyMenuBody(familyId, menuId)).recorded()

    override suspend fun duplicateMeal(familyId: String, menuId: String, from: Slot, to: List<Slot>) =
        api.command<DuplicateMealBody, CommandAck>(N.duplicateMeal, DuplicateMealBody(familyId, menuId, from.dto(), to.map { it.dto() })).recorded()

    override suspend fun duplicateWeek(familyId: String, sourceWeekStart: LocalDate, targetWeekStart: LocalDate, replaceExisting: Boolean) =
        api.command<DuplicateWeeklyMenuBody, CommandAck>(
            N.duplicateWeeklyMenu,
            DuplicateWeeklyMenuBody(familyId, sourceWeekStart.toString(), targetWeekStart.toString(), replaceExisting),
        ).recorded()

    override suspend fun listRecipes(familyId: String): MfpResult<List<RecipeOption>> {
        val out = mutableListOf<RecipeOption>()
        var cursor: String? = null
        do {
            val params = buildMap { put("familyId", familyId); cursor?.let { put("cursor", it) } }
            val page = when (val r = api.query<RecipePageDto>(N.searchRecipes, params)) {
                is MfpResult.Success -> r.value
                is MfpResult.Failure -> return r
            }
            out += page.items.map { RecipeOption(it.recipeId, it.name, meals(it.meals), it.perServing.kcal) }
            cursor = page.nextCursor
        } while (cursor != null && out.size < 500)
        return MfpResult.Success(out)
    }

    override suspend fun getRecipe(familyId: String, recipeId: String) =
        api.query<RecipeDetailDto>(N.getRecipe, mapOf("familyId" to familyId, "recipeId" to recipeId)).map { r ->
            val sources = mutableMapOf<String, MutableList<String>>()
            r.ingredients.forEach { i -> i.allergens.orEmpty().forEach { a -> sources.getOrPut(a) { mutableListOf() } += i.name } }
            RecipeInfo(r.recipeId, r.name, meals(r.meals), r.allergens.orEmpty(), r.notForDiets.orEmpty(), sources)
        }

    override suspend fun getFood(familyId: String, foodId: String) =
        api.query<FoodDetailDto>(N.getFood, mapOf("familyId" to familyId, "foodId" to foodId)).map { f ->
            RecipeInfo(f.foodId, f.name, meals(f.menuMeals), f.allergens.orEmpty(), f.notForDiets.orEmpty())
        }

    override suspend fun getRestrictions(familyId: String, memberId: String) =
        api.query<DietaryRestrictionsDto>(N.getDietaryRestrictions, mapOf("familyId" to familyId, "memberId" to memberId)).map<DietaryRestrictionsDto, MemberRestrictions?> {
            MemberRestrictions(memberId, it.diet, it.restrictions, it.excludedAllergens)
        }

    override suspend fun getSetupGuide(familyId: String) =
        api.query<MenuSetupGuideDto>(N.getMenuSetupGuide, mapOf("familyId" to familyId)).map { g ->
            MenuGuide(g.visible, g.steps.mapNotNull { s -> MenuGuideStep.Kind.of(s.step)?.let { MenuGuideStep(it, s.done, s.count, s.required, s.memberId) } })
        }

    override suspend fun dismissSetupGuide(familyId: String) =
        api.command<DismissMenuSetupGuideBody, CommandAck>(N.dismissMenuSetupGuide, DismissMenuSetupGuideBody(familyId)).map { }

    /** Waits for what this run wrote: an item just checked never comes back unchecked, and "Ver lista" already shows the
     * menu approved a moment before (ADR-0078; `GetShoppingList` in `codigo/contratos/nutrition/read-scopes.json`). */
    override suspend fun getShoppingList(familyId: String): MfpResult<ShoppingList> =
        versions.readMany({ it.startsWith("shopping/") }) { pending ->
            val params = mapOf("familyId" to familyId)
            api.query<ShoppingListDto>(N.getShoppingList, if (pending.isEmpty()) params else params + ("versions" to ReadYourWrites.versionsParam(pending)))
        }.map { it.toDomain() }

    override suspend fun prepareShoppingList(familyId: String) =
        api.command<ShoppingListBody, CommandAck>(N.prepareShoppingList, ShoppingListBody(familyId)).recorded()

    override suspend fun addShoppingItems(familyId: String, texts: List<String>) =
        api.command<AddShoppingItemsBody, CommandResult<ShoppingItemIdsResult>>(N.addShoppingItems, AddShoppingItemsBody(familyId, texts)).itemIds()

    override suspend fun updateShoppingItem(familyId: String, itemId: String, change: ShoppingChange): MfpResult<Unit> {
        val body = buildJsonObject {
            put("familyId", familyId)
            put("itemId", itemId)
            when (change) {
                is ShoppingChange.Text -> put("text", change.text)
                is ShoppingChange.Place -> put("beforeItemId", change.beforeItemId?.let(::JsonPrimitive) ?: JsonNull)
            }
        }
        return api.command<JsonObject, CommandAck>(N.updateShoppingItem, body).recorded()
    }

    override suspend fun setShoppingItemsChecked(familyId: String, itemIds: List<String>, checked: Boolean) =
        api.command<SetShoppingItemsCheckedBody, CommandAck>(N.setShoppingItemsChecked, SetShoppingItemsCheckedBody(familyId, itemIds, checked)).recorded()

    override suspend fun removeShoppingItem(familyId: String, itemId: String) =
        api.command<RemoveShoppingItemBody, CommandAck>(N.removeShoppingItem, RemoveShoppingItemBody(familyId, itemId)).recorded()

    override suspend fun clearCheckedShoppingItems(familyId: String) =
        api.command<ShoppingListBody, CommandResult<ShoppingItemIdsResult>>(N.clearCheckedShoppingItems, ShoppingListBody(familyId)).itemIds()

    override suspend fun restoreShoppingItems(familyId: String, itemIds: List<String>) =
        api.command<RestoreShoppingItemsBody, CommandAck>(N.restoreShoppingItems, RestoreShoppingItemsBody(familyId, itemIds)).recorded()

    /** Keeps the versions the command wrote, for the next read of the shopping list (ADR-0078). */
    private fun MfpResult<CommandAck>.recorded(): MfpResult<Unit> = also { if (it is MfpResult.Success) versions.record(it.value.versions) }.map { }

    private fun MfpResult<CommandResult<ShoppingItemIdsResult>>.itemIds(): MfpResult<List<String>> =
        also { if (it is MfpResult.Success) versions.record(it.value.versions) }.map { it.result.itemIds }
}

private fun meals(list: List<String>?) = list.orEmpty().mapNotNull { Meal.of(it) }
private fun Slot.dto() = MenuSlotDto(date.toString(), meal.wire)

private fun WeeklyMenuDto.toDomain() = WeeklyMenu(
    menuId = menuId,
    weekStart = LocalDate.parse(weekStart),
    status = if (status == "approved") MenuStatus.Approved else MenuStatus.Draft,
    includeLateSnack = includeLateSnack == true,
    meals = meals.mapNotNull { m ->
        val meal = Meal.of(m.meal) ?: return@mapNotNull null
        MenuMeal(LocalDate.parse(m.date), meal, m.recipeId, m.recipeName, m.servings.map { MenuServing(it.memberId, it.servings, it.manual == true) }, m.perServing.let { Macros(it.kcal, it.proteinG, it.carbsG, it.fatG) }, m.serving?.takeIf { m.itemKind == "food" }?.let { s -> FoodServing(s.quantity, s.measureId, s.measureName, s.baseAmount, s.baseUnit == "mL") })
    },
    coverage = coverage.map { Coverage(it.memberId, LocalDate.parse(it.date), it.percent.kcal, it.percent.protein, it.percent.carbs, it.percent.fat) },
    warnings = warnings.orEmpty(),
)

/** Language of the base items' names in the menu (DEC-1565): pt-BR unless the app runs in English, as the foods. */
internal fun appLocale(locale: Locale = Locale.getDefault()): String = if (locale.language == "en") "en-US" else "pt-BR"
