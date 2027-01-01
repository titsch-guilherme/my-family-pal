package com.myfamilypal.feature.menu.domain

import java.time.LocalDate
import java.time.temporal.ChronoUnit

// The menu made step by step (RF-ALI-CARDAPIO-016, RN-ALI-CARDAPIO-021, -022): what was chosen for each day, kept on this
// device until "Criar cardápio". Only ids and dates: the amounts are the service's, calculated again each time. As the
// web-app's menu `domain/plan.ts`.

/** What goes into a meal: a dish, the [items] picked in the search or, without either, "Não planejar". */
data class MenuChoice(val date: LocalDate, val meal: Meal, val recipeId: String?, val items: List<PickedItem> = emptyList()) {
    val isPlanned get() = recipeId != null || items.isNotEmpty()

    /** The recipes and foods, by id. */
    val ids: List<String> get() = if (items.isEmpty()) listOfNotNull(recipeId) else items.map { it.itemId }.distinct()

    /** The same dish, or the same items in the same quantities. */
    fun sameAs(other: MenuChoice) = recipeId == other.recipeId && items.size == other.items.size && items.zip(other.items).all { (a, b) -> a.sameAs(b) }

    /** Without some of its items, or null when nothing is left. */
    fun without(gone: (PickedItem) -> Boolean): MenuChoice? = items.filterNot(gone).let { left -> if (left.isEmpty()) null else copy(items = left) }

    companion object {
        /** One serving of a recipe alone is that recipe. */
        fun of(slot: Slot, items: List<PickedItem>) = MenuRules.recipeOf(items).let { MenuChoice(slot.date, slot.meal, it, if (it == null) items else emptyList()) }
    }
}

