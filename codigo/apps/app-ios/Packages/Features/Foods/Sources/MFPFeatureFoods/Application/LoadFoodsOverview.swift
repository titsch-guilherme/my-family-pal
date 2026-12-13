/// Placeholder use case (one per user intent).
public struct LoadFoodsOverview: Sendable {
    private let repository: any FoodsRepository
    public init(repository: any FoodsRepository) { self.repository = repository }

    public func callAsFunction() async throws -> FoodsOverview {
        try await repository.load()
    }
}
