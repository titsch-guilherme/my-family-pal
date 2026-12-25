package com.myfamilypal.feature.menu.application

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MemberRestrictions
import com.myfamilypal.feature.menu.domain.MenuClock
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.MenuMeal
import com.myfamilypal.feature.menu.domain.MenuRules
import com.myfamilypal.feature.menu.domain.ServingChange
import com.myfamilypal.feature.menu.domain.Slot
import java.time.LocalDate

/** Use cases of the menu screens (RF-ALI-CARDAPIO-001 to -012, RF-ALI-RESTRICAO-004) over the [MenuGateway] port. */
class MenuUseCases(private val gateway: MenuGateway, private val clock: MenuClock) {
    fun today(): LocalDate = clock.today()

    suspend fun context() = gateway.getContext()
    suspend fun week(ctx: MenuContext, weekStart: LocalDate) = gateway.getWeeklyMenu(ctx.familyId, MenuRules.mondayOf(weekStart))
    suspend fun generate(ctx: MenuContext, weekStart: LocalDate, replaceExisting: Boolean, includeLateSnack: Boolean) =
        gateway.generateMenu(ctx.familyId, weekStart, replaceExisting, includeLateSnack)
    suspend fun approve(ctx: MenuContext, menuId: String) = gateway.approveMenu(ctx.familyId, menuId)
    suspend fun dismissWarnings(ctx: MenuContext, menuId: String, warnings: List<String>) = gateway.dismissWarnings(ctx.familyId, menuId, warnings)
    suspend fun duplicateWeek(ctx: MenuContext, source: LocalDate, target: LocalDate, replaceExisting: Boolean) =
        gateway.duplicateWeek(ctx.familyId, source, target, replaceExisting)
    suspend fun recipes(ctx: MenuContext) = gateway.listRecipes(ctx.familyId)
    suspend fun guide(ctx: MenuContext) = gateway.getSetupGuide(ctx.familyId)
    suspend fun dismissGuide(ctx: MenuContext) = gateway.dismissSetupGuide(ctx.familyId)
    suspend fun recipe(ctx: MenuContext, recipeId: String) = gateway.getRecipe(ctx.familyId, recipeId)

    /** What the meal has: the recipe, or the food the family marked for it (RF-ALI-ALIMENTO-019). */
    suspend fun dish(ctx: MenuContext, meal: MenuMeal) = if (meal.isFood) gateway.getFood(ctx.familyId, meal.recipeId) else gateway.getRecipe(ctx.familyId, meal.recipeId)

    /** Restrictions of every member; one that fails to load is left out (the warnings are a help, not a gate). */
    suspend fun restrictions(ctx: MenuContext): List<MemberRestrictions> =
        ctx.members.mapNotNull { (gateway.getRestrictions(ctx.familyId, it.memberId) as? MfpResult.Success)?.value }

    /** Saves the recipe swap and the servings that changed; nothing to save is a success. */
    suspend fun saveMeal(ctx: MenuContext, menuId: String, meal: MenuMeal, recipeId: String, servings: Map<String, Double>): MfpResult<Unit> {
        val changed = ctx.members.mapNotNull { m -> servings[m.memberId]?.takeIf { it != MenuRules.servingOf(meal, m.memberId) }?.let { ServingChange(m.memberId, it) } }
        val swap = recipeId.takeIf { it != meal.recipeId }
        if (swap == null && changed.isEmpty()) return MfpResult.Success(Unit)
        return gateway.updateMeal(ctx.familyId, menuId, Slot(meal.date, meal.meal), swap, changed)
    }

    suspend fun clearMeal(ctx: MenuContext, menuId: String, meal: MenuMeal) = gateway.updateMeal(ctx.familyId, menuId, Slot(meal.date, meal.meal))

    suspend fun repeatMeal(ctx: MenuContext, menuId: String, meal: MenuMeal, dates: List<LocalDate>, target: Meal) =
        gateway.duplicateMeal(ctx.familyId, menuId, Slot(meal.date, meal.meal), dates.map { Slot(it, target) })
}
