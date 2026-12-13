/// Fake outbound adapter. The HTTP adapter (through MFPNetworking) comes when the module is implemented.
public struct FakeAssistantRepository: AssistantRepository {
    public init() {}
    public func load() async throws -> AssistantOverview { AssistantOverview(title: T.assistantTitle) }
}
