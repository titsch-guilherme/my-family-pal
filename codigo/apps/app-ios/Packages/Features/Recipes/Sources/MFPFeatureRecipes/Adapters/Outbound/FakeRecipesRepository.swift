/// Adaptador de saída fake. O adaptador HTTP (via MFPNetworking) entra quando o módulo for implementado.
public struct FakeRecipesRepository: RecipesRepository {
    public init() {}
    public func load() async throws -> RecipesOverview { RecipesOverview(title: T.recipesTitle) }
}
