/// Fake outbound adapter. The HTTP adapter (through MFPNetworking) comes when the module is implemented.
public struct FakeFoodsRepository: FoodsRepository {
    public init() {}
    public func load() async throws -> FoodsOverview { FoodsOverview(title: T.foodsTitle) }
}
