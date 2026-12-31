package com.myfamilypal.feature.menu.application

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MealAdjust
import com.myfamilypal.feature.menu.domain.MealChange
import com.myfamilypal.feature.menu.domain.MemberRestrictions
import com.myfamilypal.feature.menu.domain.MenuClock
import com.myfamilypal.feature.menu.domain.Dish
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.MenuMeal
import com.myfamilypal.feature.menu.domain.MenuPlan
import com.myfamilypal.feature.menu.domain.MenuPlans
import com.myfamilypal.feature.menu.domain.MenuRules
import com.myfamilypal.feature.menu.domain.PreviewDay
import com.myfamilypal.feature.menu.domain.Slot
import java.time.LocalDate
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope

/** Use cases of the menu screens (RF-ALI-CARDAPIO-001 to -020, RF-ALI-RESTRICAO-004) over the [MenuGateway] port. */
class MenuUseCases(private val gateway: MenuGateway, private val plans: MenuPlans, private val clock: MenuClock) {
    fun today(): LocalDate = clock.today()

    suspend fun context() = gateway.getContext()
    suspend fun week(ctx: MenuContext, weekStart: LocalDate) = gateway.getWeeklyMenu(ctx.familyId, MenuRules.mondayOf(weekStart))
    suspend fun generate(ctx: MenuContext, weekStart: LocalDate, replaceExisting: Boolean, includeLateSnack: Boolean) =
        gateway.generateMenu(ctx.familyId, weekStart, replaceExisting, includeLateSnack)

    /** What was kept of the week made step by step; null, and forgotten, once it is too old or its week is over (RN-ALI-CARDAPIO-022). */
    suspend fun plan(ctx: MenuContext, weekStart: LocalDate): MenuPlan? {
        val plan = plans.read(ctx, weekStart) ?: return null
        if (plan.isAlive(today())) return plan
        plans.remove(ctx, weekStart)
        return null
    }
    suspend fun keepPlan(ctx: MenuContext, plan: MenuPlan) = plans.write(ctx, plan)
    suspend fun forgetPlan(ctx: MenuContext, weekStart: LocalDate) = plans.remove(ctx, weekStart)
    suspend fun previewDay(ctx: MenuContext, input: PreviewDay) = gateway.previewDay(ctx.familyId, input)

    /** "Criar cardápio": the draft with what was chosen; the plan is over. */
    suspend fun createPlanned(ctx: MenuContext, plan: MenuPlan, days: List<LocalDate>, replaceExisting: Boolean) =
        gateway.generateMenu(ctx.familyId, plan.weekStart, replaceExisting, plan.includeLateSnack, plan.choicesToSend(days))
            .also { if (it is MfpResult.Success) plans.remove(ctx, plan.weekStart) }

    suspend fun approve(ctx: MenuContext, menuId: String) = gateway.approveMenu(ctx.familyId, menuId)
    suspend fun dismissWarnings(ctx: MenuContext, menuId: String, warnings: List<String>) = gateway.dismissWarnings(ctx.familyId, menuId, warnings)
    suspend fun clearDay(ctx: MenuContext, menuId: String, date: LocalDate) = gateway.clearDay(ctx.familyId, menuId, date)
    suspend fun discardMenu(ctx: MenuContext, menuId: String) = gateway.discardMenu(ctx.familyId, menuId)
    suspend fun duplicateWeek(ctx: MenuContext, source: LocalDate, target: LocalDate, replaceExisting: Boolean) =
        gateway.duplicateWeek(ctx.familyId, source, target, replaceExisting)
    suspend fun recipes(ctx: MenuContext) = gateway.listRecipes(ctx.familyId)
    suspend fun guide(ctx: MenuContext) = gateway.getSetupGuide(ctx.familyId)
    suspend fun dismissGuide(ctx: MenuContext) = gateway.dismissSetupGuide(ctx.familyId)
    suspend fun dishes(ctx: MenuContext) = gateway.listDishes(ctx.familyId, today())
    suspend fun targets(ctx: MenuContext, memberId: String) = gateway.getTargets(ctx.familyId, memberId)
    suspend fun dish(ctx: MenuContext, dish: Dish) = info(ctx, dish.recipeId, dish.isFood)

    /** What the meal has: the recipe, or the food the family marked for it (RF-ALI-ALIMENTO-019). */
    suspend fun dish(ctx: MenuContext, meal: MenuMeal) = info(ctx, meal.recipeId, meal.isFood)

    private suspend fun info(ctx: MenuContext, id: String, isFood: Boolean) = if (isFood) gateway.getFood(ctx.familyId, id) else gateway.getRecipe(ctx.familyId, id)

    /**
     * Restrictions of every member, or null when someone's could not be read: what is said about the whole table needs them
     * all (DIV-2581). Without the members, which come empty when their list fails, nobody's was read.
     */
    suspend fun tableRestrictions(ctx: MenuContext): List<MemberRestrictions>? = coroutineScope {
        ctx.members.map { async { gateway.getRestrictions(ctx.familyId, it.memberId) } }.awaitAll()
    }.takeIf { all -> all.isNotEmpty() && all.none { it is MfpResult.Failure } }?.mapNotNull { (it as MfpResult.Success).value }

    /** Restrictions of every member; one that fails to load is left out (the warnings are a help, not a gate). */
    suspend fun restrictions(ctx: MenuContext): List<MemberRestrictions> =
        ctx.members.mapNotNull { (gateway.getRestrictions(ctx.familyId, it.memberId) as? MfpResult.Success)?.value }

    /** How the meal and everyone's day would be with another dish or back to the calculated amounts (RF-ALI-CARDAPIO-015). */
    suspend fun previewMeal(ctx: MenuContext, meal: MenuMeal, adjust: MealAdjust) = gateway.previewMeal(ctx.familyId, meal.date, adjust)

    suspend fun saveMeal(ctx: MenuContext, menuId: String, change: MealChange) = gateway.updateMeal(ctx.familyId, menuId, change)

    suspend fun clearMeal(ctx: MenuContext, menuId: String, meal: MenuMeal) = gateway.updateMeal(ctx.familyId, menuId, MealChange(Slot(meal.date, meal.meal)))

    /** A meal without a dish gets one (RF-ALI-CARDAPIO-019 C03). */
    suspend fun chooseMeal(ctx: MenuContext, menuId: String, slot: Slot, recipeId: String) = gateway.updateMeal(ctx.familyId, menuId, MealChange(slot, recipeId))

    suspend fun repeatMeal(ctx: MenuContext, menuId: String, meal: MenuMeal, dates: List<LocalDate>, target: Meal) =
        gateway.duplicateMeal(ctx.familyId, menuId, Slot(meal.date, meal.meal), dates.map { Slot(it, target) })
}
