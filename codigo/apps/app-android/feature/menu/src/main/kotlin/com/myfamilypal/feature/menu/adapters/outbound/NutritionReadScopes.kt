package com.myfamilypal.feature.menu.adapters.outbound

/**
 * The kinds of document each nutrition query reads from the projection (ADR-0078, DEC-900): a copy of
 * `codigo/contratos/nutrition/read-scopes.json`, the table servico-alimentacao waits by. `Adr0078CardapioTest` fails
 * when the two differ.
 */
internal object NutritionReadScopes {
    val kinds: Map<String, List<String>> = mapOf(
        "SearchFoods" to listOf("food"),
        "GetFood" to listOf("food", "foodmeals"),
        "LookupFoodByBarcode" to listOf("food"),
        "GetFoodDiary" to listOf("entry", "targets", "restrictions", "menu"),
        "ListRecentAndFavoriteItems" to listOf("entry", "favorite", "food", "recipe"),
        "GetMemberMacroTargets" to listOf("targets"),
        "CalculateSuggestedMacroTargets" to emptyList(),
        "GetDietaryRestrictions" to listOf("restrictions"),
        "SearchRecipes" to listOf("recipe"),
        "GetRecipe" to listOf("recipe", "menu"),
        "GetWeeklyMenu" to listOf("menu", "menuwarnings"),
        "GetMenuSetupGuide" to listOf("menu", "guide", "recipe", "targets"),
        "GetHomeNutritionSummary" to listOf("entry", "targets", "menu", "recipe"),
    )

    fun kindsOf(query: String): List<String> = kinds[query].orEmpty()
}
