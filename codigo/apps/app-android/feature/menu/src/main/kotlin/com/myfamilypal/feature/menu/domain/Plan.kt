package com.myfamilypal.feature.menu.domain

import java.time.LocalDate
import java.time.temporal.ChronoUnit

// The menu made step by step (RF-ALI-CARDAPIO-016, RN-ALI-CARDAPIO-021, -022): what was chosen for each day, kept on this
// device until "Criar cardápio". Only ids and dates: the amounts are the service's, calculated again each time. As the
// web-app's menu `domain/plan.ts`.

/** What goes into a meal; [recipeId] null is "Não planejar". */
data class MenuChoice(val date: LocalDate, val meal: Meal, val recipeId: String?)

/** QRY-PreviewMenuDay: a day as it would be with what was chosen; nothing is saved. */
data class PreviewDay(
    val date: LocalDate,
    /** Everything chosen in the week, so the suggestions do not repeat it. */
    val choices: List<MenuChoice>,
    val includeLateSnack: Boolean,
    val suggestFor: Meal? = null,
    /** Also the choices of the week from [date] on, with what was missing. */
    val complete: Boolean = false,
)

data class Suggestion(val recipeId: String, val name: String, val perServing: Macros)

data class DayPreview(
    val date: LocalDate,
    val meals: List<MenuMeal>,
    val coverage: List<Coverage>,
    val suggestions: List<Suggestion>,
    val completed: List<MenuChoice>,
    /** Meals whose dish left the catalog. */
    val unavailable: List<Slot>,
)

data class MenuPlan(
    val weekStart: LocalDate,
    /** Meals to plan, in the day's order (RN-ALI-CARDAPIO-003). */
    val meals: List<Meal>,
    val choices: List<MenuChoice> = emptyList(),
    /** Dishes chosen with their restriction warning on screen: the conflict does not open the meal again. */
    val accepted: Set<String> = emptySet(),
    /** The day it was last changed. */
    val savedOn: LocalDate,
) {
    /** Null while the meal is open. */
    fun choiceOf(date: LocalDate, meal: Meal): MenuChoice? = choices.firstOrNull { it.date == date && it.meal == meal }
    fun dishOf(date: LocalDate, meal: Meal): String? = choiceOf(date, meal)?.recipeId

    fun openMeals(date: LocalDate): List<Meal> = meals.filter { choiceOf(date, it) == null }
    fun isDayReady(date: LocalDate) = openMeals(date).isEmpty()
    fun missingCount(days: List<LocalDate>) = days.sumOf { openMeals(it).size }

    /** The first day still to choose, or null with every day ready. */
    fun nextDay(days: List<LocalDate>): LocalDate? = days.firstOrNull { !isDayReady(it) }

    fun choose(new: List<MenuChoice>): MenuPlan = copy(choices = choices.filterNot { c -> new.any { it.date == c.date && it.meal == c.meal } } + new)
    fun choose(date: LocalDate, meal: Meal, recipeId: String?) = choose(listOf(MenuChoice(date, meal, recipeId)))
    fun reopen(slots: List<Slot>): MenuPlan = copy(choices = choices.filterNot { Slot(it.date, it.meal) in slots })

    /** Marks a dish as chosen in spite of its warning. */
    fun accept(dish: Dish?): MenuPlan = if (dish == null || dish.warnings.isEmpty()) this else copy(accepted = accepted + dish.recipeId)

    /** On coming back to a plan: a dish that left the catalog, or that now conflicts with a restriction, is to choose again. */
    fun withCatalog(dishes: List<Dish>): MenuPlan {
        val stays = dishes.filter { it.warnings.isEmpty() || it.recipeId in accepted }.map { it.recipeId }.toSet()
        return copy(choices = choices.filter { it.recipeId == null || it.recipeId in stays })
    }

    /** What the service needs to know: the choices of the days ahead, and the meals nobody wants planned as "Não planejar". */
    fun choicesToSend(days: List<LocalDate>): List<MenuChoice> =
        choices.filter { it.date in days && it.meal in meals } + days.flatMap { d -> (FIRST_MEALS - meals.toSet()).map { MenuChoice(d, it, null) } }

    val includeLateSnack get() = Meal.LateSnack in meals

    /** Days that already have something else for the meal: repeating asks before changing them. */
    fun repeatConflicts(meal: Meal, recipeId: String, dates: List<LocalDate>): List<LocalDate> =
        dates.filter { d -> choiceOf(d, meal)?.let { it.recipeId != recipeId } == true }

    /** Kept for 7 days or until the week is over (RN-ALI-CARDAPIO-022). */
    fun isAlive(today: LocalDate) = !MenuRules.isPastWeek(weekStart, today) && ChronoUnit.DAYS.between(savedOn, today) < KEPT_DAYS

    /**
     * Where "Copiar de" copies from: the day before in the plan or, on its first day, the last day before it with meals in
     * the menus that exist. Dishes that left the catalog are out; null without anything to copy (RN-ALI-CARDAPIO-021).
     */
    fun copySource(date: LocalDate, days: List<LocalDate>, before: List<MenuMeal>, exists: (recipeId: String) -> Boolean): CopySource? {
        val first = date == days.first()
        val from = if (first) before.map { it.date }.filter { it < date }.maxOrNull() ?: return null else date.minusDays(1)
        val chosen = if (first) before.filter { it.date == from }.map { it.meal to it.recipeId } else choices.filter { it.date == from && it.meal in meals }.mapNotNull { c -> c.recipeId?.let { c.meal to it } }
        val dishes = chosen.filter { (_, id) -> exists(id) }.sortedByDescending { (meal) -> meal }
        return if (dishes.isEmpty()) null else CopySource(from, fromMenu = first, dishes)
    }

    /** "Copiar o dia inteiro": each meal into the same one, only where nothing was chosen yet. */
    fun copyWholeDay(date: LocalDate, source: CopySource): MenuPlan {
        val open = openMeals(date)
        return choose(source.meals.filter { (meal) -> meal in open }.map { (meal, id) -> MenuChoice(date, meal, id) })
    }

    companion object {
        val FIRST_MEALS = listOf(Meal.Breakfast, Meal.Lunch, Meal.AfternoonSnack, Meal.Dinner)
        private const val KEPT_DAYS = 7

        /** Monday to Sunday; in the current week, from today on. */
        fun days(weekStart: LocalDate, today: LocalDate): List<LocalDate> = MenuRules.weekDays(weekStart).filter { it >= today }
    }
}

/** The meals of a day to bring to another one: dinner first. [fromMenu]: of the menu that exists, not of the plan. */
data class CopySource(val date: LocalDate, val fromMenu: Boolean, val meals: List<Pair<Meal, String>>)

/** Port of the local storage (Room on Android, ADR-0038): the plan of a week, of whoever started it. */
interface MenuPlans {
    suspend fun read(ctx: MenuContext, weekStart: LocalDate): MenuPlan?
    suspend fun write(ctx: MenuContext, plan: MenuPlan)
    suspend fun remove(ctx: MenuContext, weekStart: LocalDate)
}
