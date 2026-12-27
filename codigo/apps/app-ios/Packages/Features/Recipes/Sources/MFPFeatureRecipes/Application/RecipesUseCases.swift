import Foundation

/// Use cases of the recipe screens: one entry per user intent, over the gateway (RF-ALI-RECEITA-001 to -010).
public struct RecipesUseCases: Sendable {
    public let gateway: any RecipesGateway
    public init(gateway: any RecipesGateway) { self.gateway = gateway }

    /// The family and the member; no family is an error the screens show as a load failure.
    public func context() async throws -> RecipesContext {
        guard let c = try await gateway.context() else { throw RecipesError.noFamily }
        return c
    }

    /// RF-ALI-RECEITA-001: all the recipes, or those whose name has the text (2 characters or more).
    public func search(_ c: RecipesContext, text: String = "") async throws -> [RecipeSummary] {
        let t = Self.searchText(text)
        return try await gateway.searchRecipes(familyId: c.familyId, text: t.isEmpty ? nil : t)
    }

    public func recipe(_ c: RecipesContext, _ recipeId: String) async throws -> RecipeDetail {
        try await gateway.recipe(familyId: c.familyId, recipeId: recipeId)
    }

    public func favorites(_ c: RecipesContext) async throws -> [String] {
        try await gateway.favoriteRecipes(familyId: c.familyId, memberId: c.memberId)
    }

    public func setFavorite(_ c: RecipesContext, _ recipeId: String, _ favorite: Bool) async throws {
        try await gateway.setFavoriteRecipe(familyId: c.familyId, memberId: c.memberId, recipeId: recipeId, favorite: favorite)
    }

    public func restrictions(_ c: RecipesContext) async throws -> MemberRestrictions {
        try await gateway.restrictions(familyId: c.familyId, memberId: c.memberId)
    }

    /// RF-ALI-RECEITA-003 and -004: a valid form becomes a new recipe or the new version of `recipeId`; returns its id.
    public func save(_ c: RecipesContext, form: RecipeForm, recipeId: String?) async throws -> String {
        guard RecipeRules.validate(form).isEmpty else { throw RecipesError(.validation, "invalid-form") }
        let input = RecipeRules.input(form)
        guard let recipeId else { return try await gateway.createRecipe(familyId: c.familyId, input: input) }
        try await gateway.updateRecipe(familyId: c.familyId, recipeId: recipeId, input: input)
        return recipeId
    }

    /// RF-ALI-RECEITA-005.
    public func delete(_ c: RecipesContext, _ recipeId: String) async throws {
        try await gateway.deleteRecipe(familyId: c.familyId, recipeId: recipeId)
    }

    /// RF-ALI-RECEITA-010: the recipes of the app, all or by name.
    public func searchApp(_ c: RecipesContext, text: String = "") async throws -> [AppRecipeSummary] {
        let t = Self.searchText(text)
        return try await gateway.searchAppRecipes(familyId: c.familyId, text: t.isEmpty ? nil : t)
    }

    public func appRecipe(_ c: RecipesContext, _ baseRecipeId: String) async throws -> AppRecipe {
        try await gateway.appRecipe(familyId: c.familyId, baseRecipeId: baseRecipeId)
    }

    public func addToFamily(_ c: RecipesContext, _ baseRecipeId: String) async throws -> String {
        try await gateway.addAppRecipeToFamily(familyId: c.familyId, baseRecipeId: baseRecipeId)
    }

    /// RF-ALI-RECEITA-003: the foods for an ingredient.
    public func searchFoods(_ c: RecipesContext, text: String) async throws -> [FoodSummary] {
        try await gateway.searchFoods(familyId: c.familyId, text: Self.searchText(text))
    }

    public func food(_ c: RecipesContext, _ foodId: String) async throws -> FoodDetail {
        try await gateway.food(familyId: c.familyId, foodId: foodId)
    }

    /// The text of a search, trimmed; less than 2 characters is no search.
    public static func searchText(_ text: String) -> String {
        let t = text.trimmingCharacters(in: .whitespaces)
        return t.count >= 2 ? t : ""
    }
}
