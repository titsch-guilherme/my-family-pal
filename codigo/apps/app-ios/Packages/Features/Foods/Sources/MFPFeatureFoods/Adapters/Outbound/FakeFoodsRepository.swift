/// Adaptador de saída fake. O adaptador HTTP (via MFPNetworking) entra quando o módulo for implementado.
public struct FakeFoodsRepository: FoodsRepository {
    public init() {}
    public func load() async throws -> FoodsOverview { FoodsOverview(title: T.foodsTitle) }
}
