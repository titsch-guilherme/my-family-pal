import MFPFeatureRecipes

/// Adaptador em memória da variante Mock e dos testes (ADR-0051). Em Dev e Prod o app liga outro adaptador.
public struct FakeRecipesRepository: RecipesRepository {
    public init() {}
    public func load() async throws -> RecipesOverview { .sample }
}
