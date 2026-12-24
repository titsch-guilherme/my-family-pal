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
import com.myfamilypal.core.contracts.RecipeDetailDto
import com.myfamilypal.core.contracts.RecipePageDto
import com.myfamilypal.core.contracts.ServingChangeDto
import com.myfamilypal.core.contracts.UpdateMenuMealBody
import com.myfamilypal.core.contracts.WeeklyMenuDto
import com.myfamilypal.core.contracts.WeeklyMenuResponse
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.networking.ReadYourWrites.Companion.withMinVersion
import com.myfamilypal.feature.menu.domain.Coverage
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
import javax.inject.Inject
import javax.inject.Singleton

/**
 * HTTP adapter of [MenuGateway] over `:core:networking`: servico-alimentacao (slug nutrition); the family, the role
 * and the members come from the identity service (QRY-GetMyContext, QRY-ListFamilyMembers), as the web's
 * `http-menu-gateway.ts`.
 */
@Singleton
class HttpMenuGateway @Inject constructor(private val api: ApiClient, private val versions: ReadYourWrites) : MenuGateway {

    /**
     * A read of nutrition waits for the documents of the kinds it reads that a command of this run wrote (ADR-0078,
     * DEC-900): the week just generated shows on the read after "Gerar", not the empty week the projection still has.
     */
    private suspend inline fun <reified T> read(path: String, params: Map<String, String>): MfpResult<T> {
        val kinds = NutritionReadScopes.kindsOf(path.substringAfterLast('/'))
        return versions.readMany({ id -> kinds.any { id.startsWith("$it/") } }) { pending ->
            api.query<T>(path, if (pending.isEmpty()) params else params + ("versions" to ReadYourWrites.versionsParam(pending)))
        }
    }

    /** A command of nutrition: the versions it answers are kept for the next reads (ADR-0078). */
    private suspend inline fun <reified B : Any, reified R> send(path: String, body: B): MfpResult<R> =
        api.command<B, R>(path, body).also { r ->
            if (r is MfpResult.Success) {
                versions.record(
                    when (val v = r.value) {
                        is CommandAck -> v.versions
                        is CommandResult<*> -> v.versions
                        else -> emptyList()
                    },
                )
            }
        }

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
        read<WeeklyMenuResponse>(N.getWeeklyMenu, mapOf("familyId" to familyId, "weekStart" to weekStart.toString())).map { it.menu?.toDomain() }

    override suspend fun generateMenu(familyId: String, weekStart: LocalDate, replaceExisting: Boolean, includeLateSnack: Boolean) =
        send<GenerateWeeklyMenuBody, CommandResult<GenerateWeeklyMenuResult>>(
            N.generateWeeklyMenu,
            GenerateWeeklyMenuBody(familyId, weekStart.toString(), replaceExisting, GenerateMenuOptionsDto(includeLateSnack)),
        ).map { it.result.warnings }

    override suspend fun updateMeal(familyId: String, menuId: String, slot: Slot, recipeId: String?, servings: List<ServingChange>): MfpResult<Unit> {
        val body = UpdateMenuMealBody(familyId, menuId, slot.date.toString(), slot.meal.wire, recipeId, servings.map { ServingChangeDto(it.memberId, it.servings) }.ifEmpty { null })
        return send<UpdateMenuMealBody, CommandAck>(N.updateMenuMeal, body).map { }
    }

    override suspend fun approveMenu(familyId: String, menuId: String) =
        send<ApproveWeeklyMenuBody, CommandAck>(N.approveWeeklyMenu, ApproveWeeklyMenuBody(familyId, menuId)).map { }

    override suspend fun duplicateMeal(familyId: String, menuId: String, from: Slot, to: List<Slot>) =
        send<DuplicateMealBody, CommandAck>(N.duplicateMeal, DuplicateMealBody(familyId, menuId, from.dto(), to.map { it.dto() })).map { }

    override suspend fun duplicateWeek(familyId: String, sourceWeekStart: LocalDate, targetWeekStart: LocalDate, replaceExisting: Boolean) =
        send<DuplicateWeeklyMenuBody, CommandAck>(
            N.duplicateWeeklyMenu,
            DuplicateWeeklyMenuBody(familyId, sourceWeekStart.toString(), targetWeekStart.toString(), replaceExisting),
        ).map { }

    override suspend fun listRecipes(familyId: String): MfpResult<List<RecipeOption>> {
        val out = mutableListOf<RecipeOption>()
        var cursor: String? = null
        do {
            val params = buildMap { put("familyId", familyId); cursor?.let { put("cursor", it) } }
            val page = when (val r = read<RecipePageDto>(N.searchRecipes, params)) {
                is MfpResult.Success -> r.value
                is MfpResult.Failure -> return r
            }
            out += page.items.map { RecipeOption(it.recipeId, it.name, meals(it.meals), it.perServing.kcal) }
            cursor = page.nextCursor
        } while (cursor != null && out.size < 500)
        return MfpResult.Success(out)
    }

    override suspend fun getRecipe(familyId: String, recipeId: String) =
        read<RecipeDetailDto>(N.getRecipe, mapOf("familyId" to familyId, "recipeId" to recipeId)).map { r ->
            val sources = mutableMapOf<String, MutableList<String>>()
            r.ingredients.forEach { i -> i.allergens.orEmpty().forEach { a -> sources.getOrPut(a) { mutableListOf() } += i.name } }
            RecipeInfo(r.recipeId, r.name, meals(r.meals), r.allergens.orEmpty(), r.notForDiets.orEmpty(), sources)
        }

    override suspend fun getRestrictions(familyId: String, memberId: String) =
        read<DietaryRestrictionsDto>(N.getDietaryRestrictions, mapOf("familyId" to familyId, "memberId" to memberId)).map<DietaryRestrictionsDto, MemberRestrictions?> {
            MemberRestrictions(memberId, it.diet, it.restrictions, it.excludedAllergens)
        }

    override suspend fun getSetupGuide(familyId: String) =
        read<MenuSetupGuideDto>(N.getMenuSetupGuide, mapOf("familyId" to familyId)).map { g ->
            MenuGuide(g.visible, g.steps.mapNotNull { s -> MenuGuideStep.Kind.of(s.step)?.let { MenuGuideStep(it, s.done, s.count, s.required, s.memberId) } })
        }

    override suspend fun dismissSetupGuide(familyId: String) =
        send<DismissMenuSetupGuideBody, CommandAck>(N.dismissMenuSetupGuide, DismissMenuSetupGuideBody(familyId)).map { }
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
        MenuMeal(LocalDate.parse(m.date), meal, m.recipeId, m.recipeName, m.servings.map { MenuServing(it.memberId, it.servings, it.manual == true) }, m.perServing.let { Macros(it.kcal, it.proteinG, it.carbsG, it.fatG) })
    },
    coverage = coverage.map { Coverage(it.memberId, LocalDate.parse(it.date), it.percent.kcal, it.percent.protein, it.percent.carbs, it.percent.fat) },
    warnings = warnings.orEmpty(),
)
