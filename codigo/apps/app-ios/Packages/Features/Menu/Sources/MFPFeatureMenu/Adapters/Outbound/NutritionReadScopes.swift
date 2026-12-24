/// The kinds of document each nutrition query reads from the projection (ADR-0078, DEC-900): a copy of
/// `codigo/contratos/nutrition/read-scopes.json`, the table servico-alimentacao waits by. `Adr0078MenuTests` fails when
/// the two differ.
enum NutritionReadScopes {
    static let table: [String: [String]] = [
        "SearchFoods": ["food"],
        "GetFood": ["food", "foodmeals"],
        "LookupFoodByBarcode": ["food"],
        "GetFoodDiary": ["entry", "targets", "restrictions", "menu"],
        "ListRecentAndFavoriteItems": ["entry", "favorite", "food", "recipe"],
        "GetMemberMacroTargets": ["targets"],
        "CalculateSuggestedMacroTargets": [],
        "GetDietaryRestrictions": ["restrictions"],
        "SearchRecipes": ["recipe"],
        "GetRecipe": ["recipe", "menu"],
        "GetWeeklyMenu": ["menu", "menuwarnings"],
        "GetMenuSetupGuide": ["menu", "guide", "recipe", "targets"],
        "GetHomeNutritionSummary": ["entry", "targets", "menu", "recipe"],
    ]

    static func kinds(of query: String) -> [String] { table[query] ?? [] }
}
