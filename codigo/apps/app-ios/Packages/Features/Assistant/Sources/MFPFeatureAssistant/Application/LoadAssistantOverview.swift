/// Placeholder use case (one per user intent).
public struct LoadAssistantOverview: Sendable {
    private let repository: any AssistantRepository
    public init(repository: any AssistantRepository) { self.repository = repository }

    public func callAsFunction() async throws -> AssistantOverview {
        try await repository.load()
    }
}
