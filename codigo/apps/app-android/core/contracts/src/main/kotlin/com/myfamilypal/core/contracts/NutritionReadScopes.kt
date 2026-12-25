package com.myfamilypal.core.contracts

/**
 * The kinds of document each nutrition query reads from the projection (ADR-0078, DEC-900): a copy of
 * `codigo/contratos/nutrition/read-scopes.json`, the table servico-alimentacao waits by. `NutritionReadScopesTest`
 * fails when the two differ.
 */
object NutritionReadScopes {
    val kinds: Map<String, List<String>> = mapOf(
        "SearchFoods" to listOf("food"),
        "GetFood" to listOf("food", "foodmeals"),
        "LookupFoodByBarcode" to listOf("food"),
        "GetFoodDiary" to listOf("entry", "targets", "restrictions", "menu"),
        "ListRecentAndFavoriteItems" to listOf("entry", "favorite", "food", "recipe"),
        "GetMemberMacroTargets" to listOf("targets", "dailyfoods", "food"),
        "CalculateSuggestedMacroTargets" to emptyList(),
        "GetDietaryRestrictions" to listOf("restrictions"),
        "SearchRecipes" to listOf("recipe"),
        "GetRecipe" to listOf("recipe", "menu"),
        "SearchBaseRecipes" to listOf("recipe"),
        "GetBaseRecipe" to listOf("recipe"),
        "GetWeeklyMenu" to listOf("menu", "menuwarnings"),
        "GetMenuSetupGuide" to listOf("menu", "guide", "recipe", "targets"),
        "GetShoppingList" to listOf("shopping"),
        "GetHomeNutritionSummary" to listOf("entry", "targets", "menu", "recipe"),
    )

    /** The kinds of a query by its path (`/api/nutrition/v1/queries/<Name>`). */
    fun kindsOfPath(path: String): List<String> = kinds[path.substringAfterLast('/')].orEmpty()
}
