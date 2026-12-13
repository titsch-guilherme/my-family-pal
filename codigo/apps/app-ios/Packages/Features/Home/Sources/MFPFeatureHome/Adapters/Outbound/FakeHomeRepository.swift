/// Fake outbound adapter. The HTTP adapter (through MFPNetworking) comes when the module is implemented.
public struct FakeHomeRepository: HomeRepository {
    public init() {}
    public func load() async throws -> HomeOverview { HomeOverview(title: T.homeTitle) }
}
