import MFPFeatureFoods

/// Adaptador em memória da variante Mock e dos testes (ADR-0051). Em Dev e Prod o app liga outro adaptador.
public struct FakeFoodsRepository: FoodsRepository {
    public init() {}
    public func load() async throws -> FoodsOverview { .sample }
}
