import Foundation

/// A refused or failed call: the kind of the problem and its `code` (problem+json), or `network`.
public struct RecipesError: Error, Equatable, Sendable {
    public enum Kind: Sendable, Equatable { case validation, forbidden, notFound, conflict, network }
    public let kind: Kind
    public let code: String?
    public init(_ kind: Kind, _ code: String? = nil) { self.kind = kind; self.code = code }

    /// The account is not in a family.
    public static let noFamily = RecipesError(.notFound, "no-family")
}

func asRecipesError(_ error: Error) -> RecipesError { error as? RecipesError ?? RecipesError(.network) }

/// Outbound port of the recipes module: servico-alimentacao (`codigo/contratos/nutrition`) and the user's context from
/// the identity service. The same operations as the web-app's `RecipesGateway` and the Android one.
public protocol RecipesGateway: Sendable {
    func context() async throws -> RecipesContext?

    func searchRecipes(familyId: String, text: String?) async throws -> [RecipeSummary]
    func recipe(familyId: String, recipeId: String) async throws -> RecipeDetail
    func createRecipe(familyId: String, input: RecipeInput) async throws -> String
    func updateRecipe(familyId: String, recipeId: String, input: RecipeInput) async throws
    func deleteRecipe(familyId: String, recipeId: String) async throws

    func searchAppRecipes(familyId: String, text: String?) async throws -> [AppRecipeSummary]
    func appRecipe(familyId: String, baseRecipeId: String) async throws -> AppRecipe
    /// Copies the app's recipe to the family; returns the id of the copy.
    func addAppRecipeToFamily(familyId: String, baseRecipeId: String) async throws -> String

    func searchFoods(familyId: String, text: String) async throws -> [FoodSummary]
    func food(familyId: String, foodId: String) async throws -> FoodDetail

    func favoriteRecipes(familyId: String, memberId: String) async throws -> [String]
    func setFavoriteRecipe(familyId: String, memberId: String, recipeId: String, favorite: Bool) async throws
    func restrictions(familyId: String, memberId: String) async throws -> MemberRestrictions
}
