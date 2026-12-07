/// Adaptador de saída fake. O adaptador HTTP (via MFPNetworking) entra quando o módulo for implementado.
public struct FakeAccountRepository: AccountRepository {
    public init() {}
    public func load() async throws -> AccountOverview { AccountOverview(title: "Conta e perfil") }
}
