/// Adaptador de saída fake. O adaptador HTTP (via MFPNetworking) entra quando o módulo for implementado.
public struct FakeMenuRepository: MenuRepository {
    public init() {}
    public func load() async throws -> MenuOverview { MenuOverview(title: "Cardápio") }
}
