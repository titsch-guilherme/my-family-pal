/// Caso de uso placeholder (um por intenção do usuário).
public struct LoadMenuOverview: Sendable {
    private let repository: any MenuRepository
    public init(repository: any MenuRepository) { self.repository = repository }

    public func callAsFunction() async throws -> MenuOverview {
        try await repository.load()
    }
}
