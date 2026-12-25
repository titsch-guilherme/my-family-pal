package com.myfamilypal.feature.menu.adapters.outbound

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.core.contracts.CommandResult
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
import com.myfamilypal.core.contracts.ServingChangeDto
import com.myfamilypal.core.contracts.UpdateMenuMealBody
import com.myfamilypal.core.contracts.WeeklyMenuDto
import com.myfamilypal.core.contracts.WeeklyMenuResponse
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.NutritionApi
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
import com.myfamilypal.feature.menu.domain.Slot
import com.myfamilypal.feature.menu.domain.WeeklyMenu
import java.time.LocalDate
import java.util.Locale
import javax.inject.Inject
import javax.inject.Singleton

/**
 * HTTP adapter of [MenuGateway] over `:core:networking`: servico-alimentacao (slug nutrition); the family, the role
 * and the members come from the identity service (QRY-GetMyContext, QRY-ListFamilyMembers), as the web's
 * `http-menu-gateway.ts`.
 */
@Singleton
class HttpMenuGateway @Inject constructor(private val api: ApiClient, private val versions: ReadYourWrites) : MenuGateway {
    private val nutrition = NutritionApi(api, versions)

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
        nutrition.query<WeeklyMenuResponse>(N.getWeeklyMenu, mapOf("familyId" to familyId, "weekStart" to weekStart.toString())).map { it.menu?.toDomain() }

    override suspend fun generateMenu(familyId: String, weekStart: LocalDate, replaceExisting: Boolean, includeLateSnack: Boolean) =
        nutrition.command<GenerateWeeklyMenuBody, CommandResult<GenerateWeeklyMenuResult>>(
            N.generateWeeklyMenu,
            GenerateWeeklyMenuBody(familyId, weekStart.toString(), replaceExisting, GenerateMenuOptionsDto(includeLateSnack), appLocale()),
        ).map { it.result.warnings }

    override suspend fun updateMeal(familyId: String, menuId: String, slot: Slot, recipeId: String?, servings: List<ServingChange>): MfpResult<Unit> {
        val body = UpdateMenuMealBody(familyId, menuId, slot.date.toString(), slot.meal.wire, recipeId, servings.map { ServingChangeDto(it.memberId, it.servings) }.ifEmpty { null })
        return nutrition.command<UpdateMenuMealBody, CommandAck>(N.updateMenuMeal, body).map { }
    }

    override suspend fun approveMenu(familyId: String, menuId: String) =
        nutrition.command<ApproveWeeklyMenuBody, CommandAck>(N.approveWeeklyMenu, ApproveWeeklyMenuBody(familyId, menuId)).map { }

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
