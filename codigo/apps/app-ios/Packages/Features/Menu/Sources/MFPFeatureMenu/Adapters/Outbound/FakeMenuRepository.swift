/// Fake outbound adapter. The HTTP adapter (through MFPNetworking) comes when the module is implemented.
public struct FakeMenuRepository: MenuRepository {
    public init() {}
    public func load() async throws -> MenuOverview { MenuOverview(title: T.navMenu) }
}
