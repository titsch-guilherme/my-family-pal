import Foundation
import MFPCommon
import MFPFeatureRecipes

/// Who uses the fake: the adult Guilherme, the dependent Lia, an adult whose family has no recipes yet, or the family whose
/// curry has flexible chicken and rice (prototype `detalheFlexivel`, RF-ALI-RECEITA-012).
public enum FakeRecipesPersona: Sendable { case adult, dependent, emptyFamily, flexible }

/// State of the fake (the same example family as the web-app fake). Tests read and change it.
public struct FakeRecipesState: Sendable {
    public static let family = "familia-guilherme"
    /// The curry is on the approved menu of 7 to 13 December (prototype Cardapio).
    public static let menuRecipe = "receita-frango-ao-curry-com-arroz"

    public var context: RecipesContext?
    public var recipes: [RecipeDetail]
    public var foods: [FoodDetail] = FakeRecipesData.foods
    public var appRecipes: [AppRecipe] = FakeRecipesData.appRecipes
    public var favorites: [String: [String]] = [:]
    public var restrictions: [String: MemberRestrictions] = [
        "guilherme": Self.restrictionsOf(nil, ["lactose-intolerance"]),
        "marina": Self.restrictionsOf("vegetarian", []),
        "lia": Self.restrictionsOf(nil, ["allergy-peanut"]),
    ]
    /// When set, every call fails with it (error states of the screens).
    public var failWith: RecipesError?
    /// How many of the next restriction reads fail (a read cut short when the person leaves the screen while it loads).
    public var restrictionsFailures = 0
    public var seq = 0

    public init(_ persona: FakeRecipesPersona = .adult) {
        context = persona == .dependent
            ? RecipesContext(familyId: Self.family, memberId: "lia", displayName: "Lia", canEdit: false)
            : RecipesContext(familyId: Self.family, memberId: "guilherme", displayName: "Guilherme", canEdit: true)
        recipes = persona == .emptyFamily ? [] : FakeRecipesData.recipes
        if persona == .flexible, let curry = recipes.firstIndex(where: { $0.recipeId == Self.menuRecipe }) {
            for i in recipes[curry].ingredients.indices where ["alimento-peito-de-frango", "alimento-arroz-branco-cru"].contains(recipes[curry].ingredients[i].foodId) {
                recipes[curry].ingredients[i].flexible = true
            }
        }
        // The family of the prototype already has the rice (badge "Na família"), though its list does not show it: here the
        // button opens one of the four recipes of the list, as in the web-app's fake.
        if persona != .emptyFamily, let rice = appRecipes.firstIndex(where: { $0.recipe.recipeId == "receita-arroz-branco-soltinho" }) {
            appRecipes[rice].familyRecipeId = "receita-feijoada"
        }
    }

    public static func restrictionsOf(_ diet: String?, _ ids: [String]) -> MemberRestrictions {
        var allergens: [String] = []
        for id in ids { for a in NutritionNames.restrictions.first(where: { $0.id == id })?.allergens ?? [] where !allergens.contains(a) { allergens.append(a) } }
        return MemberRestrictions(diet: diet, restrictions: ids, excludedAllergens: allergens)
    }
}

private func normalize(_ text: String) -> String {
    text.folding(options: [.diacriticInsensitive, .caseInsensitive], locale: Locale(identifier: "pt_BR")).trimmingCharacters(in: .whitespaces)
}

/// Measures of a food for an ingredient: its own and the universal ones of its unit (RF-ALI-RECEITA-008).
func fakeMeasures(_ f: FoodDetail) -> [Measure] {
    f.measures + NutritionNames.universalMeasures.filter { $0.volume == f.liquid }.map { Measure($0.id, kind: "custom", name: $0.id, baseAmount: $0.baseAmount) }
}

