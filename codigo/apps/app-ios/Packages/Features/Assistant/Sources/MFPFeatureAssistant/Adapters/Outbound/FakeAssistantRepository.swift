/// Adaptador de saída fake. O adaptador HTTP (via MFPNetworking) entra quando o módulo for implementado.
public struct FakeAssistantRepository: AssistantRepository {
    public init() {}
    public func load() async throws -> AssistantOverview { AssistantOverview(title: T.assistantTitle) }
}
