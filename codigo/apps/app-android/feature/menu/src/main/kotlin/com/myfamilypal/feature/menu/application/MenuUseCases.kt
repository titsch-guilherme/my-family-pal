package com.myfamilypal.feature.menu.application

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MealAdjust
import com.myfamilypal.feature.menu.domain.MealChange
import com.myfamilypal.feature.menu.domain.TableRestrictions
import com.myfamilypal.feature.menu.domain.MenuClock
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.MenuMeal
import com.myfamilypal.feature.menu.domain.MenuPlan
import com.myfamilypal.feature.menu.domain.MenuPlans
import com.myfamilypal.feature.menu.domain.MenuRules
import com.myfamilypal.feature.menu.domain.PickedItem
import com.myfamilypal.feature.menu.domain.PreviewDay
import com.myfamilypal.feature.menu.domain.Slot
import java.time.LocalDate
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope

/** Use cases of the menu screens (RF-ALI-CARDAPIO-001 to -021, RF-ALI-RESTRICAO-004) over the [MenuGateway] port. */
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

    /** Allergens and diets of what a meal has: a recipe, or a food (RF-ALI-ALIMENTO-019). */
    suspend fun info(ctx: MenuContext, item: PickedItem) = if (item.isFood) gateway.getFood(ctx.familyId, item.itemId) else gateway.getRecipe(ctx.familyId, item.itemId)

    /** Restrictions of every member; one that fails to load is left out, and said to be. The members come empty when their list fails. */
    suspend fun restrictions(ctx: MenuContext): TableRestrictions = coroutineScope {
        val all = ctx.members.map { async { it to gateway.getRestrictions(ctx.familyId, it.memberId) } }.awaitAll()
        val (failed, answered) = all.partition { (_, read) -> read is MfpResult.Failure }
        TableRestrictions(answered.mapNotNull { (_, read) -> (read as? MfpResult.Success)?.value }, unread = failed.map { (member) -> member }, everyone = all.isNotEmpty() && failed.isEmpty())
    }

    /** Null when someone's could not be read: what is said about the whole table needs them all (DIV-2581, DIV-2582). */
    suspend fun tableRestrictions(ctx: MenuContext) = restrictions(ctx).takeIf { it.everyone }?.read

    /** How the meal and everyone's day would be with other items or back to the calculated amounts (RF-ALI-CARDAPIO-015, -021). */
    suspend fun previewMeal(ctx: MenuContext, meal: MenuMeal, adjust: MealAdjust) = gateway.previewMeal(ctx.familyId, meal.date, adjust)

    suspend fun saveMeal(ctx: MenuContext, menuId: String, change: MealChange) = gateway.updateMeal(ctx.familyId, menuId, change)

    suspend fun clearMeal(ctx: MenuContext, menuId: String, meal: MenuMeal) = gateway.updateMeal(ctx.familyId, menuId, MealChange(Slot(meal.date, meal.meal)))

    /** A meal without anything gets what was picked in the search (RF-ALI-CARDAPIO-019 C03, RF-ALI-CARDAPIO-021). */
    suspend fun chooseMeal(ctx: MenuContext, menuId: String, slot: Slot, items: List<PickedItem>): MfpResult<Unit> {
        val recipeId = MenuRules.recipeOf(items)
        return gateway.updateMeal(ctx.familyId, menuId, MealChange(slot, recipeId, if (recipeId == null) items else emptyList()))
    }

    suspend fun repeatMeal(ctx: MenuContext, menuId: String, meal: MenuMeal, dates: List<LocalDate>, target: Meal) =
        gateway.duplicateMeal(ctx.familyId, menuId, Slot(meal.date, meal.meal), dates.map { Slot(it, target) })
}
