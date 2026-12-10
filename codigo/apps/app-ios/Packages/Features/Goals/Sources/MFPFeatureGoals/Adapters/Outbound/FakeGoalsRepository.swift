/// Adaptador de saída fake. O adaptador HTTP (via MFPNetworking) entra quando o módulo for implementado.
public struct FakeGoalsRepository: GoalsRepository {
    public init() {}
    public func load() async throws -> GoalsOverview { GoalsOverview(title: T.goalsTitle) }
}
