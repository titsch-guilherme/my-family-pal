/// Fake outbound adapter. The HTTP adapter (through MFPNetworking) comes when the module is implemented.
public struct FakeRecipesRepository: RecipesRepository {
    public init() {}
    public func load() async throws -> RecipesOverview { RecipesOverview(title: T.recipesTitle) }
}
