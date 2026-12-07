/// Caso de uso placeholder (um por intenção do usuário).
public struct LoadHomeOverview: Sendable {
    private let repository: any HomeRepository
    public init(repository: any HomeRepository) { self.repository = repository }

    public func callAsFunction() async throws -> HomeOverview {
        try await repository.load()
    }
}
