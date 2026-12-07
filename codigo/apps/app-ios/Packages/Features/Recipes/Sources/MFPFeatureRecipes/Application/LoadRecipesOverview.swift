/// Caso de uso placeholder (um por intenção do usuário).
public struct LoadRecipesOverview: Sendable {
    private let repository: any RecipesRepository
    public init(repository: any RecipesRepository) { self.repository = repository }

    public func callAsFunction() async throws -> RecipesOverview {
        try await repository.load()
    }
}
