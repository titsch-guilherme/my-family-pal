import Foundation

/// Failure of a call to servico-alimentacao, with the problem+json `code` (`food-in-recipe`, `adult-required`…) and,
/// for some conflicts, the names it carries (the recipes that use a food).
public struct FoodsError: Error, Equatable, Sendable {
    public enum Kind: Sendable, Equatable { case validation, forbidden, notFound, conflict, network }
    public let kind: Kind
    public let code: String?
    public let details: [String]
    public init(_ kind: Kind, _ code: String? = nil, details: [String] = []) { self.kind = kind; self.code = code; self.details = details }

    /// The account is not in a family.
    public static let noFamily = FoodsError(.notFound, "no-family")
}

func asFoodsError(_ error: Error) -> FoodsError { error as? FoodsError ?? FoodsError(.network) }

/// Outbound port of the foods module: servico-alimentacao (`codigo/contratos/nutrition`) and the user's context from the
/// identity service. The same operations as the web-app's `FoodsGateway` and the Android one.
public protocol FoodsGateway: Sendable {
    func context() async throws -> FoodsContext?

    // Catalog (RF-ALI-ALIMENTO-*)
    /// QRY-SearchFoods; without text it lists the catalog (DEC-071).
    func searchFoods(familyId: String, text: String?, category: String?, cursor: String?) async throws -> FoodPage
    func food(familyId: String, foodId: String) async throws -> FoodDetail
    /// QRY-LookupFoodByBarcode: family catalog first, then the base (RF-ALI-DIARIO-004, RF-ALI-ALIMENTO-002, -008).
    func lookupFood(familyId: String, barcode: String) async throws -> BarcodeLookup
    func createFood(familyId: String, input: FoodInput) async throws -> String
    /// `defaultMeasure`: the portion picked on the detail (RF-ALI-ALIMENTO-004 C01); nil keeps the base item's.
    func addFoodToFamily(familyId: String, baseFoodId: String, defaultMeasure: NewMeasure?) async throws -> String
    func updateFood(familyId: String, foodId: String, changes: FoodChanges) async throws
    func deleteFood(familyId: String, foodId: String) async throws
    func addFoodMeasure(familyId: String, foodId: String, measure: NewMeasure) async throws
    func setFoodAllergens(familyId: String, foodId: String, allergens: [String], notForDiets: [String]) async throws
    /// CMD-CreateCompositeFood, CMD-UpdateCompositeFood: a food made of others (RF-ALI-ALIMENTO-018).
    func createCompositeFood(familyId: String, input: CompositeFoodInput) async throws -> String
    func updateCompositeFood(familyId: String, foodId: String, input: CompositeFoodInput) async throws
    /// CMD-SetFoodMenuMeals: a family or base food; the base one stays uncopied (RF-ALI-ALIMENTO-019).
    func setFoodMenuMeals(familyId: String, foodId: String, meals: [Meal]) async throws

    // Diary, targets and restrictions of a member (RF-ALI-DIARIO-*, RF-ALI-MACRO-*, RF-ALI-RESTRICAO-*)
    func diary(familyId: String, memberId: String, date: DiaryDay) async throws -> FoodDiary
    func recentAndFavorites(familyId: String, memberId: String) async throws -> RecentAndFavorites
    func logFood(familyId: String, memberId: String, date: DiaryDay, meal: Meal, items: [LogItem]) async throws -> LogResult
    /// `quick`: only in an entry of quick calories, the values that change (RN-ALI-DIARIO-023).
    func updateEntry(familyId: String, entryId: String, meal: Meal?, measureId: String?, quantity: Double?, ingredientAmounts: [IngredientAmount], quick: QuickChanges?) async throws
    func deleteEntry(familyId: String, entryId: String) async throws
    /// "Comi o planejado": the meal of the approved menu with the member's serving (RF-ALI-DIARIO-006).
    /// RF-ALI-DIARIO-006: one item of the planned meal, with `servings` of the planned recipe or the `replacement` eaten in its place;
    /// `ingredientAmounts` are of either, only what the member changed (RF-ALI-DIARIO-019).
    func logPlannedMeal(familyId: String, memberId: String, date: DiaryDay, meal: Meal, servings: Double?, replacement: PlannedReplacement?,
                        ingredientAmounts: [IngredientAmount]) async throws -> LogResult
    /// The items eaten of a planned meal with several, all of them or none (RF-ALI-CARDAPIO-021 C09).
    func logPlannedItems(familyId: String, memberId: String, date: DiaryDay, meal: Meal, items: [PlannedItemLog]) async throws -> LogResult
    func copyMeal(familyId: String, memberId: String, fromDate: DiaryDay, fromMeal: Meal, toDate: DiaryDay, toMeal: Meal) async throws -> LogResult
    /// Family recipes in the search of "Adicionar alimento" (RF-ALI-DIARIO-005 C02).
    func searchRecipes(familyId: String, text: String) async throws -> [RecipeHit]
    func recipe(familyId: String, recipeId: String) async throws -> RecipeHit
    func setFavorite(familyId: String, memberId: String, itemKind: ItemKind, itemId: String, favorite: Bool) async throws
    func targets(familyId: String, memberId: String, includeHistory: Bool) async throws -> MemberTargets
    func setTargets(familyId: String, memberId: String, targets: TargetsInput) async throws
    func deleteTargets(familyId: String, memberId: String) async throws
    /// RF-ALI-MACRO-013: how much of the food the member eats every day; nil takes it out of the list.
    func setDailyFood(familyId: String, memberId: String, foodId: String, measureId: String, quantity: Double?) async throws
    /// QRY-CalculateSuggestedMacroTargets (RF-ALI-MACRO-010): an adult's suggestion; never a dependent's.
    func suggestTargets(familyId: String, memberId: String, params: SuggestionParams) async throws -> Suggestion
    /// The saved name of the active weight goal, from the health area's goal query (nil without one).
    func activeWeightGoalTitle(familyId: String, memberId: String) async throws -> String?
    /// Writes in the health area what "Usar esta meta" needs and it lacked (RN-ALI-MACRO-014, -015).
    func writeSuggestionHealth(familyId: String, memberId: String, writes: SuggestionHealthWrites, today: String) async throws
    func restrictions(familyId: String, memberId: String) async throws -> DietaryRestrictions
    func setRestrictions(familyId: String, memberId: String, diet: String?, restrictions: [String]) async throws
}
