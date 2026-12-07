/// Caso de uso placeholder (um por intenção do usuário).
public struct LoadWorkoutsOverview: Sendable {
    private let repository: any WorkoutsRepository
    public init(repository: any WorkoutsRepository) { self.repository = repository }

    public func callAsFunction() async throws -> WorkoutsOverview {
        try await repository.load()
    }
}
