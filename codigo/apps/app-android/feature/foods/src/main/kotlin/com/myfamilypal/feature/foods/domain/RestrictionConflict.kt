package com.myfamilypal.feature.foods.domain

/**
 * The food or recipe an item to log comes from, with the name it is shown by. [menuParts]: only for an item logged from the
 * menu's own copy, which outlives the recipe (RN-ALI-RECEITA-006): the foods in it say what it has when the recipe is gone.
 */
data class ItemSource(val kind: ItemKind, val id: String, val name: String, val menuParts: List<String>? = null)

/** What an item has that the member avoids: allergens, or the diet it does not fit (RN-ALI-DIARIO-012, RN-ALI-RESTRICAO-003). */
data class RestrictionConflict(
    val name: String,
    val allergens: List<String>,
    val diet: String? = null,
    /** Planned dish that left the catalog with its ingredients: what it has cannot be checked, now or later (RF-ALI-DIARIO-006 C08). */
    val gone: Boolean = false,
)

/** Nothing the member avoids: there is no need to read what each item has. */
val DietaryRestrictions.none get() = excludedAllergens.isEmpty() && diet == null

/** Null when the member can have it. */
fun DietaryRestrictions.conflictOf(name: String, allergens: List<String>, notForDiets: List<String>): RestrictionConflict? {
    val avoided = allergens.filter { it in excludedAllergens }
    val against = diet?.takeIf { it in notForDiets }
    return if (avoided.isEmpty() && against == null) null else RestrictionConflict(name, avoided, against)
}
