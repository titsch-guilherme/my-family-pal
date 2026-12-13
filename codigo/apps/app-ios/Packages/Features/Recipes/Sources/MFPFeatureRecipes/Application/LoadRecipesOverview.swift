/// Placeholder use case (one per user intent).
public struct LoadRecipesOverview: Sendable {
    private let repository: any RecipesRepository
    public init(repository: any RecipesRepository) { self.repository = repository }

    public func callAsFunction() async throws -> RecipesOverview {
        try await repository.load()
    }
}