/// In-memory `RecipesGateway` with the rules of the service, mirroring the web-app's fake-recipes-gateway.ts.
public actor FakeRecipesGateway: RecipesGateway {
    public var state: FakeRecipesState

    public init(_ state: FakeRecipesState = FakeRecipesState()) { self.state = state }

    /// Changes the state (tests prepare a case with it).
    public func edit(_ change: @Sendable (inout FakeRecipesState) -> Void) { change(&state) }

    /// The searches with a text never answer, until the task that asked is cancelled; the whole list still does.
    private var typedSearchHangs = false
    public func setTypedSearchHangs(_ value: Bool) { typedSearchHangs = value; searchWaiting = false }
    /// A search is waiting for the answer that does not come.
    public private(set) var searchWaiting = false

    private func check() throws { if let e = state.failWith { throw e } }

    private func fail(_ code: String) -> RecipesError {
        switch code {
        case "food-not-found", "recipe-not-found", "base-recipe-not-found": RecipesError(.notFound, code)
        case "already-in-family": RecipesError(.conflict, code)
        case "adult-required": RecipesError(.forbidden, code)
        default: RecipesError(.validation, code)
        }
    }

    private func adult() throws { if state.context?.canEdit != true { throw fail("adult-required") } }

    private func find(_ id: String) throws -> RecipeDetail {
        guard let r = state.recipes.first(where: { $0.recipeId == id }) else { throw fail("recipe-not-found") }
        return r
    }

    public func context() async throws -> RecipesContext? { try check(); return state.context }

    public func searchRecipes(familyId: String, text: String?) async throws -> [RecipeSummary] {
        if typedSearchHangs, text != nil { searchWaiting = true; try await Task.sleep(for: .seconds(3600)) }
        try check()
        let needle = normalize(text ?? "")
        return state.recipes.filter { needle.isEmpty || normalize($0.name).contains(needle) }
            .sorted { normalize($0.name) < normalize($1.name) }
            .map { RecipeSummary(recipeId: $0.recipeId, name: $0.name, perServing: $0.perServing, servings: $0.servings, meals: $0.meals,
                                 prepMinutes: $0.prepMinutes, allergens: $0.allergens) }
    }

    public func recipe(familyId: String, recipeId: String) async throws -> RecipeDetail {
        try check()
        var r = try find(recipeId)
        r.menuWeeks = recipeId == FakeRecipesState.menuRecipe ? ["2026-12-07"] : []
        return r
    }

    private func ingredient(_ i: IngredientInput) throws -> RecipeIngredient {
        guard let f = state.foods.first(where: { $0.foodId == i.foodId }) else { throw fail("food-not-found") }
        guard let m = fakeMeasures(f).first(where: { $0.measureId == i.measureId }) else { throw fail("invalid-measure") }
        let (base, values) = RecipeRules.ingredientValues(f, m, quantity: i.quantity)
        return RecipeIngredient(foodId: f.foodId, name: f.name, quantity: i.quantity, values: values, measureId: m.measureId,
                                measureName: m.name ?? m.kind, baseAmount: base, liquid: f.liquid, allergens: f.allergens,
                                flexible: i.flexible && f.per100.kcal > 0)
    }

    private func derive(_ r: RecipeDetail) -> RecipeDetail {
        var out = r
        let per = RecipeRules.perServing(r.ingredients, servings: r.servings)
        var ids: [String] = []
        for i in r.ingredients { for k in (state.foods.first { $0.foodId == i.foodId }?.nutrientsPer100.keys.sorted() ?? []) where !ids.contains(k) { ids.append(k) } }
        var partial: [String] = []
        var nutrients: [String: Double] = [:]
        for id in ids {
            var sum = 0.0
            for i in r.ingredients {
                if let v = state.foods.first(where: { $0.foodId == i.foodId })?.nutrientsPer100[id] { sum += v * (i.baseAmount ?? 0) / 100 }
                else if !partial.contains(id) { partial.append(id) }
            }
            nutrients[id] = RecipeRules.round2(sum / Double(r.servings))
        }
        out.perServing = Macros(RecipeRules.round1(per.kcal), RecipeRules.round1(per.proteinG), RecipeRules.round1(per.carbsG), RecipeRules.round1(per.fatG))
        out.nutrientsPerServing = nutrients
        out.partialNutrients = partial
        out.allergens = Array(Set(r.ingredients.flatMap(\.allergens))).sorted()
        return out
    }

    private func validate(_ input: RecipeInput) throws {
        if input.ingredients.isEmpty { throw fail("ingredient-required") }
        if input.meals.isEmpty { throw fail("meal-required") }
        if Set(input.ingredients.map(\.foodId)).count != input.ingredients.count { throw fail("duplicate-ingredient") }
    }

    public func createRecipe(familyId: String, input: RecipeInput) async throws -> String {
        try check()
        try adult()
        try validate(input)
        state.seq += 1
        let recipe = derive(RecipeDetail(
            recipeId: "receita-nova-\(state.seq)", name: input.name, servings: input.servings, meals: input.meals,
            ingredients: try input.ingredients.map(ingredient), perServing: .zero, instructions: input.instructions, prepMinutes: input.prepMinutes,
            createdBy: state.context?.memberId))
        state.recipes.append(recipe)
        return recipe.recipeId
    }

    public func updateRecipe(familyId: String, recipeId: String, input: RecipeInput) async throws {
        try check()
        try adult()
        try validate(input)
        var next = try find(recipeId)
        next.name = input.name
        next.servings = input.servings
        next.meals = input.meals
        next.ingredients = try input.ingredients.map(ingredient)
        next.instructions = input.instructions
        next.prepMinutes = input.prepMinutes
        let derived = derive(next)
        state.recipes = state.recipes.map { $0.recipeId == recipeId ? derived : $0 }
    }

    public func deleteRecipe(familyId: String, recipeId: String) async throws {
        try check()
        try adult()
        _ = try find(recipeId)
        state.recipes.removeAll { $0.recipeId == recipeId }
        for i in state.appRecipes.indices where state.appRecipes[i].familyRecipeId == recipeId { state.appRecipes[i].familyRecipeId = nil }
    }

    // MARK: Recipes of the app

    private func findApp(_ id: String) throws -> Int {
        guard let i = state.appRecipes.firstIndex(where: { $0.recipe.recipeId == id }) else { throw fail("base-recipe-not-found") }
        return i
    }

    public func searchAppRecipes(familyId: String, text: String?) async throws -> [AppRecipeSummary] {
        try check()
        let needle = normalize(text ?? "")
        return state.appRecipes.filter { needle.isEmpty || normalize($0.recipe.name).contains(needle) }
            .sorted { normalize($0.recipe.name) < normalize($1.recipe.name) }
            .map { a in
                let r = a.recipe
                return AppRecipeSummary(recipe: RecipeSummary(recipeId: r.recipeId, name: r.name, perServing: r.perServing, servings: r.servings,
                                                              meals: r.meals, allergens: r.allergens), familyRecipeId: a.familyRecipeId)
            }
    }

    public func appRecipe(familyId: String, baseRecipeId: String) async throws -> AppRecipe {
        try check()
        return state.appRecipes[try findApp(baseRecipeId)]
    }

    public func addAppRecipeToFamily(familyId: String, baseRecipeId: String) async throws -> String {
        try check()
        try adult()
        let i = try findApp(baseRecipeId)
        if state.appRecipes[i].familyRecipeId != nil { throw fail("already-in-family") }
        state.seq += 1
        var copy = state.appRecipes[i].recipe
        copy.recipeId = "receita-nova-\(state.seq)"
        copy.createdBy = state.context?.memberId
        state.recipes.append(copy)
        state.appRecipes[i].familyRecipeId = copy.recipeId
        return copy.recipeId
    }

    public func searchFoods(familyId: String, text: String) async throws -> [FoodSummary] {
        try check()
        let needle = normalize(text)
        return state.foods.filter { normalize($0.name).contains(needle) }
            .sorted { ($0.family ? 0 : 1, normalize($0.name)) < ($1.family ? 0 : 1, normalize($1.name)) }
            .map { FoodSummary(foodId: $0.foodId, family: $0.family, name: $0.name, verified: $0.verified, perDefault: $0.per100, baseAmount: 100, liquid: $0.liquid) }
    }

    public func food(familyId: String, foodId: String) async throws -> FoodDetail {
        try check()
        guard let f = state.foods.first(where: { $0.foodId == foodId }) else { throw fail("food-not-found") }
        return f
    }

    public func favoriteRecipes(familyId: String, memberId: String) async throws -> [String] { try check(); return familyFavorites() }

    /// Favorites belong to the family (DEC-1563); the data keeps who marked each one.
    private func familyFavorites() -> [String] {
        var seen = Set<String>()
        return state.favorites.sorted { $0.key < $1.key }.flatMap(\.value).filter { seen.insert($0).inserted }
    }

    public func setFavoriteRecipe(familyId: String, memberId: String, recipeId: String, favorite: Bool) async throws {
        try check()
        state.favorites = state.favorites.mapValues { $0.filter { $0 != recipeId } }
        if favorite { state.favorites[memberId, default: []].append(recipeId) }
    }

    public func restrictions(familyId: String, memberId: String) async throws -> MemberRestrictions {
        try check()
        if state.restrictionsFailures > 0 { state.restrictionsFailures -= 1; throw CancellationError() }
        return state.restrictions[memberId] ?? MemberRestrictions(diet: nil, restrictions: [], excludedAllergens: [])
    }
}
