/// The kinds of document each nutrition query reads from the projection (ADR-0078, DEC-900): a copy of
/// `codigo/contratos/nutrition/read-scopes.json`, the table servico-alimentacao waits by. `ReadYourWritesManyTests`
/// fails when the two differ.
public enum NutritionReadScopes {
    public static let kinds: [String: [String]] = [
        "SearchFoods": ["food"],
        "GetFood": ["food", "foodmeals"],
        "LookupFoodByBarcode": ["food"],
        "GetFoodDiary": ["entry", "targets", "restrictions", "menu"],
        "ListRecentAndFavoriteItems": ["entry", "favorite", "food", "recipe"],
        "GetMemberMacroTargets": ["targets", "dailyfoods", "food"],
        "CalculateSuggestedMacroTargets": [],
        "GetDietaryRestrictions": ["restrictions"],
        "SearchRecipes": ["recipe"],
        "GetRecipe": ["recipe", "menu"],
        "SearchBaseRecipes": ["recipe"],
        "GetBaseRecipe": ["recipe"],
        "GetWeeklyMenu": ["menu", "menuwarnings"],
        "GetMenuSetupGuide": ["menu", "guide", "recipe", "targets"],
        "GetShoppingList": ["shopping"],
        "GetHomeNutritionSummary": ["entry", "targets", "menu", "recipe"],
        "PreviewMenuDay": [],
    ]

    /// The kinds of the query at a contract path; one that is not in the table waits for nothing.
    public static func kinds(ofPath path: String) -> [String] {
        kinds.first { path == ContractPath.query(.nutrition, $0.key) }?.value ?? []
    }
}
