package com.myfamilypal.feature.foods.domain

/** What an item has that [memberName] avoids, with the restrictions that say why. */
data class MemberConflict(val memberName: String, val avoids: DietaryRestrictions, val conflict: RestrictionConflict)

/** Why an item may not suit a meal of the menu: a recipe of [otherMeals] (RN-ALI-CARDAPIO-009) and what each person avoids. */
data class MenuConflict(val name: String, val otherMeals: List<Meal>, val members: List<MemberConflict>)

/**
 * One question before the items go into a meal of the menu (RF-ALI-CARDAPIO-021 C07). [unread]: whose restrictions could not
 * be read, or everyone's, which is not the same as having none (RN-ALI-RESTRICAO-006).
 */
data class MenuWarning(val conflicts: List<MenuConflict>, val total: Int, val unread: List<String> = emptyList(), val unreadAll: Boolean = false) {
    val needed get() = conflicts.isNotEmpty() || unread.isNotEmpty() || unreadAll
}

/** A recipe without meals fits any; the late snack also takes the ones of the afternoon. */
fun fitsMeal(meals: List<Meal>, meal: Meal) = meals.isEmpty() || meal in meals || (meal == Meal.LateSnack && Meal.AfternoonSnack in meals)