/** A choice whose dish left the catalog; with [itemIds], only those items did. */
data class Unavailable(val slot: Slot, val itemIds: List<String>? = null)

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
    val unavailable: List<Unavailable>,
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

    fun openMeals(date: LocalDate): List<Meal> = meals.filter { choiceOf(date, it) == null }
    fun isDayReady(date: LocalDate) = openMeals(date).isEmpty()
    fun missingCount(days: List<LocalDate>) = days.sumOf { openMeals(it).size }

    /** The first day still to choose, or null with every day ready. */
    fun nextDay(days: List<LocalDate>): LocalDate? = days.firstOrNull { !isDayReady(it) }

    fun choose(new: List<MenuChoice>): MenuPlan = copy(choices = choices.filterNot { c -> new.any { it.date == c.date && it.meal == c.meal } } + new)
    fun choose(date: LocalDate, meal: Meal, recipeId: String?) = choose(listOf(MenuChoice(date, meal, recipeId)))
    fun reopen(slots: List<Slot>): MenuPlan = copy(choices = choices.filterNot { Slot(it.date, it.meal) in slots })

    /** Marks the dishes of [ids] as chosen in spite of their warnings. */
    fun accept(ids: List<String>, dishes: List<Dish>): MenuPlan = copy(accepted = accepted + dishes.filter { it.recipeId in ids && it.warnings.isNotEmpty() }.map { it.recipeId })

    /** "Tirar": the item leaves the meal, which is to choose again without any. */
    fun withoutItem(slot: Slot, itemId: String): MenuPlan =
        copy(choices = choices.mapNotNull { c -> if (Slot(c.date, c.meal) == slot && c.items.isNotEmpty()) c.without { it.itemId == itemId } else c })

    /** What the service says it no longer has leaves the plan, if it is still what was chosen in [asked]. */
    fun withoutLost(lost: List<Unavailable>, asked: MenuPlan = this): MenuPlan = copy(
        choices = choices.mapNotNull { c ->
            val gone = lost.firstOrNull { it.slot == Slot(c.date, c.meal) }
            when {
                gone == null || !c.isPlanned || asked.choiceOf(c.date, c.meal)?.sameAs(c) != true -> c
                c.items.isNotEmpty() && gone.itemIds != null -> c.without { it.itemId in gone.itemIds }
                else -> null
            }
        },
    )

    /** On coming back to a plan: a dish that left the catalog, or that now conflicts with a restriction, is to choose again. */
    fun withCatalog(dishes: List<Dish>): MenuPlan {
        val known = dishes.associateBy { it.recipeId }
        fun stays(id: String) = known[id]?.let { it.warnings.isEmpty() || id in accepted } == true
        return copy(
            choices = choices.mapNotNull { c ->
                when {
                    // A food nobody marked for the menu is not on the list, and stays.
                    c.items.isNotEmpty() -> c.without { !(stays(it.itemId) || it.isFood && it.itemId !in known) }
                    c.recipeId == null || stays(c.recipeId) -> c
                    else -> null
                }
            },
        )
    }

    /** What the service needs to know: the choices of the days ahead, and the meals nobody wants planned as "Não planejar". */
    fun choicesToSend(days: List<LocalDate>): List<MenuChoice> =
        choices.filter { it.date in days && it.meal in meals } + days.flatMap { d -> (FIRST_MEALS - meals.toSet()).map { MenuChoice(d, it, null) } }

    val includeLateSnack get() = Meal.LateSnack in meals

    /** Days that already have something else for the meal: repeating asks before changing them. */
    fun repeatConflicts(choice: MenuChoice, dates: List<LocalDate>): List<LocalDate> =
        dates.filter { d -> choiceOf(d, choice.meal)?.sameAs(choice) == false }

    /** Kept for 7 days or until the week is over (RN-ALI-CARDAPIO-022). */
    fun isAlive(today: LocalDate) = !MenuRules.isPastWeek(weekStart, today) && ChronoUnit.DAYS.between(savedOn, today) < KEPT_DAYS

    /**
     * Where "Copiar de" copies from: the day before in the plan or, on its first day, the last day before it with meals in
     * the menus that exist. Dishes that left the catalog are out; null without anything to copy (RN-ALI-CARDAPIO-021).
     */
    fun copySource(date: LocalDate, days: List<LocalDate>, before: List<MenuMeal>, exists: (recipeId: String) -> Boolean): CopySource? {
        val first = date == days.first()
        val from = if (first) before.map { it.date }.filter { it < date }.maxOrNull() ?: return null else date.minusDays(1)
        val chosen = if (first) {
            before.filter { it.date == from }.map { m -> if (m.items.isEmpty()) MenuChoice(from, m.meal, m.recipeId) else MenuChoice(from, m.meal, null, m.picked) }
        } else {
            choices.filter { it.date == from && it.isPlanned && it.meal in meals }
        }
        val dishes = chosen.mapNotNull { c -> if (c.items.isNotEmpty()) c.without { !it.isFood && !exists(it.itemId) } else c.takeIf { exists(it.recipeId!!) } }.sortedByDescending { it.meal }
        return if (dishes.isEmpty()) null else CopySource(from, fromMenu = first, dishes)
    }

    /** "Copiar o dia inteiro": each meal into the same one, only where nothing was chosen yet. */
    fun copyWholeDay(date: LocalDate, source: CopySource): MenuPlan {
        val open = openMeals(date)
        return choose(source.meals.filter { it.meal in open }.map { it.copy(date = date) })
    }

    companion object {
        val FIRST_MEALS = listOf(Meal.Breakfast, Meal.Lunch, Meal.AfternoonSnack, Meal.Dinner)
        private const val KEPT_DAYS = 7

        /** Monday to Sunday; in the current week, from today on. */
        fun days(weekStart: LocalDate, today: LocalDate): List<LocalDate> = MenuRules.weekDays(weekStart).filter { it >= today }
    }
}

/** The meals of a day to bring to another one: dinner first. [fromMenu]: of the menu that exists, not of the plan. */
data class CopySource(val date: LocalDate, val fromMenu: Boolean, val meals: List<MenuChoice>)

/** Port of the local storage (Room on Android, ADR-0038): the plan of a week, of whoever started it. */
interface MenuPlans {
    suspend fun read(ctx: MenuContext, weekStart: LocalDate): MenuPlan?
    suspend fun write(ctx: MenuContext, plan: MenuPlan)
    suspend fun remove(ctx: MenuContext, weekStart: LocalDate)
}
