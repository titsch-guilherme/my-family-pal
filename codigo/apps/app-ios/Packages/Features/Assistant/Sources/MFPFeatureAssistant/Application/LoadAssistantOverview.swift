/// Caso de uso placeholder (um por intenção do usuário).
public struct LoadAssistantOverview: Sendable {
    private let repository: any AssistantRepository
    public init(repository: any AssistantRepository) { self.repository = repository }

    public func callAsFunction() async throws -> AssistantOverview {
        try await repository.load()
    }
}
