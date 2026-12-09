/// Adaptador de saída fake. O adaptador HTTP (via MFPNetworking) entra quando o módulo for implementado.
public struct FakeWorkoutsRepository: WorkoutsRepository {
    public init() {}
    public func load() async throws -> WorkoutsOverview { WorkoutsOverview(title: T.workoutsTitle) }
}
