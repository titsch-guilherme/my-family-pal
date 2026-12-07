/// Caso de uso placeholder (um por intenção do usuário).
public struct LoadGoalsOverview: Sendable {
    private let repository: any GoalsRepository
    public init(repository: any GoalsRepository) { self.repository = repository }

    public func callAsFunction() async throws -> GoalsOverview {
        try await repository.load()
    }
}
