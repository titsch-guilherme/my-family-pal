/// Caso de uso placeholder (um por intenção do usuário).
public struct LoadAccountOverview: Sendable {
    private let repository: any AccountRepository
    public init(repository: any AccountRepository) { self.repository = repository }

    public func callAsFunction() async throws -> AccountOverview {
        try await repository.load()
    }
}
