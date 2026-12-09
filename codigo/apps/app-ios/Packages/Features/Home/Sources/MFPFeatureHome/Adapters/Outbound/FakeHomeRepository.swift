/// Adaptador de saída fake. O adaptador HTTP (via MFPNetworking) entra quando o módulo for implementado.
public struct FakeHomeRepository: HomeRepository {
    public init() {}
    public func load() async throws -> HomeOverview { HomeOverview(title: pick("Início", "Home")) }
}
